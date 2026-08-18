-- ============================================================================
-- 12. ADMIN RPCS, AUDIT LOGGING, CERTIFICATE ISSUANCE, MENTOR CAPACITY
--
-- These functions are SECURITY DEFINER and owned by the migration role, which
-- in Supabase carries BYPASSRLS — so they can write to certificates/
-- audit_logs/notifications regardless of the client-facing RLS policies on
-- those tables, while still re-checking authorization explicitly inside the
-- function body. This is the pattern the audit report called for: state
-- changes, audit trail, and user notification happen atomically in one
-- server-side call instead of three separate client writes a user could skip
-- or spoof.
-- ============================================================================

CREATE OR REPLACE FUNCTION public.log_audit(p_action TEXT, p_entity_type TEXT, p_entity_id UUID, p_details JSONB DEFAULT NULL)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.audit_logs (user_id, action, entity_type, entity_id, details)
  VALUES (auth.uid(), p_action, p_entity_type, p_entity_id, p_details);
END;
$$;

-- ----------------------------------------------------------------------------
-- Unified approvals queue backend: one function drives every approve/reject
-- action across ventures, listings, mentors, complementors, opportunities,
-- courses and events, so the admin UI can be a single queue instead of six
-- near-duplicate pages, and every decision is logged + notified the same way.
-- ----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.admin_set_approval(p_entity_type TEXT, p_entity_id UUID, p_new_status TEXT)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_owner_id UUID;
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

-- ----------------------------------------------------------------------------
-- User suspension (YERH-ADM-001). Gates new content creation via
-- is_active_user() in the write policies added in the previous migration.
-- ----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.admin_set_user_status(target_user_id UUID, p_active BOOLEAN)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'not authorized';
  END IF;
  UPDATE public.profiles SET is_active = p_active WHERE id = target_user_id;
  PERFORM public.log_audit('user_status_change', 'user', target_user_id, jsonb_build_object('active', p_active));
END;
$$;

-- Re-declare admin_set_user_role to also write an audit row (original version
-- from 20260727120000 did not log).
CREATE OR REPLACE FUNCTION public.admin_set_user_role(target_user_id UUID, new_role_id BIGINT)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'not authorized';
  END IF;

  DELETE FROM public.user_roles WHERE user_id = target_user_id;
  INSERT INTO public.user_roles (user_id, role_id) VALUES (target_user_id, new_role_id);

  PERFORM public.log_audit('user_role_change', 'user', target_user_id, jsonb_build_object('new_role_id', new_role_id));
END;
$$;

-- ----------------------------------------------------------------------------
-- Certificate issuance. certificates.INSERT is intentionally admin-only by
-- RLS (a learner's browser must never self-issue a cert) — so issuance goes
-- through these SECURITY DEFINER functions, which re-validate completion
-- server-side before inserting, rather than relaxing that policy.
-- ----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.issue_course_certificate(p_course_id UUID)
RETURNS public.certificates
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_enrollment public.course_enrollments;
  v_course public.courses;
  v_cert public.certificates;
  v_cert_number TEXT;
BEGIN
  SELECT * INTO v_enrollment FROM public.course_enrollments WHERE course_id = p_course_id AND user_id = auth.uid();
  IF NOT FOUND THEN
    RAISE EXCEPTION 'not enrolled in this course';
  END IF;
  IF v_enrollment.status <> 'completed' THEN
    RAISE EXCEPTION 'course not completed';
  END IF;

  SELECT * INTO v_cert FROM public.certificates WHERE user_id = auth.uid() AND certificate_type = 'course' AND reference_id = p_course_id;
  IF FOUND THEN
    RETURN v_cert;
  END IF;

  SELECT * INTO v_course FROM public.courses WHERE id = p_course_id;
  v_cert_number := 'YERH-CRS-' || to_char(TIMEZONE('utc', NOW()), 'YYYYMM') || '-' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 6));

  INSERT INTO public.certificates (certificate_number, user_id, certificate_type, reference_id, verification_url)
  VALUES (v_cert_number, auth.uid(), 'course', p_course_id, '/verify/' || v_cert_number)
  RETURNING * INTO v_cert;

  PERFORM public.log_audit('certificate_issued', 'certificate', v_cert.id, jsonb_build_object('certificate_type', 'course', 'reference_id', p_course_id));

  INSERT INTO public.notifications (user_id, type, title, body, link_path)
  VALUES (auth.uid(), 'certificate_issued', 'Certificate issued', format('Your certificate for "%s" is ready to download.', v_course.title), '/certificates/' || v_cert.id);

  RETURN v_cert;
END;
$$;

CREATE OR REPLACE FUNCTION public.issue_event_certificate(p_event_id UUID)
RETURNS public.certificates
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_reg public.event_registrations;
  v_event public.events;
  v_cert public.certificates;
  v_cert_number TEXT;
BEGIN
  SELECT * INTO v_reg FROM public.event_registrations WHERE event_id = p_event_id AND user_id = auth.uid();
  IF NOT FOUND OR NOT v_reg.attended THEN
    RAISE EXCEPTION 'attendance not confirmed for this event';
  END IF;

  SELECT * INTO v_event FROM public.events WHERE id = p_event_id;
  IF NOT v_event.certificate_eligible THEN
    RAISE EXCEPTION 'this event does not issue certificates';
  END IF;

  SELECT * INTO v_cert FROM public.certificates WHERE user_id = auth.uid() AND certificate_type = 'bootcamp' AND reference_id = p_event_id;
  IF FOUND THEN
    RETURN v_cert;
  END IF;

  v_cert_number := 'YERH-EVT-' || to_char(TIMEZONE('utc', NOW()), 'YYYYMM') || '-' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 6));

  INSERT INTO public.certificates (certificate_number, user_id, certificate_type, reference_id, verification_url)
  VALUES (v_cert_number, auth.uid(), 'bootcamp', p_event_id, '/verify/' || v_cert_number)
  RETURNING * INTO v_cert;

  PERFORM public.log_audit('certificate_issued', 'certificate', v_cert.id, jsonb_build_object('certificate_type', 'bootcamp', 'reference_id', p_event_id));

  INSERT INTO public.notifications (user_id, type, title, body, link_path)
  VALUES (auth.uid(), 'certificate_issued', 'Certificate issued', format('Your certificate for "%s" is ready to download.', v_event.title), '/certificates/' || v_cert.id);

  RETURN v_cert;
END;
$$;

CREATE OR REPLACE FUNCTION public.issue_incubation_certificate(p_venture_id UUID, p_program_id UUID)
RETURNS public.certificates
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_owner UUID;
  v_total INTEGER;
  v_complete INTEGER;
  v_program public.incubation_programs;
  v_cert public.certificates;
  v_cert_number TEXT;
BEGIN
  SELECT owner_id INTO v_owner FROM public.ventures WHERE id = p_venture_id;
  IF v_owner IS NULL THEN
    RAISE EXCEPTION 'venture not found';
  END IF;
  IF v_owner IS DISTINCT FROM auth.uid() AND NOT public.is_admin() THEN
    RAISE EXCEPTION 'not authorized for this venture';
  END IF;

  SELECT count(*) INTO v_total FROM public.incubation_milestones WHERE program_id = p_program_id;
  SELECT count(*) INTO v_complete FROM public.incubation_submissions s
    JOIN public.incubation_milestones m ON m.id = s.milestone_id
    WHERE m.program_id = p_program_id AND s.venture_id = p_venture_id AND s.status = 'complete';

  IF v_total = 0 OR v_complete < v_total THEN
    RAISE EXCEPTION 'incubation milestones not yet complete (% of %)', v_complete, v_total;
  END IF;

  SELECT * INTO v_cert FROM public.certificates WHERE user_id = v_owner AND certificate_type = 'incubation' AND reference_id = p_program_id;
  IF FOUND THEN
    RETURN v_cert;
  END IF;

  SELECT * INTO v_program FROM public.incubation_programs WHERE id = p_program_id;
  v_cert_number := 'YERH-INC-' || to_char(TIMEZONE('utc', NOW()), 'YYYYMM') || '-' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 6));

  INSERT INTO public.certificates (certificate_number, user_id, certificate_type, reference_id, verification_url)
  VALUES (v_cert_number, v_owner, 'incubation', p_program_id, '/verify/' || v_cert_number)
  RETURNING * INTO v_cert;

  PERFORM public.log_audit('certificate_issued', 'certificate', v_cert.id, jsonb_build_object('certificate_type', 'incubation', 'venture_id', p_venture_id, 'program_id', p_program_id));

  INSERT INTO public.notifications (user_id, type, title, body, link_path)
  VALUES (v_owner, 'certificate_issued', 'Incubation certificate issued', format('Congratulations - you completed "%s".', v_program.title), '/certificates/' || v_cert.id);

  RETURN v_cert;
END;
$$;

-- Curated public read for certificate verification: exposes only the
-- non-sensitive fields a verifier needs (recipient name + credential title),
-- never the full profiles/certificates tables, and is owned by the migration
-- role so it bypasses the owner/admin-only RLS on the base tables by design.
CREATE VIEW public.certificate_verifications AS
SELECT
  c.certificate_number,
  c.certificate_type,
  c.issued_at,
  p.full_name AS recipient_name,
  CASE c.certificate_type
    WHEN 'course' THEN (SELECT title FROM public.courses WHERE id = c.reference_id)
    WHEN 'bootcamp' THEN (SELECT title FROM public.events WHERE id = c.reference_id)
    WHEN 'incubation' THEN (SELECT title FROM public.incubation_programs WHERE id = c.reference_id)
  END AS credential_title
FROM public.certificates c
JOIN public.profiles p ON p.id = c.user_id;

GRANT SELECT ON public.certificate_verifications TO anon, authenticated;

-- ----------------------------------------------------------------------------
-- Mentor capacity enforcement (YERH-MEN-007): "admin cannot assign beyond
-- capacity unless intentionally overridden" — admins can still force a match
-- past capacity; self-service mentee requests cannot.
-- ----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.check_mentor_capacity()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_capacity INTEGER;
  v_active_count INTEGER;
BEGIN
  IF NEW.status IN ('pending', 'active') AND NOT public.is_admin() THEN
    SELECT mentorship_capacity INTO v_capacity FROM public.mentor_profiles WHERE user_id = NEW.mentor_id;
    IF v_capacity IS NOT NULL THEN
      SELECT count(*) INTO v_active_count FROM public.mentorship_matches
        WHERE mentor_id = NEW.mentor_id
          AND status IN ('pending', 'active')
          AND id <> COALESCE(NEW.id, '00000000-0000-0000-0000-000000000000'::uuid);
      IF v_active_count >= v_capacity THEN
        RAISE EXCEPTION 'mentor is at capacity (% of % active mentees)', v_active_count, v_capacity;
      END IF;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_check_mentor_capacity ON public.mentorship_matches;
CREATE TRIGGER trg_check_mentor_capacity
  BEFORE INSERT OR UPDATE ON public.mentorship_matches
  FOR EACH ROW EXECUTE FUNCTION public.check_mentor_capacity();

-- Mentee request creates a notification for the target mentor.
CREATE OR REPLACE FUNCTION public.notify_new_mentorship_request()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.status = 'pending' THEN
    INSERT INTO public.notifications (user_id, type, title, body, link_path)
    VALUES (NEW.mentor_id, 'match_request', 'New mentorship request', 'A youth entrepreneur has requested you as a mentor.', '/mentor');
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_notify_new_mentorship_request ON public.mentorship_matches;
CREATE TRIGGER trg_notify_new_mentorship_request
  AFTER INSERT ON public.mentorship_matches
  FOR EACH ROW EXECUTE FUNCTION public.notify_new_mentorship_request();

-- Event registration confirmation notification (YERH-EVT-002).
CREATE OR REPLACE FUNCTION public.notify_event_registration()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_event public.events;
BEGIN
  SELECT * INTO v_event FROM public.events WHERE id = NEW.event_id;
  INSERT INTO public.notifications (user_id, type, title, body, link_path)
  VALUES (
    NEW.user_id, 'event_registration',
    'Registration confirmed',
    format('You are registered for "%s" on %s.', v_event.title, to_char(v_event.start_time, 'DD Mon YYYY, HH24:MI')),
    '/my-events'
  );
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_notify_event_registration ON public.event_registrations;
CREATE TRIGGER trg_notify_event_registration
  AFTER INSERT ON public.event_registrations
  FOR EACH ROW EXECUTE FUNCTION public.notify_event_registration();

-- Opportunity application response notification (YERH-COM-004).
CREATE OR REPLACE FUNCTION public.notify_opportunity_status_change()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_title TEXT;
BEGIN
  IF NEW.status IS DISTINCT FROM OLD.status THEN
    SELECT title INTO v_title FROM public.opportunities WHERE id = NEW.opportunity_id;
    INSERT INTO public.notifications (user_id, type, title, body, link_path)
    VALUES (
      NEW.applicant_id, 'opportunity_response',
      'Update on your application',
      format('Your application to "%s" is now "%s".', v_title, replace(NEW.status, '_', ' ')),
      '/opportunities'
    );
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_notify_opportunity_status_change ON public.opportunity_applications;
CREATE TRIGGER trg_notify_opportunity_status_change
  AFTER UPDATE ON public.opportunity_applications
  FOR EACH ROW EXECUTE FUNCTION public.notify_opportunity_status_change();
