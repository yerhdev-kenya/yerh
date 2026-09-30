-- ============================================================================
-- Migration: 20260929030000_learning_flow_overhaul.sql
-- Description: Non-destructive additions for YERH Learning Flow Restructuring
-- ============================================================================

-- 1. Course Enrollments: last_accessed_lecture_id for seamless resume
ALTER TABLE public.course_enrollments
  ADD COLUMN IF NOT EXISTS last_accessed_lecture_id UUID REFERENCES public.course_lessons(id) ON DELETE SET NULL;

-- 2. Course Modules: publication draft state
ALTER TABLE public.course_modules
  ADD COLUMN IF NOT EXISTS is_published BOOLEAN NOT NULL DEFAULT true;

-- 3. Course Lessons: publication state, duration in seconds, linked quiz, and extracted book pages
ALTER TABLE public.course_lessons
  ADD COLUMN IF NOT EXISTS is_published BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS duration_seconds INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS quiz_id UUID REFERENCES public.quizzes(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS extracted_pages JSONB NOT NULL DEFAULT '[]'::jsonb;

-- 4. Courses: downloadable materials, price currency, and configurable certificate fee
ALTER TABLE public.courses
  ADD COLUMN IF NOT EXISTS price_currency TEXT NOT NULL DEFAULT 'KES',
  ADD COLUMN IF NOT EXISTS materials JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS certificate_fee_amount NUMERIC NOT NULL DEFAULT 500;

-- 4b. Ensure admin_set_approval automatically marks course as published when approved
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
    UPDATE public.courses
       SET approval_status = p_new_status,
           is_published = (p_new_status = 'approved'),
           updated_at = TIMEZONE('utc', NOW())
     WHERE id = p_entity_id;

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
      CASE WHEN p_new_status = 'approved' THEN 'Your course submission was approved and published' ELSE 'Update on your submission' END,
      format('Your %s was updated to "%s" by an administrator.', replace(p_entity_type, '_', ' '), replace(p_new_status, '_', ' ')),
      CASE WHEN p_entity_type = 'course' THEN '/courses/' || p_entity_id::text ELSE '/' END
    );
  END IF;
END;
$$;

-- 5. Sub-topic Feedback Table
CREATE TABLE IF NOT EXISTS public.lesson_feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lesson_id UUID NOT NULL REFERENCES public.course_lessons(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT lesson_feedback_user_lesson_unique UNIQUE (lesson_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_lesson_feedback_lesson ON public.lesson_feedback(lesson_id);
CREATE INDEX IF NOT EXISTS idx_lesson_feedback_course ON public.lesson_feedback(course_id);

ALTER TABLE public.lesson_feedback ENABLE ROW LEVEL SECURITY;

-- Learners can read all feedback (aggregated or public) or their own
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'lesson_feedback' AND policyname = 'lesson_feedback_select_policy'
  ) THEN
    CREATE POLICY lesson_feedback_select_policy ON public.lesson_feedback
      FOR SELECT USING (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'lesson_feedback' AND policyname = 'lesson_feedback_insert_own'
  ) THEN
    CREATE POLICY lesson_feedback_insert_own ON public.lesson_feedback
      FOR INSERT WITH CHECK (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'lesson_feedback' AND policyname = 'lesson_feedback_update_own'
  ) THEN
    CREATE POLICY lesson_feedback_update_own ON public.lesson_feedback
      FOR UPDATE USING (auth.uid() = user_id);
  END IF;
END $$;

-- 6. Sub-topic Forum Messages Table
CREATE TABLE IF NOT EXISTS public.lesson_forum_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lesson_id UUID NOT NULL REFERENCES public.course_lessons(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL CHECK (char_length(content) > 0 AND char_length(content) <= 3000),
  attachment_url TEXT,
  parent_id UUID REFERENCES public.lesson_forum_messages(id) ON DELETE CASCADE,
  is_hidden BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_lesson_forum_lesson ON public.lesson_forum_messages(lesson_id);
CREATE INDEX IF NOT EXISTS idx_lesson_forum_course ON public.lesson_forum_messages(course_id);

ALTER TABLE public.lesson_forum_messages ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'lesson_forum_messages' AND policyname = 'lesson_forum_select_visible'
  ) THEN
    CREATE POLICY lesson_forum_select_visible ON public.lesson_forum_messages
      FOR SELECT USING (
        NOT is_hidden OR
        auth.uid() = author_id OR
        EXISTS (
          SELECT 1 FROM public.user_roles ur
          JOIN public.roles r ON ur.role_id = r.id
          WHERE ur.user_id = auth.uid() AND r.name IN ('admin', 'super_admin')
        )
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'lesson_forum_messages' AND policyname = 'lesson_forum_insert_auth'
  ) THEN
    CREATE POLICY lesson_forum_insert_auth ON public.lesson_forum_messages
      FOR INSERT WITH CHECK (auth.uid() = author_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'lesson_forum_messages' AND policyname = 'lesson_forum_update_mod'
  ) THEN
    CREATE POLICY lesson_forum_update_mod ON public.lesson_forum_messages
      FOR UPDATE USING (
        auth.uid() = author_id OR
        EXISTS (
          SELECT 1 FROM public.user_roles ur
          JOIN public.roles r ON ur.role_id = r.id
          WHERE ur.user_id = auth.uid() AND r.name IN ('admin', 'super_admin')
        ) OR
        EXISTS (
          SELECT 1 FROM public.courses c
          WHERE c.id = course_id AND c.created_by = auth.uid()
        )
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'lesson_forum_messages' AND policyname = 'lesson_forum_delete_mod'
  ) THEN
    CREATE POLICY lesson_forum_delete_mod ON public.lesson_forum_messages
      FOR DELETE USING (
        auth.uid() = author_id OR
        EXISTS (
          SELECT 1 FROM public.user_roles ur
          JOIN public.roles r ON ur.role_id = r.id
          WHERE ur.user_id = auth.uid() AND r.name IN ('admin', 'super_admin')
        )
      );
  END IF;
END $$;

-- 7. Certificate Payments Table (Authentication fee)
CREATE TABLE IF NOT EXISTS public.certificate_payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  amount NUMERIC NOT NULL,
  currency TEXT NOT NULL DEFAULT 'KES',
  payment_method TEXT NOT NULL,
  reference TEXT,
  status TEXT NOT NULL DEFAULT 'completed',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT certificate_payments_user_course_unique UNIQUE (user_id, course_id)
);

ALTER TABLE public.certificate_payments ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'certificate_payments' AND policyname = 'cert_payments_select'
  ) THEN
    CREATE POLICY cert_payments_select ON public.certificate_payments
      FOR SELECT USING (
        auth.uid() = user_id OR
        EXISTS (
          SELECT 1 FROM public.user_roles ur
          JOIN public.roles r ON ur.role_id = r.id
          WHERE ur.user_id = auth.uid() AND r.name IN ('admin', 'super_admin')
        )
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'certificate_payments' AND policyname = 'cert_payments_insert'
  ) THEN
    CREATE POLICY cert_payments_insert ON public.certificate_payments
      FOR INSERT WITH CHECK (auth.uid() = user_id);
  END IF;
END $$;
