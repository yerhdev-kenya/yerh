-- ============================================================================
-- 15. PER-LESSON COMPLETION TRACKING
--
-- course_enrollments only ever stored an aggregate progress_percentage — there
-- was no row-level record of *which* lessons a learner finished, so the
-- frontend had nothing real to drive "lessons unlock in order" / "resume
-- where you left off" UX against (the old prototype kept that array in
-- localStorage instead). This adds the missing fact table and a trigger that
-- keeps course_enrollments.progress_percentage in sync automatically.
--
-- Deliberately NOT auto-flipping status to 'completed' at 100% lesson
-- progress: "completed" requires the learner to also pass the course quiz
-- (set explicitly by the frontend after a passing attempt), matching
-- YERH-LMS-005's issue-certificate-after-completion-rules requirement.
-- ============================================================================

CREATE TABLE public.lesson_completions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  lesson_id UUID REFERENCES public.course_lessons(id) ON DELETE CASCADE NOT NULL,
  completed_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  UNIQUE (user_id, lesson_id)
);

CREATE INDEX idx_lesson_completions_user_id ON public.lesson_completions(user_id);
CREATE INDEX idx_lesson_completions_lesson_id ON public.lesson_completions(lesson_id);

ALTER TABLE public.lesson_completions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "lesson_completions_select_own_or_admin" ON public.lesson_completions
  FOR SELECT USING (user_id = auth.uid() OR public.is_admin());

CREATE POLICY "lesson_completions_insert_own" ON public.lesson_completions
  FOR INSERT WITH CHECK (user_id = auth.uid() AND public.is_active_user());

CREATE POLICY "lesson_completions_delete_own_or_admin" ON public.lesson_completions
  FOR DELETE USING (user_id = auth.uid() OR public.is_admin());

CREATE OR REPLACE FUNCTION public.recalc_course_progress()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID;
  v_course_id UUID;
  v_total INTEGER;
  v_done INTEGER;
  v_pct INTEGER;
BEGIN
  v_user_id := COALESCE(NEW.user_id, OLD.user_id);

  SELECT cm.course_id INTO v_course_id
    FROM public.course_lessons cl JOIN public.course_modules cm ON cm.id = cl.module_id
    WHERE cl.id = COALESCE(NEW.lesson_id, OLD.lesson_id);

  SELECT count(*) INTO v_total
    FROM public.course_lessons cl JOIN public.course_modules cm ON cm.id = cl.module_id
    WHERE cm.course_id = v_course_id;

  SELECT count(*) INTO v_done
    FROM public.lesson_completions lc
    JOIN public.course_lessons cl ON cl.id = lc.lesson_id
    JOIN public.course_modules cm ON cm.id = cl.module_id
    WHERE cm.course_id = v_course_id AND lc.user_id = v_user_id;

  v_pct := CASE WHEN v_total = 0 THEN 0 ELSE LEAST(100, ROUND((v_done::numeric / v_total) * 100)) END;

  UPDATE public.course_enrollments
  SET progress_percentage = v_pct,
      status = CASE WHEN status = 'completed' THEN 'completed' WHEN v_pct > 0 THEN 'in_progress' ELSE 'enrolled' END
  WHERE user_id = v_user_id AND course_id = v_course_id;

  RETURN NULL;
END;
$$;

CREATE TRIGGER trg_recalc_course_progress_ins
  AFTER INSERT ON public.lesson_completions
  FOR EACH ROW EXECUTE FUNCTION public.recalc_course_progress();

CREATE TRIGGER trg_recalc_course_progress_del
  AFTER DELETE ON public.lesson_completions
  FOR EACH ROW EXECUTE FUNCTION public.recalc_course_progress();
