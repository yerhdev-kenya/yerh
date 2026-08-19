-- ============================================================================
-- Incubation package — INC-003, INC-009.
--
-- INC-003 (Must): "Applicants can be admitted, waitlisted, or asked for more
-- information." mentorship_matches already models the incubation application
-- (a virtual_incubation-pathway match), but its status CHECK only allowed
-- pending/active/completed/terminated — there was no way to express a
-- waitlist or an information request, and no channel to tell the applicant
-- why. This widens the CHECK and adds admin_notes for the decision reason.
--
-- INC-009 (Should): "Admin can select ventures for demo day." Adds a flag on
-- the match plus an optional note (which cohort/date), scoped to the match
-- rather than the venture since a venture could in principle re-enter a
-- later incubation cycle.
--
-- Both decisions need to reach the applicant — extends the existing
-- trg_notify_session_scheduled-style direct-insert trigger pattern
-- (20260819100000_mentorship_workspace.sql) rather than routing through
-- notify(), since this is itself a SECURITY DEFINER trigger already running
-- with elevated rights.
--
-- (INC-006 "cohort and programme rollups" needs no schema change — it's a
-- client-side aggregation over existing incubation_submissions/milestones.
-- RES-003 "showcase page" reads the pre-existing success_stories table,
-- which already has an is_showcase flag and admin-only write policies.)
-- ============================================================================

ALTER TABLE public.mentorship_matches
  DROP CONSTRAINT mentorship_matches_status_check;

ALTER TABLE public.mentorship_matches
  ADD CONSTRAINT mentorship_matches_status_check
  CHECK (status IN ('pending', 'active', 'completed', 'terminated', 'waitlisted', 'needs_more_info'));

ALTER TABLE public.mentorship_matches
  ADD COLUMN admin_notes TEXT,
  ADD COLUMN selected_for_demo_day BOOLEAN DEFAULT false NOT NULL;

-- ----------------------------------------------------------------------------
-- Notify the applicant when their incubation admission decision changes, or
-- when they're selected for demo day. Scoped to pathway = virtual_incubation
-- since career_growth matches use the same status column but have no
-- "admission" concept — a mentee there just gets accepted/declined directly.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.notify_incubation_decision()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_title TEXT;
  v_body TEXT;
BEGIN
  IF NEW.pathway <> 'virtual_incubation' THEN
    RETURN NEW;
  END IF;

  IF NEW.status IS DISTINCT FROM OLD.status THEN
    v_title := CASE NEW.status
      WHEN 'active' THEN 'Incubation application admitted'
      WHEN 'waitlisted' THEN 'Incubation application waitlisted'
      WHEN 'needs_more_info' THEN 'More information needed'
      WHEN 'terminated' THEN 'Incubation application update'
      ELSE NULL
    END;
    IF v_title IS NOT NULL THEN
      v_body := CASE NEW.status
        WHEN 'active' THEN 'You have been admitted to the incubation programme and matched with a mentor.'
        WHEN 'waitlisted' THEN 'You have been placed on the waitlist for the incubation programme.'
        WHEN 'needs_more_info' THEN 'The incubation team needs more information before deciding on your application.'
        ELSE 'Your incubation application status has changed.'
      END;
      IF NEW.admin_notes IS NOT NULL AND btrim(NEW.admin_notes) <> '' THEN
        v_body := v_body || ' Note: ' || NEW.admin_notes;
      END IF;
      INSERT INTO public.notifications (user_id, type, title, body, link_path)
      VALUES (NEW.mentee_id, 'incubation_decision', v_title, v_body, '/mentorship');
    END IF;
  END IF;

  IF NEW.selected_for_demo_day IS TRUE AND OLD.selected_for_demo_day IS NOT TRUE THEN
    v_body := 'You have been selected for demo day.';
    IF NEW.admin_notes IS NOT NULL AND btrim(NEW.admin_notes) <> '' THEN
      v_body := v_body || ' Note: ' || NEW.admin_notes;
    END IF;
    INSERT INTO public.notifications (user_id, type, title, body, link_path)
    VALUES (NEW.mentee_id, 'demo_day_selected', 'Selected for demo day', v_body, '/mentorship');
  END IF;

  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.notify_incubation_decision() FROM PUBLIC;

DROP TRIGGER IF EXISTS trg_notify_incubation_decision ON public.mentorship_matches;
CREATE TRIGGER trg_notify_incubation_decision
  AFTER UPDATE ON public.mentorship_matches
  FOR EACH ROW EXECUTE FUNCTION public.notify_incubation_decision();
