-- ============================================================================
-- Fix course deletion cascade and add admin_delete_course RPC
-- ============================================================================

-- 1. Ensure foreign key on cohorts cascades when a course is deleted
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables 
    WHERE table_schema = 'public' AND table_name = 'cohorts'
  ) THEN
    ALTER TABLE public.cohorts DROP CONSTRAINT IF EXISTS cohorts_course_id_fkey;
    ALTER TABLE public.cohorts 
      ADD CONSTRAINT cohorts_course_id_fkey 
      FOREIGN KEY (course_id) 
      REFERENCES public.courses(id) 
      ON DELETE CASCADE;

    -- Ensure RLS policies exist on cohorts
    ALTER TABLE public.cohorts ENABLE ROW LEVEL SECURITY;

    DROP POLICY IF EXISTS "cohorts_delete_own_or_admin" ON public.cohorts;
    CREATE POLICY "cohorts_delete_own_or_admin" ON public.cohorts
      FOR DELETE TO authenticated
      USING (created_by = auth.uid() OR public.is_admin());

    DROP POLICY IF EXISTS "cohorts_select_all" ON public.cohorts;
    CREATE POLICY "cohorts_select_all" ON public.cohorts
      FOR SELECT TO authenticated
      USING (true);

    DROP POLICY IF EXISTS "cohorts_insert_own_or_admin" ON public.cohorts;
    CREATE POLICY "cohorts_insert_own_or_admin" ON public.cohorts
      FOR INSERT TO authenticated
      WITH CHECK (created_by = auth.uid() OR public.is_admin());

    DROP POLICY IF EXISTS "cohorts_update_own_or_admin" ON public.cohorts;
    CREATE POLICY "cohorts_update_own_or_admin" ON public.cohorts
      FOR UPDATE TO authenticated
      USING (created_by = auth.uid() OR public.is_admin())
      WITH CHECK (created_by = auth.uid() OR public.is_admin());
  END IF;
END $$;

-- 2. Create admin_delete_course RPC (SECURITY DEFINER)
-- This safely cascades deletion of all dependent entities (cohorts, quizzes, attempts,
-- enrollments, modules, lessons, submissions) and deletes the course.
CREATE OR REPLACE FUNCTION public.admin_delete_course(p_course_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_course public.courses;
BEGIN
  SELECT * INTO v_course FROM public.courses WHERE id = p_course_id;
  IF NOT FOUND THEN
    RETURN TRUE;
  END IF;

  IF NOT (
    public.is_admin()
    OR v_course.created_by = auth.uid()
  ) THEN
    RAISE EXCEPTION 'not authorized to delete this course';
  END IF;

  -- 1. Explicitly clean up all dependent children
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'cohorts') THEN
    DELETE FROM public.cohorts WHERE course_id = p_course_id;
  END IF;

  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'demo_days') THEN
    DELETE FROM public.demo_days WHERE course_id = p_course_id;
  END IF;

  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'lesson_assessment_attempts') THEN
    DELETE FROM public.lesson_assessment_attempts WHERE course_id = p_course_id;
  END IF;

  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'lesson_submissions') THEN
    DELETE FROM public.lesson_submissions WHERE course_id = p_course_id;
  END IF;

  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'lesson_feedback') THEN
    DELETE FROM public.lesson_feedback WHERE course_id = p_course_id;
  END IF;

  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'lesson_forum_messages') THEN
    DELETE FROM public.lesson_forum_messages WHERE course_id = p_course_id;
  END IF;

  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'certificate_payments') THEN
    DELETE FROM public.certificate_payments WHERE course_id = p_course_id;
  END IF;

  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'quiz_attempts') THEN
    DELETE FROM public.quiz_attempts WHERE course_id = p_course_id;
  END IF;

  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'quizzes') THEN
    DELETE FROM public.quizzes WHERE course_id = p_course_id;
  END IF;

  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'course_enrollments') THEN
    DELETE FROM public.course_enrollments WHERE course_id = p_course_id;
  END IF;

  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'course_payments') THEN
    DELETE FROM public.course_payments WHERE course_id = p_course_id;
  END IF;

  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'course_modules') THEN
    DELETE FROM public.course_modules WHERE course_id = p_course_id;
  END IF;

  -- 2. Delete the course itself
  DELETE FROM public.courses WHERE id = p_course_id;

  BEGIN
    PERFORM public.log_audit(
      'course_deleted', 'course', p_course_id,
      jsonb_build_object('title', v_course.title, 'deleted_by', auth.uid())
    );
  EXCEPTION WHEN OTHERS THEN
    -- Ignore audit logging failures if audit table or function unavailable
    NULL;
  END;

  RETURN TRUE;
END;
$$;

GRANT EXECUTE ON FUNCTION public.admin_delete_course(UUID) TO authenticated;
