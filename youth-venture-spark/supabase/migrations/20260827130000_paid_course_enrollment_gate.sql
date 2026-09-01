-- ============================================================================
-- PAID COURSE ENROLLMENT GATE
-- A learner can self-enrol only in a free course or after a completed payment.
-- The policy is the final boundary; the UI check is only a clearer experience.
-- ============================================================================

-- Keep this migration compatible with both the live schema (`pricing_type`)
-- and the earlier local monetization migration (`access_type`).
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' 
      AND table_name = 'courses' 
      AND column_name = 'access_type'
      AND is_generated = 'NEVER'
  ) AND NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' 
      AND table_name = 'courses' 
      AND column_name = 'pricing_type'
  ) THEN
    ALTER TABLE public.courses RENAME COLUMN access_type TO pricing_type;
  END IF;
END $$;

ALTER TABLE public.courses
  ADD COLUMN IF NOT EXISTS pricing_type TEXT DEFAULT 'free';

UPDATE public.courses
SET pricing_type = 'free'
WHERE pricing_type IS NULL;

ALTER TABLE public.courses
  ALTER COLUMN pricing_type SET DEFAULT 'free',
  ALTER COLUMN pricing_type SET NOT NULL;

ALTER TABLE public.courses
  DROP CONSTRAINT IF EXISTS courses_access_type_check;

ALTER TABLE public.courses
  DROP CONSTRAINT IF EXISTS courses_pricing_type_check;

ALTER TABLE public.courses
  ADD CONSTRAINT courses_pricing_type_check
  CHECK (pricing_type IN ('free', 'paid', 'discounted'));

DROP POLICY IF EXISTS "course_enrollments_insert_own_active" ON public.course_enrollments;
CREATE POLICY "course_enrollments_insert_own_active" ON public.course_enrollments
  FOR INSERT WITH CHECK (
    public.is_admin()
    OR (
      user_id = auth.uid()
      AND public.is_active_user()
      AND EXISTS (
        SELECT 1
        FROM public.courses c
        WHERE c.id = course_id
          AND c.is_published
          AND (
            c.pricing_type = 'free'
            OR EXISTS (
              SELECT 1
              FROM public.course_payments p
              WHERE p.course_id = c.id
                AND p.payer_id = auth.uid()
                AND p.status = 'completed'
            )
          )
      )
    )
  );
