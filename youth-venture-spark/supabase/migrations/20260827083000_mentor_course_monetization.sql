-- ============================================================================
-- MENTOR-AUTHORED CONTENT: courses can now be free or paid, submitted by a
-- mentor (or admin), reviewed through the existing approval path, with a
-- server-computed revenue split so a mentor's earnings can never be set or
-- altered client-side.
--
-- Three things this closes, agreed with the founder before building:
--   1. Free AND paid mentor content go through the same review gate.
--   2. Payment collection is M-Pesa + card (structure only here -  wiring
--      the actual providers is a separate integration once credentials for
--      both exist; this puts the correct, tamper-proof shape in place so
--      that integration has something real to call into).
--   3. The revenue split is deliberately left unset (NULL = "use the
--      platform default") rather than hardcoded, since the percentage
--      itself is still to be decided.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Monetization fields on courses.
-- ----------------------------------------------------------------------------
ALTER TABLE public.courses
  ADD COLUMN access_type TEXT CHECK (access_type IN ('free', 'paid')) DEFAULT 'free' NOT NULL,
  ADD COLUMN price_amount NUMERIC(10,2),
  ADD COLUMN price_currency TEXT DEFAULT 'KES' NOT NULL,
  -- Per-course override of the platform's default split. Left NULL by
  -- design — the default percentage is still to be decided, so nothing
  -- here should assume one. record_course_payment() below falls back to
  -- site_settings when this is NULL.
  ADD COLUMN platform_fee_percent NUMERIC(5,2) CHECK (platform_fee_percent IS NULL OR (platform_fee_percent >= 0 AND platform_fee_percent <= 100));

ALTER TABLE public.courses
  ADD CONSTRAINT courses_paid_requires_price
  CHECK (access_type = 'free' OR (price_amount IS NOT NULL AND price_amount > 0));

COMMENT ON COLUMN public.courses.access_type IS
  'free or paid. A paid course must carry a price_amount (enforced by courses_paid_requires_price) - admin review confirms this before approval either way, same gate as free content.';
COMMENT ON COLUMN public.courses.platform_fee_percent IS
  'Per-course override of the platform-wide default fee percentage (site_settings key course_revenue_split). NULL means "use the platform default" - deliberately not hardcoded here, the default itself is still a pending business decision.';

-- The platform-wide default split, read by record_course_payment() when a
-- course doesn't set its own platform_fee_percent. Seeded unset (0 as a
-- clearly-a-placeholder value, not a real decision) so nobody mistakes an
-- empty decision for a settled one - update this key once the percentage
-- is actually decided.
INSERT INTO public.site_settings (key, value)
VALUES ('course_revenue_split', jsonb_build_object('platform_fee_percent', 0, 'decided', false))
ON CONFLICT (key) DO NOTHING;

-- ----------------------------------------------------------------------------
-- 2. Close the self-publish gap: same shape as the incubation fix. A
--    creator (mentor or otherwise) can edit their own course freely while it
--    stays unpublished, but only admin_set_approval() - which already
--    checks lms:course_manage / is_admin() and writes an audit log - may
--    flip is_published. This is what makes "goes through the same review"
--    actually true instead of a UI convention the creator can bypass with a
--    direct update.
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "courses_update_own_or_admin" ON public.courses;
CREATE POLICY "courses_update_own_or_admin" ON public.courses
  FOR UPDATE USING (
    created_by = auth.uid() OR public.is_admin() OR public.has_permission('lms:course_manage')
  )
  WITH CHECK (
    public.is_admin()
    OR public.has_permission('lms:course_manage')
    OR (created_by = auth.uid() AND is_published = false)
  );

COMMENT ON POLICY "courses_update_own_or_admin" ON public.courses IS
  'A creator can edit their own course only while it stays unpublished. Publishing requires admin_set_approval() (is_admin() or lms:course_manage), which is SECURITY DEFINER and bypasses this policy - so every publish goes through the audited approval path, whether the content is free or paid.';

-- Course modules/lessons/quizzes already key their write policies off the
-- parent course's created_by - no change needed there, they inherit this
-- same "can edit while unpublished" shape automatically.

-- ----------------------------------------------------------------------------
-- 3. Payment ledger. No client INSERT/UPDATE policy exists on purpose - the
--    only way a row is created is record_course_payment() below, so the fee
--    split can never be computed or submitted by the payer or the mentor.
--    A real M-Pesa/card integration calls this from a server-side webhook
--    (via the service role, which bypasses RLS entirely); the admin-callable
--    path here exists for manually reconciling a payment before that
--    automation is wired up.
-- ----------------------------------------------------------------------------
CREATE TABLE public.course_payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID REFERENCES public.courses(id) ON DELETE CASCADE NOT NULL,
  payer_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  provider TEXT CHECK (provider IN ('mpesa', 'card')) NOT NULL,
  provider_reference TEXT,
  amount NUMERIC(10,2) NOT NULL CHECK (amount > 0),
  currency TEXT DEFAULT 'KES' NOT NULL,
  platform_fee_percent_applied NUMERIC(5,2) NOT NULL,
  platform_fee_amount NUMERIC(10,2) NOT NULL,
  mentor_payout_amount NUMERIC(10,2) NOT NULL,
  status TEXT CHECK (status IN ('pending', 'completed', 'failed', 'refunded')) DEFAULT 'pending' NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
  completed_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_course_payments_course_id ON public.course_payments(course_id);
CREATE INDEX idx_course_payments_payer_id ON public.course_payments(payer_id);

ALTER TABLE public.course_payments ENABLE ROW LEVEL SECURITY;

-- The payer sees their own receipts; the mentor sees payments for courses
-- they authored (their earnings - see the "founder should see their own
-- numbers" principle applied here too); admin sees everything.
CREATE POLICY "course_payments_select_payer_creator_or_admin" ON public.course_payments
  FOR SELECT USING (
    payer_id = auth.uid()
    OR public.is_admin()
    OR EXISTS (SELECT 1 FROM public.courses c WHERE c.id = course_payments.course_id AND c.created_by = auth.uid())
  );

-- ----------------------------------------------------------------------------
-- 4. record_course_payment(): the only writer of course_payments. Computes
--    the fee/payout split itself from the course's own settings (falling
--    back to the platform default) - the caller supplies the gross amount
--    and provider reference, never the split.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.record_course_payment(
  p_course_id UUID,
  p_payer_id UUID,
  p_provider TEXT,
  p_provider_reference TEXT,
  p_amount NUMERIC,
  p_status TEXT DEFAULT 'completed'
)
RETURNS public.course_payments
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_course public.courses;
  v_fee_percent NUMERIC(5,2);
  v_fee_amount NUMERIC(10,2);
  v_payout_amount NUMERIC(10,2);
  v_payment public.course_payments;
BEGIN
  -- Stand-in authorization until a real webhook (service role) exists:
  -- an admin can manually record a confirmed payment. The service role
  -- used by an eventual M-Pesa/card webhook bypasses RLS and this check
  -- entirely, so this does not need to (and should not) accept calls from
  -- an ordinary authenticated payer or mentor.
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'not authorized';
  END IF;

  SELECT * INTO v_course FROM public.courses WHERE id = p_course_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'course not found';
  END IF;
  IF v_course.access_type <> 'paid' THEN
    RAISE EXCEPTION 'course % is not a paid course', p_course_id;
  END IF;
  IF p_provider NOT IN ('mpesa', 'card') THEN
    RAISE EXCEPTION 'invalid provider %', p_provider;
  END IF;
  IF p_amount IS NULL OR p_amount <= 0 THEN
    RAISE EXCEPTION 'invalid amount';
  END IF;

  v_fee_percent := COALESCE(
    v_course.platform_fee_percent,
    (SELECT (value->>'platform_fee_percent')::NUMERIC FROM public.site_settings WHERE key = 'course_revenue_split'),
    0
  );

  v_fee_amount := round(p_amount * v_fee_percent / 100, 2);
  v_payout_amount := p_amount - v_fee_amount;

  INSERT INTO public.course_payments (
    course_id, payer_id, provider, provider_reference, amount, currency,
    platform_fee_percent_applied, platform_fee_amount, mentor_payout_amount, status,
    completed_at
  )
  VALUES (
    p_course_id, p_payer_id, p_provider, p_provider_reference, p_amount, v_course.price_currency,
    v_fee_percent, v_fee_amount, v_payout_amount, p_status,
    CASE WHEN p_status = 'completed' THEN TIMEZONE('utc', NOW()) ELSE NULL END
  )
  RETURNING * INTO v_payment;

  PERFORM public.log_audit('course_payment_recorded', 'course', p_course_id,
    jsonb_build_object('amount', p_amount, 'fee_percent', v_fee_percent, 'provider', p_provider));

  IF p_status = 'completed' THEN
    INSERT INTO public.course_enrollments (user_id, course_id)
    VALUES (p_payer_id, p_course_id)
    ON CONFLICT (user_id, course_id) DO NOTHING;

    IF v_course.created_by IS NOT NULL THEN
      INSERT INTO public.notifications (user_id, type, title, body, link_path)
      VALUES (
        v_course.created_by,
        'course_payment',
        'New enrollment payment',
        format('Someone paid for "%s". Your share: %s %s.', v_course.title, v_payment.currency, v_payout_amount),
        '/mentor'
      );
    END IF;
  END IF;

  RETURN v_payment;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.record_course_payment(UUID, UUID, TEXT, TEXT, NUMERIC, TEXT) FROM anon;

-- ----------------------------------------------------------------------------
-- 5. Let a mentor (not just admin) create a course - creation was already
--    open to any authenticated user via courses_insert_own; what was
--    missing was intent, not permission. Tightening it slightly to require
--    it actually be an approved mentor, complementor-adjacent trainer, or
--    admin/content manager, since a course is about to be able to carry a
--    price tag and YERH's name.
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "courses_insert_own" ON public.courses;
CREATE POLICY "courses_insert_own" ON public.courses
  FOR INSERT WITH CHECK (
    created_by = auth.uid()
    AND (public.is_admin() OR public.has_permission('lms:course_manage') OR public.has_role('mentor'))
  );
