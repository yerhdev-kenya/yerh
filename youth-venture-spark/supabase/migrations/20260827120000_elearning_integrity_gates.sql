-- ============================================================================
-- E-LEARNING INTEGRITY GATES
-- Published courses are the only courses learners may enroll in, complete,
-- assess, or certify. Lesson completion also requires enrollment and follows
-- the curriculum order enforced by a stable helper used from RLS.
-- ============================================================================

ALTER TABLE public.courses
  ADD CONSTRAINT courses_published_requires_stage
  CHECK (NOT is_published OR cardinality(recommended_stage) > 0);

DROP POLICY IF EXISTS "course_enrollments_insert_own_active" ON public.course_enrollments;
CREATE POLICY "course_enrollments_insert_own_active" ON public.course_enrollments
  FOR INSERT WITH CHECK (
    (
      user_id = auth.uid()
      AND public.is_active_user()
      AND EXISTS (
        SELECT 1 FROM public.courses
        WHERE id = course_id AND is_published
      )
    )
    OR public.is_admin()
  );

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

DROP POLICY IF EXISTS "lesson_completions_insert_own" ON public.lesson_completions;
CREATE POLICY "lesson_completions_insert_own" ON public.lesson_completions
  FOR INSERT WITH CHECK (
    user_id = auth.uid()
    AND public.is_active_user()
    AND public.can_complete_lesson(auth.uid(), lesson_id)
  );

CREATE OR REPLACE FUNCTION public.get_quiz_for_attempt(p_course_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_quiz public.quizzes;
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM public.course_enrollments
    WHERE course_id = p_course_id AND user_id = auth.uid()
  ) THEN
    RAISE EXCEPTION 'enrol in this course before taking the quiz';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.courses
    WHERE id = p_course_id AND is_published
  ) THEN
    RAISE EXCEPTION 'this course is not currently available';
  END IF;

  SELECT * INTO v_quiz FROM public.quizzes WHERE course_id = p_course_id LIMIT 1;
  IF NOT FOUND THEN
    RETURN NULL;
  END IF;

  RETURN jsonb_build_object(
    'quiz_id', v_quiz.id,
    'title', v_quiz.title,
    'pass_mark', v_quiz.pass_mark,
    'questions', COALESCE((
      SELECT jsonb_agg(t.elem - 'answer' ORDER BY t.ord)
      FROM jsonb_array_elements(v_quiz.questions_json) WITH ORDINALITY AS t(elem, ord)
    ), '[]'::jsonb)
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.submit_quiz_attempt(p_course_id UUID, p_answers JSONB)
RETURNS TABLE (attempt_no INTEGER, score_percentage INTEGER, passed BOOLEAN, attempts_remaining INTEGER)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_quiz public.quizzes;
  v_max_attempts INTEGER;
  v_prev_attempts INTEGER;
  v_total_lessons INTEGER;
  v_done_lessons INTEGER;
  v_total_questions INTEGER;
  v_correct INTEGER;
  v_attempt_no INTEGER;
  v_score INTEGER;
  v_passed BOOLEAN;
  v_remaining INTEGER;
BEGIN
  IF jsonb_typeof(p_answers) <> 'array' THEN
    RAISE EXCEPTION 'answers must be a JSON array';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.course_enrollments
    WHERE course_id = p_course_id AND user_id = auth.uid()
  ) THEN
    RAISE EXCEPTION 'enrol in this course before taking the quiz';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.courses
    WHERE id = p_course_id AND is_published
  ) THEN
    RAISE EXCEPTION 'this course is not currently available';
  END IF;

  SELECT * INTO v_quiz FROM public.quizzes WHERE course_id = p_course_id LIMIT 1;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'this course has no quiz';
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
    RAISE EXCEPTION 'complete every lesson before taking the final quiz';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.quiz_attempts qa
    WHERE qa.user_id = auth.uid() AND qa.quiz_id = v_quiz.id AND qa.passed
  ) THEN
    RAISE EXCEPTION 'you have already passed this quiz';
  END IF;

  SELECT c.max_quiz_attempts INTO v_max_attempts
    FROM public.courses c WHERE c.id = p_course_id;

  SELECT COALESCE(max(qa.attempt_no), 0) INTO v_prev_attempts
    FROM public.quiz_attempts qa
   WHERE qa.user_id = auth.uid() AND qa.quiz_id = v_quiz.id;

  IF v_max_attempts IS NOT NULL AND v_prev_attempts >= v_max_attempts THEN
    RAISE EXCEPTION 'no attempts remaining for this quiz';
  END IF;

  SELECT count(*)::INTEGER,
    count(*) FILTER (
      WHERE (t.elem->>'answer')::INTEGER IS NOT DISTINCT FROM
        NULLIF(p_answers->>((t.ord - 1)::INTEGER), '')::INTEGER
    )::INTEGER
  INTO v_total_questions, v_correct
  FROM jsonb_array_elements(v_quiz.questions_json) WITH ORDINALITY AS t(elem, ord);

  v_score := CASE WHEN v_total_questions = 0 THEN 0
                  ELSE ROUND((v_correct::numeric / v_total_questions) * 100) END;
  v_passed := v_score >= v_quiz.pass_mark;
  v_attempt_no := v_prev_attempts + 1;

  INSERT INTO public.quiz_attempts (
    quiz_id, course_id, user_id, attempt_no, score_percentage, passed, answers
  )
  VALUES (v_quiz.id, p_course_id, auth.uid(), v_attempt_no, v_score, v_passed, p_answers);

  IF v_passed THEN
    UPDATE public.course_enrollments
       SET status = 'completed', progress_percentage = 100,
           completed_at = TIMEZONE('utc', NOW())
     WHERE course_id = p_course_id AND user_id = auth.uid();
  END IF;

  v_remaining := CASE WHEN v_max_attempts IS NULL THEN NULL
                      ELSE GREATEST(0, v_max_attempts - v_attempt_no) END;
  RETURN QUERY SELECT v_attempt_no, v_score, v_passed, v_remaining;
END;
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

REVOKE EXECUTE ON FUNCTION public.get_quiz_for_attempt(UUID) FROM anon;
REVOKE EXECUTE ON FUNCTION public.submit_quiz_attempt(UUID, JSONB) FROM anon;
