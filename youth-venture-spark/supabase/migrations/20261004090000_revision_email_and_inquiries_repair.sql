-- ============================================================================
-- 1. Revision requests notify (and therefore email) the submitter with the
--    admin's feedback. Notifications fan out to email_outbox via
--    trg_fanout_notification_email, which the cron drains over SMTP.
-- 2. Repair: make sure public.inquiries exists remotely (Express Interest
--    returned 404 because the table was missing from the API schema).
-- ============================================================================

DROP FUNCTION IF EXISTS public.admin_set_approval(TEXT, UUID, TEXT);

CREATE OR REPLACE FUNCTION public.admin_set_approval(
  p_entity_type TEXT,
  p_entity_id UUID,
  p_new_status TEXT,
  p_notes TEXT DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_owner_id UUID;
  v_label TEXT := replace(p_entity_type, '_', ' ');
  v_title TEXT;
  v_body TEXT;
  v_link TEXT := '/dashboard';
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'not authorized';
  END IF;
  IF p_new_status NOT IN ('approved', 'rejected', 'revision_requested', 'pending') THEN
    RAISE EXCEPTION 'invalid status %', p_new_status;
  END IF;

  IF p_entity_type = 'venture' THEN
    SELECT owner_id INTO v_owner_id FROM public.ventures WHERE id = p_entity_id;
    UPDATE public.ventures SET approval_status = p_new_status, updated_at = TIMEZONE('utc', NOW()) WHERE id = p_entity_id;
  ELSIF p_entity_type = 'marketplace_listing' THEN
    SELECT v.owner_id INTO v_owner_id FROM public.marketplace_listings l JOIN public.ventures v ON v.id = l.venture_id WHERE l.id = p_entity_id;
    UPDATE public.marketplace_listings SET approval_status = p_new_status WHERE id = p_entity_id;
  ELSIF p_entity_type = 'mentor_profile' THEN
    SELECT user_id INTO v_owner_id FROM public.mentor_profiles WHERE id = p_entity_id;
    UPDATE public.mentor_profiles SET approval_status = p_new_status WHERE id = p_entity_id;
  ELSIF p_entity_type = 'complementor_profile' THEN
    SELECT user_id INTO v_owner_id FROM public.complementor_profiles WHERE id = p_entity_id;
    UPDATE public.complementor_profiles SET approval_status = p_new_status WHERE id = p_entity_id;
  ELSIF p_entity_type = 'opportunity' THEN
    SELECT cp.user_id INTO v_owner_id FROM public.opportunities o JOIN public.complementor_profiles cp ON cp.id = o.complementor_id WHERE o.id = p_entity_id;
    UPDATE public.opportunities SET approval_status = p_new_status WHERE id = p_entity_id;
  ELSIF p_entity_type = 'course' THEN
    SELECT created_by INTO v_owner_id FROM public.courses WHERE id = p_entity_id;
    UPDATE public.courses SET approval_status = p_new_status WHERE id = p_entity_id;
    v_link := '/mentor';
  ELSIF p_entity_type = 'event' THEN
    SELECT created_by INTO v_owner_id FROM public.events WHERE id = p_entity_id;
    UPDATE public.events SET is_published = (p_new_status = 'approved') WHERE id = p_entity_id;
  ELSE
    RAISE EXCEPTION 'unknown entity_type %', p_entity_type;
  END IF;

  PERFORM public.log_audit('approval_status_change', p_entity_type, p_entity_id,
    jsonb_build_object('new_status', p_new_status, 'notes', NULLIF(trim(p_notes), '')));

  IF v_owner_id IS NULL THEN
    RETURN;
  END IF;

  IF p_new_status = 'revision_requested' THEN
    v_title := format('Revision requested on your %s', v_label);
    v_body := format('An administrator reviewed your %s and requested changes before it can be approved.', v_label);
  ELSIF p_new_status = 'approved' THEN
    v_title := 'Your submission was approved';
    v_body := format('Your %s has been approved.', v_label);
  ELSIF p_new_status = 'rejected' THEN
    v_title := format('Your %s was not approved', v_label);
    v_body := format('Your %s was reviewed and not approved.', v_label);
  ELSE
    v_title := 'Update on your submission';
    v_body := format('Your %s was updated to "%s".', v_label, replace(p_new_status, '_', ' '));
  END IF;

  IF NULLIF(trim(p_notes), '') IS NOT NULL THEN
    v_body := v_body || E'\n\nFeedback from the reviewer:\n' || trim(p_notes);
  END IF;

  INSERT INTO public.notifications (user_id, type, title, body, link_path)
  VALUES (v_owner_id, 'approval', v_title, v_body, v_link);
END;
$$;

REVOKE ALL ON FUNCTION public.admin_set_approval(TEXT, UUID, TEXT, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_approval(TEXT, UUID, TEXT, TEXT) TO authenticated;

-- ---------------------------------------------------------------------------
-- Inquiries repair (idempotent)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.inquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id UUID REFERENCES auth.users(id) NOT NULL,
  recipient_id UUID REFERENCES auth.users(id) NOT NULL,
  venture_id UUID REFERENCES public.ventures(id) ON DELETE CASCADE,
  listing_id UUID REFERENCES public.marketplace_listings(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  contact_details TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'replied', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT TIMEZONE('utc', NOW()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT TIMEZONE('utc', NOW())
);

ALTER TABLE public.inquiries ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE ON public.inquiries TO authenticated;

DROP POLICY IF EXISTS "inquiries_select" ON public.inquiries;
CREATE POLICY "inquiries_select" ON public.inquiries FOR SELECT TO authenticated
  USING (auth.uid() = sender_id OR auth.uid() = recipient_id);
DROP POLICY IF EXISTS "inquiries_insert" ON public.inquiries;
CREATE POLICY "inquiries_insert" ON public.inquiries FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = sender_id);
DROP POLICY IF EXISTS "inquiries_update" ON public.inquiries;
CREATE POLICY "inquiries_update" ON public.inquiries FOR UPDATE TO authenticated
  USING (auth.uid() = recipient_id);

CREATE OR REPLACE FUNCTION public.notify_inquiry()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.notifications (user_id, type, title, body, link_path)
  VALUES (NEW.recipient_id, 'inquiry', 'New Inquiry Received',
    'An investor or partner has expressed interest in your venture or listing.',
    '/dashboard/inquiries');
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_inquiry_created ON public.inquiries;
CREATE TRIGGER on_inquiry_created
  AFTER INSERT ON public.inquiries
  FOR EACH ROW EXECUTE FUNCTION public.notify_inquiry();

NOTIFY pgrst, 'reload schema';
