-- ============================================================================
-- Migration: 20260902000001_milestone_submissions_flow.sql
-- FIX: incubation milestone submissions flow
-- 1. Ensure is_venture_admitted_to_incubation allows pending pathway matches
--    and checks both venture_id and mentee ownership so founders can submit
--    Stage 1 deliverables immediately upon pathway initiation.
-- 2. Ensure is_mentor_for_venture recognizes mentor via either venture_id
--    or mentee pairing across active and pending states.
-- 3. Update notification trigger on submissions to link to /mentor.
-- ============================================================================

-- 1. Incubation admission check
CREATE OR REPLACE FUNCTION public.is_venture_admitted_to_incubation(p_venture_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.mentorship_matches m
    WHERE (
      m.venture_id = p_venture_id
      OR m.mentee_id = (SELECT owner_id FROM public.ventures WHERE id = p_venture_id)
    )
    AND m.pathway = 'virtual_incubation'
    AND m.status IN ('pending', 'active', 'completed')
  );
$$;

REVOKE EXECUTE ON FUNCTION public.is_venture_admitted_to_incubation(UUID) FROM anon;

-- 2. Mentor verification check
CREATE OR REPLACE FUNCTION public.is_mentor_for_venture(p_venture_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.mentorship_matches m
    WHERE (
      m.venture_id = p_venture_id
      OR m.mentee_id = (SELECT owner_id FROM public.ventures WHERE id = p_venture_id)
    )
    AND m.mentor_id = auth.uid()
    AND m.status IN ('pending', 'active', 'completed')
  );
$$;

REVOKE EXECUTE ON FUNCTION public.is_mentor_for_venture(UUID) FROM anon;

-- 3. Trigger to notify mentor on submission
CREATE OR REPLACE FUNCTION public.notify_mentor_on_submission()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_mentor_id UUID;
  v_venture_name TEXT;
  v_milestone_name TEXT;
BEGIN
  IF (TG_OP = 'INSERT' OR (TG_OP = 'UPDATE' AND NEW.status = 'pending' AND OLD.status != 'pending')) THEN
    
    -- Find mentor either by direct venture_id or by owner's mentee match
    SELECT mentor_id INTO v_mentor_id 
    FROM public.mentorship_matches 
    WHERE (
      venture_id = NEW.venture_id 
      OR mentee_id = (SELECT owner_id FROM public.ventures WHERE id = NEW.venture_id)
    )
    AND pathway = 'virtual_incubation' 
    AND mentor_id IS NOT NULL
    LIMIT 1;

    IF v_mentor_id IS NOT NULL THEN
      SELECT business_name INTO v_venture_name FROM public.ventures WHERE id = NEW.venture_id;
      SELECT stage_name INTO v_milestone_name FROM public.incubation_milestones WHERE id = NEW.milestone_id;

      PERFORM public.notify(
        v_mentor_id,
        'milestone_submission',
        COALESCE(v_venture_name, 'Venture') || ' submitted a milestone',
        'Ready for review: ' || COALESCE(v_milestone_name, 'Stage Deliverable'),
        '/mentor'
      );
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_notify_mentor_on_submission ON public.incubation_submissions;

CREATE TRIGGER trg_notify_mentor_on_submission
AFTER INSERT OR UPDATE ON public.incubation_submissions
FOR EACH ROW
EXECUTE FUNCTION public.notify_mentor_on_submission();
