-- ============================================================================
-- Re-create can_complete_lesson in case it's missing on remote
CREATE OR REPLACE FUNCTION public.can_complete_lesson(p_user_id UUID, p_lesson_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  WITH ordered_lessons AS (
    SELECT
      cl.id,
      cm.course_id,
      lag(cl.id) OVER (
        PARTITION BY cm.course_id
        ORDER BY cm.order_index, cl.order_index, cl.id
      ) AS previous_lesson_id
    FROM public.course_lessons cl
    JOIN public.course_modules cm ON cm.id = cl.module_id
  ), current_lesson AS (
    SELECT * FROM ordered_lessons WHERE id = p_lesson_id
  )
  SELECT EXISTS (
    SELECT 1
    FROM current_lesson current_row
    JOIN public.course_enrollments ce
      ON ce.course_id = current_row.course_id
     AND ce.user_id = p_user_id
    WHERE current_row.previous_lesson_id IS NULL
       OR EXISTS (
         SELECT 1 FROM public.lesson_completions lc
         WHERE lc.user_id = p_user_id
           AND lc.lesson_id = current_row.previous_lesson_id
       )
  );
$$;

-- Fix group_members DELETE policy so users can cancel requests
DROP POLICY IF EXISTS "Users can delete their own pending memberships" ON public.group_members;
CREATE POLICY "Users can delete their own pending memberships" ON public.group_members
  FOR DELETE USING (user_id = auth.uid() AND status = 'pending');

-- RPC to bypass RLS and securely fetch pending group approvals for Admins
CREATE OR REPLACE FUNCTION get_pending_group_approvals()
RETURNS TABLE (
  id UUID,
  group_id UUID,
  user_id UUID,
  role TEXT,
  status TEXT,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ,
  group_name TEXT,
  applicant_name TEXT,
  applicant_email TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM user_roles ur
    JOIN roles r ON ur.role_id = r.id
    WHERE ur.user_id = auth.uid() AND r.name IN ('platform_admin', 'content_manager')
  ) THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;

  RETURN QUERY
  SELECT 
    gm.id, gm.group_id, gm.user_id, gm.role, gm.status, gm.created_at, gm.updated_at,
    g.name AS group_name, p.full_name AS applicant_name, p.email AS applicant_email
  FROM group_members gm
  JOIN groups g ON gm.group_id = g.id
  JOIN profiles p ON gm.user_id = p.id
  WHERE gm.status = 'pending'
  ORDER BY gm.created_at DESC;
END;
$$;

-- MODULE-LEVEL PRACTICAL EXECUTION + ASSESSMENT LESSONS
--
-- graded artefact in a course was the single course-level final quiz
-- (public.quizzes -> submit_quiz_attempt). This migration adds two new lesson
-- content types that live INSIDE a module:
--
--   'practical'  — the learner must submit evidence of execution
--                  (text write-up, link, or uploaded file) before the lesson
--                  can be marked complete.
--   'assessment' — a short module-level quiz. Questions live in a separate
--                  table (public.lesson_assessments) so the answer key is
--                  never readable through the learner-visible course_lessons
--                  row, exactly like public.quizzes.
--
-- Certificate eligibility now additionally requires: every practical lesson
-- submitted and every module assessment passed. The course-level final quiz
-- behaviour is deliberately UNCHANGED — issue_course_certificate() still
-- demands a passed public.quizzes attempt when a course quiz exists.
--
-- Everything here is additive. No existing row is rewritten: the content_type
-- CHECK is widened (never narrowed), all new columns are nullable or
-- defaulted, and all new tables start empty. Existing courses keep behaving
-- exactly as before because they have zero practical/assessment lessons.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 1. Widen the lesson content type + practical authoring columns
-- ---------------------------------------------------------------------------

ALTER TABLE public.course_lessons
  DROP CONSTRAINT IF EXISTS course_lessons_content_type_check;

ALTER TABLE public.course_lessons
  ADD CONSTRAINT course_lessons_content_type_check
  CHECK (content_type IN ('video', 'reading', 'file', 'practical', 'assessment'));

ALTER TABLE public.course_lessons
  ADD COLUMN IF NOT EXISTS submission_type TEXT
    CHECK (submission_type IN ('text', 'link', 'file', 'any')),
  ADD COLUMN IF NOT EXISTS submission_guidance TEXT;

COMMENT ON COLUMN public.course_lessons.submission_type IS
  'Practical lessons only: what evidence the learner must provide.';

-- ---------------------------------------------------------------------------
-- 2. Module-level assessment definitions (answer key lives here)
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.lesson_assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lesson_id UUID REFERENCES public.course_lessons(id) ON DELETE CASCADE NOT NULL UNIQUE,
  title TEXT NOT NULL DEFAULT 'Module assessment',
  questions_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  pass_mark INTEGER NOT NULL DEFAULT 70 CHECK (pass_mark BETWEEN 1 AND 100),
  max_attempts INTEGER CHECK (max_attempts IS NULL OR max_attempts > 0),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.lesson_assessments TO authenticated;
GRANT ALL ON public.lesson_assessments TO service_role;

ALTER TABLE public.lesson_assessments ENABLE ROW LEVEL SECURITY;

-- Author-or-admin only. Learners reach the questions through
-- get_lesson_assessment(), which strips the 'answer' key server-side.
CREATE OR REPLACE FUNCTION public.owns_lesson(p_lesson_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.course_lessons cl
    JOIN public.course_modules cm ON cm.id = cl.module_id
    JOIN public.courses c ON c.id = cm.course_id
    WHERE cl.id = p_lesson_id AND c.created_by = auth.uid()
  );
$$;

DROP POLICY IF EXISTS "lesson_assessments_rw_owner_or_admin" ON public.lesson_assessments;
CREATE POLICY "lesson_assessments_rw_owner_or_admin" ON public.lesson_assessments
  FOR ALL
  USING (public.owns_lesson(lesson_id) OR public.is_admin())
  WITH CHECK (public.owns_lesson(lesson_id) OR public.is_admin());

-- Answer-free summary for learners.
CREATE OR REPLACE VIEW public.lesson_assessment_summary
WITH (security_invoker = false) AS
  SELECT
    la.lesson_id,
    cm.course_id,
    la.title,
    la.pass_mark,
    la.max_attempts,
    jsonb_array_length(la.questions_json) AS question_count
  FROM public.lesson_assessments la
  JOIN public.course_lessons cl ON cl.id = la.lesson_id
  JOIN public.course_modules cm ON cm.id = cl.module_id;

GRANT SELECT ON public.lesson_assessment_summary TO authenticated;
REVOKE ALL ON public.lesson_assessment_summary FROM anon;

-- ---------------------------------------------------------------------------
-- 3. Learner artefacts: practical submissions + assessment attempts
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.lesson_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lesson_id UUID REFERENCES public.course_lessons(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  course_id UUID REFERENCES public.courses(id) ON DELETE CASCADE NOT NULL,
  submission_text TEXT,
  submission_url TEXT,
  submitted_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  UNIQUE (user_id, lesson_id)
);

CREATE INDEX IF NOT EXISTS idx_lesson_submissions_course ON public.lesson_submissions(course_id);
CREATE INDEX IF NOT EXISTS idx_lesson_submissions_user ON public.lesson_submissions(user_id);

GRANT SELECT ON public.lesson_submissions TO authenticated;
GRANT ALL ON public.lesson_submissions TO service_role;

ALTER TABLE public.lesson_submissions ENABLE ROW LEVEL SECURITY;

-- Writes only ever happen inside submit_lesson_practical() (SECURITY DEFINER),
-- so no INSERT/UPDATE policy is granted to the client.
DROP POLICY IF EXISTS "lesson_submissions_select_own_owner_admin" ON public.lesson_submissions;
CREATE POLICY "lesson_submissions_select_own_owner_admin" ON public.lesson_submissions
  FOR SELECT USING (
    user_id = auth.uid() OR public.owns_lesson(lesson_id) OR public.is_admin()
  );

CREATE TABLE IF NOT EXISTS public.lesson_assessment_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lesson_id UUID REFERENCES public.course_lessons(id) ON DELETE CASCADE NOT NULL,
  course_id UUID REFERENCES public.courses(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  attempt_no INTEGER NOT NULL,
  score_percentage INTEGER NOT NULL CHECK (score_percentage BETWEEN 0 AND 100),
  passed BOOLEAN NOT NULL,
  answers JSONB NOT NULL DEFAULT '[]'::jsonb,
  submitted_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  UNIQUE (user_id, lesson_id, attempt_no)
);

CREATE INDEX IF NOT EXISTS idx_lesson_attempts_course ON public.lesson_assessment_attempts(course_id);
CREATE INDEX IF NOT EXISTS idx_lesson_attempts_user ON public.lesson_assessment_attempts(user_id);

GRANT SELECT ON public.lesson_assessment_attempts TO authenticated;
GRANT ALL ON public.lesson_assessment_attempts TO service_role;

ALTER TABLE public.lesson_assessment_attempts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "lesson_attempts_select_own_owner_admin" ON public.lesson_assessment_attempts;
CREATE POLICY "lesson_attempts_select_own_owner_admin" ON public.lesson_assessment_attempts
  FOR SELECT USING (
    user_id = auth.uid() OR public.owns_lesson(lesson_id) OR public.is_admin()
  );

-- ---------------------------------------------------------------------------
-- 4. Completion gate: practical/assessment lessons cannot be self-ticked
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.lesson_activity_satisfied(p_user_id UUID, p_lesson_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
DECLARE
  v_type TEXT;
BEGIN
  SELECT content_type INTO v_type FROM public.course_lessons WHERE id = p_lesson_id;
  IF v_type IS NULL THEN
    RETURN FALSE;
  END IF;

  IF v_type = 'practical' THEN
    RETURN EXISTS (
      SELECT 1 FROM public.lesson_submissions
      WHERE user_id = p_user_id AND lesson_id = p_lesson_id
    );
  END IF;

  IF v_type = 'assessment' THEN
    RETURN EXISTS (
      SELECT 1 FROM public.lesson_assessment_attempts
      WHERE user_id = p_user_id AND lesson_id = p_lesson_id AND passed
    );
  END IF;

  -- video / reading / file: unchanged, self-marked.
  RETURN TRUE;
END;
$$;

DROP POLICY IF EXISTS "lesson_completions_insert_own" ON public.lesson_completions;
CREATE POLICY "lesson_completions_insert_own" ON public.lesson_completions
  FOR INSERT WITH CHECK (
    user_id = auth.uid()
    AND public.is_active_user()
    AND public.can_complete_lesson(auth.uid(), lesson_id)
    AND public.lesson_activity_satisfied(auth.uid(), lesson_id)
  );

-- ---------------------------------------------------------------------------
-- 5. RPCs — practical submission
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.submit_lesson_practical(
  p_lesson_id UUID,
  p_text TEXT DEFAULT NULL,
  p_url TEXT DEFAULT NULL
)
RETURNS public.lesson_submissions
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_course_id UUID;
  v_type TEXT;
  v_submission_type TEXT;
  v_row public.lesson_submissions;
BEGIN
  SELECT cm.course_id, cl.content_type, cl.submission_type
    INTO v_course_id, v_type, v_submission_type
    FROM public.course_lessons cl
    JOIN public.course_modules cm ON cm.id = cl.module_id
   WHERE cl.id = p_lesson_id;

  IF v_course_id IS NULL THEN
    RAISE EXCEPTION 'lesson not found';
  END IF;
  IF v_type <> 'practical' THEN
    RAISE EXCEPTION 'this lesson is not a practical execution';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.course_enrollments
    WHERE course_id = v_course_id AND user_id = auth.uid()
  ) THEN
    RAISE EXCEPTION 'enrol in this course before submitting work';
  END IF;

  IF NOT public.can_complete_lesson(auth.uid(), p_lesson_id) THEN
    RAISE EXCEPTION 'complete the previous lesson first';
  END IF;

  IF COALESCE(v_submission_type, 'any') = 'text'
     AND COALESCE(btrim(p_text), '') = '' THEN
    RAISE EXCEPTION 'a written submission is required';
  END IF;
  IF COALESCE(v_submission_type, 'any') IN ('link', 'file')
     AND COALESCE(btrim(p_url), '') = '' THEN
    RAISE EXCEPTION 'a link or file is required';
  END IF;
  IF COALESCE(btrim(p_text), '') = '' AND COALESCE(btrim(p_url), '') = '' THEN
    RAISE EXCEPTION 'add a write-up or a link before submitting';
  END IF;

  INSERT INTO public.lesson_submissions (
    lesson_id, user_id, course_id, submission_text, submission_url
  )
  VALUES (p_lesson_id, auth.uid(), v_course_id, NULLIF(btrim(p_text), ''), NULLIF(btrim(p_url), ''))
  ON CONFLICT (user_id, lesson_id) DO UPDATE
    SET submission_text = EXCLUDED.submission_text,
        submission_url = EXCLUDED.submission_url,
        submitted_at = TIMEZONE('utc', NOW())
  RETURNING * INTO v_row;

  INSERT INTO public.lesson_completions (user_id, lesson_id)
  VALUES (auth.uid(), p_lesson_id)
  ON CONFLICT (user_id, lesson_id) DO NOTHING;

  RETURN v_row;
END;
$$;

-- ---------------------------------------------------------------------------
-- 6. RPCs — module assessment (mirrors the course-level quiz contract)
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.get_lesson_assessment(p_lesson_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_course_id UUID;
  v_assessment public.lesson_assessments;
BEGIN
  SELECT cm.course_id INTO v_course_id
    FROM public.course_lessons cl
    JOIN public.course_modules cm ON cm.id = cl.module_id
   WHERE cl.id = p_lesson_id;

  IF v_course_id IS NULL THEN
    RAISE EXCEPTION 'lesson not found';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.course_enrollments
    WHERE course_id = v_course_id AND user_id = auth.uid()
  ) THEN
    RAISE EXCEPTION 'enrol in this course before taking the assessment';
  END IF;

  SELECT * INTO v_assessment FROM public.lesson_assessments WHERE lesson_id = p_lesson_id;
  IF NOT FOUND THEN
    RETURN NULL;
  END IF;

  RETURN jsonb_build_object(
    'lesson_id', p_lesson_id,
    'title', v_assessment.title,
    'pass_mark', v_assessment.pass_mark,
    'max_attempts', v_assessment.max_attempts,
    'questions', COALESCE((
      SELECT jsonb_agg(t.elem - 'answer' ORDER BY t.ord)
      FROM jsonb_array_elements(v_assessment.questions_json) WITH ORDINALITY AS t(elem, ord)
    ), '[]'::jsonb)
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.submit_lesson_assessment(p_lesson_id UUID, p_answers JSONB)
RETURNS TABLE (attempt_no INTEGER, score_percentage INTEGER, passed BOOLEAN, attempts_remaining INTEGER)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_course_id UUID;
  v_type TEXT;
  v_assessment public.lesson_assessments;
  v_prev INTEGER;
  v_total INTEGER;
  v_correct INTEGER;
  v_attempt INTEGER;
  v_score INTEGER;
  v_passed BOOLEAN;
  v_remaining INTEGER;
BEGIN
  IF jsonb_typeof(p_answers) <> 'array' THEN
    RAISE EXCEPTION 'answers must be a JSON array';
  END IF;

  SELECT cm.course_id, cl.content_type INTO v_course_id, v_type
    FROM public.course_lessons cl
    JOIN public.course_modules cm ON cm.id = cl.module_id
   WHERE cl.id = p_lesson_id;

  IF v_course_id IS NULL THEN
    RAISE EXCEPTION 'lesson not found';
  END IF;
  IF v_type <> 'assessment' THEN
    RAISE EXCEPTION 'this lesson is not an assessment';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.course_enrollments
    WHERE course_id = v_course_id AND user_id = auth.uid()
  ) THEN
    RAISE EXCEPTION 'enrol in this course before taking the assessment';
  END IF;

  IF NOT public.can_complete_lesson(auth.uid(), p_lesson_id) THEN
    RAISE EXCEPTION 'complete the previous lesson first';
  END IF;

  SELECT * INTO v_assessment FROM public.lesson_assessments WHERE lesson_id = p_lesson_id;
  IF NOT FOUND OR jsonb_array_length(v_assessment.questions_json) = 0 THEN
    RAISE EXCEPTION 'this assessment has no questions yet';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.lesson_assessment_attempts
    WHERE user_id = auth.uid() AND lesson_id = p_lesson_id AND passed
  ) THEN
    RAISE EXCEPTION 'you have already passed this assessment';
  END IF;

  SELECT COALESCE(max(a.attempt_no), 0) INTO v_prev
    FROM public.lesson_assessment_attempts a
   WHERE a.user_id = auth.uid() AND a.lesson_id = p_lesson_id;

  IF v_assessment.max_attempts IS NOT NULL AND v_prev >= v_assessment.max_attempts THEN
    RAISE EXCEPTION 'no attempts remaining for this assessment';
  END IF;

  SELECT count(*)::INTEGER,
    count(*) FILTER (
      WHERE (t.elem->>'answer')::INTEGER IS NOT DISTINCT FROM
        NULLIF(p_answers->>((t.ord - 1)::INTEGER), '')::INTEGER
    )::INTEGER
  INTO v_total, v_correct
  FROM jsonb_array_elements(v_assessment.questions_json) WITH ORDINALITY AS t(elem, ord);

  v_score := CASE WHEN v_total = 0 THEN 0 ELSE ROUND((v_correct::numeric / v_total) * 100) END;
  v_passed := v_score >= v_assessment.pass_mark;
  v_attempt := v_prev + 1;

  INSERT INTO public.lesson_assessment_attempts (
    lesson_id, course_id, user_id, attempt_no, score_percentage, passed, answers
  ) VALUES (
    p_lesson_id, v_course_id, auth.uid(), v_attempt, v_score, v_passed, p_answers
  );

  IF v_passed THEN
    INSERT INTO public.lesson_completions (user_id, lesson_id)
    VALUES (auth.uid(), p_lesson_id)
    ON CONFLICT (user_id, lesson_id) DO NOTHING;
  END IF;

  v_remaining := CASE WHEN v_assessment.max_attempts IS NULL THEN NULL
                      ELSE GREATEST(0, v_assessment.max_attempts - v_attempt) END;
  RETURN QUERY SELECT v_attempt, v_score, v_passed, v_remaining;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.submit_lesson_practical(UUID, TEXT, TEXT) FROM anon;
REVOKE EXECUTE ON FUNCTION public.get_lesson_assessment(UUID) FROM anon;
REVOKE EXECUTE ON FUNCTION public.submit_lesson_assessment(UUID, JSONB) FROM anon;

-- ---------------------------------------------------------------------------
-- 7. Certificate eligibility — module activities now count
--
-- The course-level final quiz rule is copied over verbatim; the only new
-- clauses are the two module-activity checks. Courses with no practical or
-- assessment lessons behave exactly as before.
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.course_activities_outstanding(p_user_id UUID, p_course_id UUID)
RETURNS TABLE (lesson_id UUID, lesson_title TEXT, content_type TEXT)
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT cl.id, cl.title, cl.content_type
  FROM public.course_lessons cl
  JOIN public.course_modules cm ON cm.id = cl.module_id
  WHERE cm.course_id = p_course_id
    AND cl.content_type IN ('practical', 'assessment')
    AND NOT public.lesson_activity_satisfied(p_user_id, cl.id)
  ORDER BY cm.order_index, cl.order_index;
$$;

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
  v_quiz_id UUID;
  v_total_lessons INTEGER;
  v_done_lessons INTEGER;
  v_outstanding INTEGER;
BEGIN
  SELECT * INTO v_enrollment FROM public.course_enrollments
   WHERE course_id = p_course_id AND user_id = auth.uid();
  IF NOT FOUND THEN
    RAISE EXCEPTION 'not enrolled in this course';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.courses
    WHERE id = p_course_id AND is_published
  ) THEN
    RAISE EXCEPTION 'this course is not currently available';
  END IF;

  IF v_enrollment.status <> 'completed' THEN
    RAISE EXCEPTION 'course not completed';
  END IF;

  SELECT count(*) INTO v_total_lessons
    FROM public.course_lessons cl
    JOIN public.course_modules cm ON cm.id = cl.module_id
   WHERE cm.course_id = p_course_id;
  SELECT count(*) INTO v_done_lessons
    FROM public.lesson_completions lc
    JOIN public.course_lessons cl ON cl.id = lc.lesson_id
    JOIN public.course_modules cm ON cm.id = cl.module_id
   WHERE cm.course_id = p_course_id AND lc.user_id = auth.uid();

  IF v_total_lessons > 0 AND v_done_lessons < v_total_lessons THEN
    RAISE EXCEPTION 'course not completed';
  END IF;

  -- NEW: every module-level practical must be submitted and every module
  -- assessment passed.
  SELECT count(*) INTO v_outstanding
    FROM public.course_activities_outstanding(auth.uid(), p_course_id);
  IF v_outstanding > 0 THEN
    RAISE EXCEPTION 'complete every module practical and assessment first';
  END IF;

  -- UNCHANGED: course-level final assessment.
  SELECT id INTO v_quiz_id FROM public.quizzes
   WHERE course_id = p_course_id LIMIT 1;
  IF v_quiz_id IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM public.quiz_attempts qa
    WHERE qa.user_id = auth.uid() AND qa.quiz_id = v_quiz_id AND qa.passed
  ) THEN
    RAISE EXCEPTION 'final quiz not passed';
  END IF;

  SELECT * INTO v_cert FROM public.certificates
   WHERE user_id = auth.uid() AND certificate_type = 'course'
     AND reference_id = p_course_id;
  IF FOUND THEN RETURN v_cert; END IF;

  SELECT * INTO v_course FROM public.courses WHERE id = p_course_id;
  v_cert_number := 'YERH-CRS-' || to_char(TIMEZONE('utc', NOW()), 'YYYYMM') || '-' ||
    upper(substr(md5(random()::text || clock_timestamp()::text), 1, 6));

  INSERT INTO public.certificates (
    certificate_number, user_id, certificate_type, reference_id, verification_url
  ) VALUES (
    v_cert_number, auth.uid(), 'course', p_course_id, '/verify/' || v_cert_number
  ) RETURNING * INTO v_cert;

  PERFORM public.log_audit(
    'certificate_issued', 'certificate', v_cert.id,
    jsonb_build_object('certificate_type', 'course', 'reference_id', p_course_id)
  );
  INSERT INTO public.notifications (user_id, type, title, body, link_path)
  VALUES (
    auth.uid(), 'certificate_issued', 'Certificate issued',
    format('Your certificate for "%s" is ready to download.', v_course.title),
    '/certificates/' || v_cert.id
  );
  RETURN v_cert;
END;
$$;

-- The final quiz also refuses to open while module activities are outstanding
-- (it already required every lesson to be complete; this makes the failure
-- message accurate for the new lesson types).
CREATE OR REPLACE FUNCTION public.assert_module_activities_done(p_course_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_outstanding INTEGER;
BEGIN
  SELECT count(*) INTO v_outstanding
    FROM public.course_activities_outstanding(auth.uid(), p_course_id);
  IF v_outstanding > 0 THEN
    RAISE EXCEPTION 'complete every module practical and assessment first';
  END IF;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.course_activities_outstanding(UUID, UUID) FROM anon;
REVOKE EXECUTE ON FUNCTION public.assert_module_activities_done(UUID) FROM anon;
