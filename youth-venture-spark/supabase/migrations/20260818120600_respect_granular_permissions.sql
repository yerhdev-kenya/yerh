-- ============================================================================
-- 14. RESPECT THE SEEDED GRANULAR PERMISSIONS, NOT JUST platform_admin
--
-- admin_set_approval() and the moderation_reports update policy originally
-- gated on is_admin() alone (platform_admin only), which silently locks out
-- the moderator/trainer_facilitator/me_officer roles the SRS defines with
-- their own seeded permissions (net:content_moderate, mkt:listing_moderate,
-- lms:course_manage, evt:event_manage). Fixing this now, before the admin
-- portal UI ships, rather than leaving those roles unable to do their job.
-- ============================================================================

CREATE OR REPLACE FUNCTION public.admin_set_approval(p_entity_type TEXT, p_entity_id UUID, p_new_status TEXT)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_owner_id UUID;
  v_authorized BOOLEAN;
BEGIN
  v_authorized := public.is_admin() OR CASE p_entity_type
    WHEN 'venture' THEN public.has_permission('mkt:listing_moderate')
    WHEN 'marketplace_listing' THEN public.has_permission('mkt:listing_moderate')
    WHEN 'course' THEN public.has_permission('lms:course_manage')
    WHEN 'event' THEN public.has_permission('evt:event_manage')
    ELSE false -- mentor/complementor/opportunity approval stays platform_admin-only:
                -- no seeded role carries a permission scoped to those entities.
  END;

  IF NOT v_authorized THEN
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
    UPDATE public.courses SET is_published = (p_new_status = 'approved') WHERE id = p_entity_id;

  ELSIF p_entity_type = 'event' THEN
    SELECT created_by INTO v_owner_id FROM public.events WHERE id = p_entity_id;
    UPDATE public.events SET is_published = (p_new_status = 'approved') WHERE id = p_entity_id;

  ELSE
    RAISE EXCEPTION 'unknown entity_type %', p_entity_type;
  END IF;

  PERFORM public.log_audit('approval_status_change', p_entity_type, p_entity_id, jsonb_build_object('new_status', p_new_status));

  IF v_owner_id IS NOT NULL THEN
    INSERT INTO public.notifications (user_id, type, title, body, link_path)
    VALUES (
      v_owner_id,
      'approval',
      CASE WHEN p_new_status = 'approved' THEN 'Your submission was approved' ELSE 'Update on your submission' END,
      format('Your %s was updated to "%s" by an administrator.', replace(p_entity_type, '_', ' '), replace(p_new_status, '_', ' ')),
      NULL
    );
  END IF;
END;
$$;

DROP POLICY IF EXISTS "moderation_reports_update_admin" ON public.moderation_reports;
CREATE POLICY "moderation_reports_update_moderator_or_admin" ON public.moderation_reports
  FOR UPDATE USING (public.is_admin() OR public.has_permission('net:content_moderate'))
  WITH CHECK (public.is_admin() OR public.has_permission('net:content_moderate'));
