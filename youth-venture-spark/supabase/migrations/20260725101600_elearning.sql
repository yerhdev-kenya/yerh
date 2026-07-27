-- ============================================================================
-- 2. MODULE 1: E-LEARNING PLATFORM
-- ============================================================================

-- Entrepreneurship courses
CREATE TABLE public.courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  cover_image_url TEXT,
  pass_mark_percentage INTEGER DEFAULT 70 NOT NULL CHECK (pass_mark_percentage BETWEEN 1 AND 100),
  is_published BOOLEAN DEFAULT FALSE NOT NULL,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Course modules/units
CREATE TABLE public.course_modules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID REFERENCES public.courses(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  order_index INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Individual lessons within modules
CREATE TABLE public.course_lessons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  module_id UUID REFERENCES public.course_modules(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  content_type TEXT CHECK (content_type IN ('video', 'reading', 'file')) NOT NULL,
  content_body TEXT,
  media_url TEXT,
  order_index INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Course assessments/quizzes
CREATE TABLE public.quizzes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID REFERENCES public.courses(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  questions_json JSONB NOT NULL,
  pass_mark INTEGER DEFAULT 70 NOT NULL CHECK (pass_mark BETWEEN 1 AND 100),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- User course enrollments and progress tracking
CREATE TABLE public.course_enrollments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  course_id UUID REFERENCES public.courses(id) ON DELETE CASCADE NOT NULL,
  progress_percentage INTEGER DEFAULT 0 NOT NULL CHECK (progress_percentage BETWEEN 0 AND 100),
  status TEXT CHECK (status IN ('enrolled', 'in_progress', 'completed')) DEFAULT 'enrolled' NOT NULL,
  enrolled_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  completed_at TIMESTAMP WITH TIME ZONE,
  UNIQUE (user_id, course_id)
);

CREATE INDEX idx_courses_created_by ON public.courses(created_by);
CREATE INDEX idx_course_modules_course_id ON public.course_modules(course_id);
CREATE INDEX idx_course_lessons_module_id ON public.course_lessons(module_id);
CREATE INDEX idx_quizzes_course_id ON public.quizzes(course_id);
CREATE INDEX idx_course_enrollments_user_id ON public.course_enrollments(user_id);
CREATE INDEX idx_course_enrollments_course_id ON public.course_enrollments(course_id);

-- ============================================================================
-- ROW-LEVEL SECURITY
-- ============================================================================

ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_enrollments ENABLE ROW LEVEL SECURITY;

-- courses: browsable by any authenticated user; managed by their creator or admins
CREATE POLICY "courses_select_authenticated" ON public.courses
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "courses_insert_own" ON public.courses
  FOR INSERT WITH CHECK (created_by = auth.uid() OR public.is_admin());

CREATE POLICY "courses_update_own_or_admin" ON public.courses
  FOR UPDATE USING (created_by = auth.uid() OR public.is_admin())
  WITH CHECK (created_by = auth.uid() OR public.is_admin());

CREATE POLICY "courses_delete_own_or_admin" ON public.courses
  FOR DELETE USING (created_by = auth.uid() OR public.is_admin());

-- course_modules: follow the parent course's creator for writes
CREATE POLICY "course_modules_select_authenticated" ON public.course_modules
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "course_modules_insert_via_course_owner" ON public.course_modules
  FOR INSERT WITH CHECK (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.courses c
      WHERE c.id = course_modules.course_id AND c.created_by = auth.uid()
    )
  );

CREATE POLICY "course_modules_update_via_course_owner" ON public.course_modules
  FOR UPDATE USING (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.courses c
      WHERE c.id = course_modules.course_id AND c.created_by = auth.uid()
    )
  )
  WITH CHECK (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.courses c
      WHERE c.id = course_modules.course_id AND c.created_by = auth.uid()
    )
  );

CREATE POLICY "course_modules_delete_via_course_owner" ON public.course_modules
  FOR DELETE USING (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.courses c
      WHERE c.id = course_modules.course_id AND c.created_by = auth.uid()
    )
  );

-- course_lessons: follow the parent module -> course creator for writes
CREATE POLICY "course_lessons_select_authenticated" ON public.course_lessons
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "course_lessons_insert_via_course_owner" ON public.course_lessons
  FOR INSERT WITH CHECK (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.course_modules m
      JOIN public.courses c ON c.id = m.course_id
      WHERE m.id = course_lessons.module_id AND c.created_by = auth.uid()
    )
  );

CREATE POLICY "course_lessons_update_via_course_owner" ON public.course_lessons
  FOR UPDATE USING (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.course_modules m
      JOIN public.courses c ON c.id = m.course_id
      WHERE m.id = course_lessons.module_id AND c.created_by = auth.uid()
    )
  )
  WITH CHECK (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.course_modules m
      JOIN public.courses c ON c.id = m.course_id
      WHERE m.id = course_lessons.module_id AND c.created_by = auth.uid()
    )
  );

CREATE POLICY "course_lessons_delete_via_course_owner" ON public.course_lessons
  FOR DELETE USING (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.course_modules m
      JOIN public.courses c ON c.id = m.course_id
      WHERE m.id = course_lessons.module_id AND c.created_by = auth.uid()
    )
  );

-- quizzes: follow the parent course's creator for writes
CREATE POLICY "quizzes_select_authenticated" ON public.quizzes
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "quizzes_insert_via_course_owner" ON public.quizzes
  FOR INSERT WITH CHECK (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.courses c
      WHERE c.id = quizzes.course_id AND c.created_by = auth.uid()
    )
  );

CREATE POLICY "quizzes_update_via_course_owner" ON public.quizzes
  FOR UPDATE USING (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.courses c
      WHERE c.id = quizzes.course_id AND c.created_by = auth.uid()
    )
  )
  WITH CHECK (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.courses c
      WHERE c.id = quizzes.course_id AND c.created_by = auth.uid()
    )
  );

CREATE POLICY "quizzes_delete_via_course_owner" ON public.quizzes
  FOR DELETE USING (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.courses c
      WHERE c.id = quizzes.course_id AND c.created_by = auth.uid()
    )
  );

-- course_enrollments: a learner manages their own enrollment record
CREATE POLICY "course_enrollments_select_own_or_admin" ON public.course_enrollments
  FOR SELECT USING (user_id = auth.uid() OR public.is_admin());

CREATE POLICY "course_enrollments_insert_own" ON public.course_enrollments
  FOR INSERT WITH CHECK (user_id = auth.uid() OR public.is_admin());

CREATE POLICY "course_enrollments_update_own_or_admin" ON public.course_enrollments
  FOR UPDATE USING (user_id = auth.uid() OR public.is_admin())
  WITH CHECK (user_id = auth.uid() OR public.is_admin());

CREATE POLICY "course_enrollments_delete_own_or_admin" ON public.course_enrollments
  FOR DELETE USING (user_id = auth.uid() OR public.is_admin());
