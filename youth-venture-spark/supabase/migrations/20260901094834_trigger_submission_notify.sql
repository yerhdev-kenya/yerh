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
  -- Only trigger when a submission is created or changes to 'pending'
  IF (TG_OP = 'INSERT' OR (TG_OP = 'UPDATE' AND NEW.status = 'pending' AND OLD.status != 'pending')) THEN
    
    -- Find the active mentor for this venture in virtual_incubation
    SELECT mentor_id INTO v_mentor_id 
    FROM public.mentorship_matches 
    WHERE venture_id = NEW.venture_id 
      AND pathway = 'virtual_incubation' 
      AND status = 'active'
    LIMIT 1;

    IF v_mentor_id IS NOT NULL THEN
      -- Get venture name
      SELECT business_name INTO v_venture_name FROM public.ventures WHERE id = NEW.venture_id;
      
      -- Get milestone name
      SELECT stage_name INTO v_milestone_name FROM public.incubation_milestones WHERE id = NEW.milestone_id;

      -- Send notification
      PERFORM public.notify(
        v_mentor_id,
        'milestone_submission',
        v_venture_name || ' submitted a milestone',
        'Ready for review: ' || v_milestone_name,
        '/dashboard/network'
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
