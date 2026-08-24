-- ============================================================================
-- 27. ASSESSMENT INTEGRITY: move quiz scoring and course completion server-side
--
-- A course certificate is J1's terminal artifact and feeds the M&E report the
-- grant is measured by. Until now nothing about it was verified server-side:
--
--   1. `quizzes_select_authenticated ... USING (true)` (20260725101600) let any
--      authenticated user read every quiz row, and useCourse() embeds
--      `quizzes(*)` — so the answer key `{question, options, answer}` reached
--      the browser on page load, before the quiz was even opened.
--   2. Scoring happened entirely in QuizDialog.tsx.
--   3. `course_enrollments_update_own_or_admin` let a learner's own client
--      write status='completed'.
--   4. issue_course_certificate() checked only that flag.
--
-- Net effect: two console calls produced a real, QR-verifiable certificate for
-- a course with zero lessons read and zero questions answered. There was also
-- no record of attempts at all — the "Attempt N" pill was React state that
-- reset when the dialog closed, so there was no history and no cap.
--
-- This migration makes the database the only thing that can score a quiz or
-- complete an enrollment. The client submits answers and is told the result.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Attempt history.
--
-- Note the deliberate absence of INSERT/UPDATE/DELETE policies: this table is
-- written exclusively by submit_quiz_attempt() below, which is SECURITY
-- DEFINER and therefore bypasses RLS. A client cannot forge an attempt, which
-- is the entire point of the table.
-- ----------------------------------------------------------------------------
CREATE TABLE public.quiz_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quiz_id UUID REFERENCES public.quizzes(id) ON DELETE CASCADE NOT NULL,
  course_id UUID REFERENCES public.courses(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  attempt_no INTEGER NOT NULL CHECK (attempt_no > 0),
  score_percentage INTEGER NOT NULL CHECK (score_percentage BETWEEN 0 AND 100),
  passed BOOLEAN NOT NULL,
  answers JSONB NOT NULL,
  submitted_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  UNIQUE (user_id, quiz_id, attempt_no)
);

CREATE INDEX idx_quiz_attempts_user_course ON public.quiz_attempts(user_id, course_id);
CREATE INDEX idx_quiz_attempts_quiz_id ON public.quiz_attempts(quiz_id);

ALTER TABLE public.quiz_attempts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "quiz_attempts_select_own_or_admin" ON public.quiz_attempts
  FOR SELECT USING (user_id = auth.uid() OR public.is_admin());

-- ----------------------------------------------------------------------------
-- 2. Attempt cap. NULL means unlimited, which is the existing behaviour, so
--    no course changes meaning when this ships.
-- ----------------------------------------------------------------------------
ALTER TABLE public.courses
  ADD COLUMN max_quiz_attempts INTEGER CHECK (max_quiz_attempts IS NULL OR max_quiz_attempts > 0);

COMMENT ON COLUMN public.courses.max_quiz_attempts IS
  'Maximum final-quiz attempts per learner. NULL = unlimited.';

-- ----------------------------------------------------------------------------
-- 3. Close the answer-key leak.
--
-- Only someone who can author the course can read its raw quiz row from here
-- on. Learners get an empty `quizzes` array from the existing embed (an
-- RLS-filtered embed returns no rows rather than erroring), and reach the
-- questions through get_quiz_for_attempt() below instead.
--
-- Mirrors the shape of the existing quizzes_update/delete_via_course_owner
-- policies exactly, so read and write access to a quiz stay in step: the
-- course's author, or an admin. Nobody else.
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "quizzes_select_authenticated" ON public.quizzes;
CREATE POLICY "quizzes_select_via_course_owner" ON public.quizzes
  FOR SELECT USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.courses c
      WHERE c.id = quizzes.course_id AND c.created_by = auth.uid()
    )
  );

-- ----------------------------------------------------------------------------
-- 4. Answer-free summary, so the course page can still say "there is a quiz,
--    the pass mark is N, it has M questions" without shipping the key.
--
-- Same curated-read pattern as certificate_verifications (20260818120400):
-- owned by the migration role so it deliberately sees past the policy above,
-- while selecting only non-sensitive columns.
-- ----------------------------------------------------------------------------
CREATE VIEW public.course_quiz_summary AS
SELECT
  q.id AS quiz_id,
  q.course_id,
  q.title,
  q.pass_mark,
  jsonb_array_length(q.questions_json) AS question_count,
  c.max_quiz_attempts
FROM public.quizzes q
JOIN public.courses c ON c.id = q.course_id
WHERE c.is_published OR public.is_admin();

GRANT SELECT ON public.course_quiz_summary TO authenticated;

-- ----------------------------------------------------------------------------
-- 5. Serve the questions to a learner with the key stripped.
-- ----------------------------------------------------------------------------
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

  SELECT * INTO v_quiz FROM public.quizzes WHERE course_id = p_course_id LIMIT 1;
  IF NOT FOUND THEN
    RETURN NULL;
  END IF;

  RETURN jsonb_build_object(
    'quiz_id', v_quiz.id,
    'title', v_quiz.title,
    'pass_mark', v_quiz.pass_mark,
    -- `- 'answer'` removes the correct-option index from each question object.
    'questions', COALESCE((
      SELECT jsonb_agg(t.elem - 'answer' ORDER BY t.ord)
      FROM jsonb_array_elements(v_quiz.questions_json) WITH ORDINALITY AS t(elem, ord)
    ), '[]'::jsonb)
  );
END;
$$;

-- ----------------------------------------------------------------------------
-- 6. Score the attempt in the database.
--
-- p_answers is a JSONB array positionally matching questions_json: element i
-- is the chosen option index for question i, or null if unanswered.
--
-- This is the ONLY thing in the system that may set an enrollment to
-- 'completed' (see the policy change in step 7).
-- ----------------------------------------------------------------------------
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

  SELECT * INTO v_quiz FROM public.quizzes WHERE course_id = p_course_id LIMIT 1;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'this course has no quiz';
  END IF;

  -- Every lesson must be done first. The frontend already gates on this; here
  -- it is enforced rather than trusted.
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

  SELECT c.max_quiz_attempts INTO v_max_attempts FROM public.courses c WHERE c.id = p_course_id;

  SELECT COALESCE(max(qa.attempt_no), 0) INTO v_prev_attempts
    FROM public.quiz_attempts qa
   WHERE qa.user_id = auth.uid() AND qa.quiz_id = v_quiz.id;

  IF v_max_attempts IS NOT NULL AND v_prev_attempts >= v_max_attempts THEN
    RAISE EXCEPTION 'no attempts remaining for this quiz';
  END IF;

  -- Score positionally against the stored key.
  SELECT
    count(*)::INTEGER,
    count(*) FILTER (
      WHERE (t.elem->>'answer')::INTEGER
            IS NOT DISTINCT FROM NULLIF(p_answers->>((t.ord - 1)::INTEGER), '')::INTEGER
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
       SET status = 'completed',
           progress_percentage = 100,
           completed_at = TIMEZONE('utc'::text, NOW())
     WHERE course_id = p_course_id AND user_id = auth.uid();
  END IF;

  v_remaining := CASE WHEN v_max_attempts IS NULL THEN NULL
                      ELSE GREATEST(0, v_max_attempts - v_attempt_no) END;

  RETURN QUERY SELECT v_attempt_no, v_score, v_passed, v_remaining;
END;
$$;

-- ----------------------------------------------------------------------------
-- 7. Take completion out of the client's hands.
--
-- Nothing legitimate regresses: progress_percentage is already maintained by
-- the recalc_course_progress() trigger off lesson_completions (20260818120700),
-- and 'completed' now comes from submit_quiz_attempt() above. The frontend
-- hooks that wrote here (useUpdateCourseProgress / useSubmitQuiz) are removed
-- in the same change.
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "course_enrollments_update_own_or_admin" ON public.course_enrollments;
CREATE POLICY "course_enrollments_update_admin_only" ON public.course_enrollments
  FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());

-- ----------------------------------------------------------------------------
-- 8. Defence in depth on issuance.
--
-- submit_quiz_attempt() is now the only path to 'completed', so this should be
-- unreachable — but the certificate is the artifact that matters, so it
-- re-derives the evidence itself rather than trusting a single flag.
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
  v_quiz_id UUID;
  v_total_lessons INTEGER;
  v_done_lessons INTEGER;
BEGIN
  SELECT * INTO v_enrollment FROM public.course_enrollments
   WHERE course_id = p_course_id AND user_id = auth.uid();
  IF NOT FOUND THEN
    RAISE EXCEPTION 'not enrolled in this course';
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

  SELECT id INTO v_quiz_id FROM public.quizzes WHERE course_id = p_course_id LIMIT 1;
  IF v_quiz_id IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM public.quiz_attempts qa
    WHERE qa.user_id = auth.uid() AND qa.quiz_id = v_quiz_id AND qa.passed
  ) THEN
    RAISE EXCEPTION 'final quiz not passed';
  END IF;

  SELECT * INTO v_cert FROM public.certificates
   WHERE user_id = auth.uid() AND certificate_type = 'course' AND reference_id = p_course_id;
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

-- ----------------------------------------------------------------------------
-- 9. Keep the new RPCs off the anonymous surface (see 20260819091500).
-- ----------------------------------------------------------------------------
REVOKE EXECUTE ON FUNCTION public.get_quiz_for_attempt(UUID) FROM anon;
REVOKE EXECUTE ON FUNCTION public.submit_quiz_attempt(UUID, JSONB) FROM anon;

COMMENT ON FUNCTION public.submit_quiz_attempt(UUID, JSONB) IS
  'Scores a final-quiz attempt server-side and records it in quiz_attempts. The only path to course_enrollments.status = ''completed''.';
