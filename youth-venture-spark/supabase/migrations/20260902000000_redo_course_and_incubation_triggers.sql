-- Migration: 20260902000000_redo_course_and_incubation_triggers.sql
-- 1. Safe mentorship notification trigger (never crash when mentor_id is null)
CREATE OR REPLACE FUNCTION public.notify_new_mentorship_request()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.status = 'pending' AND NEW.mentor_id IS NOT NULL THEN
    INSERT INTO public.notifications (user_id, type, title, body, link_path)
    VALUES (NEW.mentor_id, 'match_request', 'New mentorship request', 'A youth entrepreneur has requested you as a mentor.', '/mentor');
  END IF;
  RETURN NEW;
END;
$$;

-- 2. Allow learners to delete their own quiz attempts and lesson attempts when redoing a course
DROP POLICY IF EXISTS "quiz_attempts_delete_own_or_admin" ON public.quiz_attempts;
CREATE POLICY "quiz_attempts_delete_own_or_admin" ON public.quiz_attempts
  FOR DELETE USING (user_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "lesson_attempts_delete_own_or_admin" ON public.lesson_assessment_attempts;
CREATE POLICY "lesson_attempts_delete_own_or_admin" ON public.lesson_assessment_attempts
  FOR DELETE USING (user_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "lesson_submissions_delete_own_or_admin" ON public.lesson_submissions;
CREATE POLICY "lesson_submissions_delete_own_or_admin" ON public.lesson_submissions
  FOR DELETE USING (user_id = auth.uid() OR public.is_admin());

-- 3. Stored procedure to atomically reset a learner's course progress & attempts
CREATE OR REPLACE FUNCTION public.redo_course(p_course_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID := auth.uid();
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  -- 1. Remove final quiz attempts
  DELETE FROM public.quiz_attempts
   WHERE course_id = p_course_id AND user_id = v_user_id;

  -- 2. Remove lesson assessment attempts
  DELETE FROM public.lesson_assessment_attempts
   WHERE course_id = p_course_id AND user_id = v_user_id;

  -- 3. Remove lesson submissions
  DELETE FROM public.lesson_submissions
   WHERE course_id = p_course_id AND user_id = v_user_id;

  -- 4. Remove lesson completions for this course
  DELETE FROM public.lesson_completions lc
   USING public.course_lessons cl, public.course_modules cm
   WHERE lc.lesson_id = cl.id
     AND cl.module_id = cm.id
     AND cm.course_id = p_course_id
     AND lc.user_id = v_user_id;

  -- 5. Reset enrollment record
  UPDATE public.course_enrollments
     SET status = 'in_progress',
         progress_percentage = 0,
         completed_at = NULL
   WHERE course_id = p_course_id AND user_id = v_user_id;

  IF NOT FOUND THEN
    INSERT INTO public.course_enrollments (user_id, course_id, status, progress_percentage)
    VALUES (v_user_id, p_course_id, 'in_progress', 0)
    ON CONFLICT (user_id, course_id) DO UPDATE
      SET status = 'in_progress',
          progress_percentage = 0,
          completed_at = NULL;
  END IF;
END;
$$;

GRANT EXECUTE ON FUNCTION public.redo_course(UUID) TO authenticated;
