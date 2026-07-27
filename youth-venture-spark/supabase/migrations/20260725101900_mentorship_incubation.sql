-- ============================================================================
-- 5. MODULE 4: MENTOR MATCHMAKING & VIRTUAL INCUBATION
-- ============================================================================

-- Verified mentor profiles
CREATE TABLE public.mentor_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE UNIQUE NOT NULL,
  expertise TEXT[] NOT NULL,
  industry_sectors TEXT[] NOT NULL,
  years_experience INTEGER NOT NULL,
  mentorship_capacity INTEGER DEFAULT 3 NOT NULL,
  approval_status TEXT CHECK (approval_status IN ('pending', 'approved', 'rejected')) DEFAULT 'pending' NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Mentorship active pairing instances
CREATE TABLE public.mentorship_matches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mentor_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  mentee_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  venture_id UUID REFERENCES public.ventures(id) ON DELETE CASCADE,
  pathway TEXT CHECK (pathway IN ('career_growth', 'virtual_incubation')) NOT NULL,
  status TEXT CHECK (status IN ('pending', 'active', 'completed', 'terminated')) DEFAULT 'pending' NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Session logs and progress notes for mentor pairs
CREATE TABLE public.mentorship_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id UUID REFERENCES public.mentorship_matches(id) ON DELETE CASCADE NOT NULL,
  scheduled_at TIMESTAMP WITH TIME ZONE NOT NULL,
  notes TEXT,
  action_items TEXT,
  mentor_feedback TEXT,
  mentee_feedback TEXT,
  status TEXT CHECK (status IN ('scheduled', 'completed', 'cancelled')) DEFAULT 'scheduled' NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Structured incubation program tracks
CREATE TABLE public.incubation_programs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Incubation milestone requirements
CREATE TABLE public.incubation_milestones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id UUID REFERENCES public.incubation_programs(id) ON DELETE CASCADE NOT NULL,
  stage_number INTEGER NOT NULL,
  stage_name TEXT NOT NULL,
  required_output_description TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Venture submissions against incubation milestones
CREATE TABLE public.incubation_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  venture_id UUID REFERENCES public.ventures(id) ON DELETE CASCADE NOT NULL,
  milestone_id UUID REFERENCES public.incubation_milestones(id) ON DELETE CASCADE NOT NULL,
  submission_file_url TEXT,
  status TEXT CHECK (status IN ('pending', 'complete', 'needs_revision')) DEFAULT 'pending' NOT NULL,
  mentor_notes TEXT,
  validated_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

CREATE INDEX idx_mentor_profiles_user_id ON public.mentor_profiles(user_id);
CREATE INDEX idx_mentorship_matches_mentor_id ON public.mentorship_matches(mentor_id);
CREATE INDEX idx_mentorship_matches_mentee_id ON public.mentorship_matches(mentee_id);
CREATE INDEX idx_mentorship_matches_venture_id ON public.mentorship_matches(venture_id);
CREATE INDEX idx_mentorship_sessions_match_id ON public.mentorship_sessions(match_id);
CREATE INDEX idx_incubation_milestones_program_id ON public.incubation_milestones(program_id);
CREATE INDEX idx_incubation_submissions_venture_id ON public.incubation_submissions(venture_id);
CREATE INDEX idx_incubation_submissions_milestone_id ON public.incubation_submissions(milestone_id);

-- ============================================================================
-- ROW-LEVEL SECURITY
-- ============================================================================

ALTER TABLE public.mentor_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mentorship_matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mentorship_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.incubation_programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.incubation_milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.incubation_submissions ENABLE ROW LEVEL SECURITY;

-- mentor_profiles: discoverable by any authenticated user; managed by the mentor or admins
CREATE POLICY "mentor_profiles_select_authenticated" ON public.mentor_profiles
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "mentor_profiles_insert_own" ON public.mentor_profiles
  FOR INSERT WITH CHECK (user_id = auth.uid() OR public.is_admin());

CREATE POLICY "mentor_profiles_update_own_or_admin" ON public.mentor_profiles
  FOR UPDATE USING (user_id = auth.uid() OR public.is_admin())
  WITH CHECK (user_id = auth.uid() OR public.is_admin());

CREATE POLICY "mentor_profiles_delete_own_or_admin" ON public.mentor_profiles
  FOR DELETE USING (user_id = auth.uid() OR public.is_admin());

-- mentorship_matches: visible/manageable by either paired party or admins
CREATE POLICY "mentorship_matches_select_participant_or_admin" ON public.mentorship_matches
  FOR SELECT USING (mentor_id = auth.uid() OR mentee_id = auth.uid() OR public.is_admin());

CREATE POLICY "mentorship_matches_insert_participant" ON public.mentorship_matches
  FOR INSERT WITH CHECK (mentor_id = auth.uid() OR mentee_id = auth.uid() OR public.is_admin());

CREATE POLICY "mentorship_matches_update_participant_or_admin" ON public.mentorship_matches
  FOR UPDATE USING (mentor_id = auth.uid() OR mentee_id = auth.uid() OR public.is_admin())
  WITH CHECK (mentor_id = auth.uid() OR mentee_id = auth.uid() OR public.is_admin());

CREATE POLICY "mentorship_matches_delete_admin" ON public.mentorship_matches
  FOR DELETE USING (public.is_admin());

-- mentorship_sessions: visible/manageable via the parent match's participants
CREATE POLICY "mentorship_sessions_select_via_match" ON public.mentorship_sessions
  FOR SELECT USING (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.mentorship_matches m
      WHERE m.id = mentorship_sessions.match_id
        AND (m.mentor_id = auth.uid() OR m.mentee_id = auth.uid())
    )
  );

CREATE POLICY "mentorship_sessions_insert_via_match" ON public.mentorship_sessions
  FOR INSERT WITH CHECK (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.mentorship_matches m
      WHERE m.id = mentorship_sessions.match_id
        AND (m.mentor_id = auth.uid() OR m.mentee_id = auth.uid())
    )
  );

CREATE POLICY "mentorship_sessions_update_via_match" ON public.mentorship_sessions
  FOR UPDATE USING (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.mentorship_matches m
      WHERE m.id = mentorship_sessions.match_id
        AND (m.mentor_id = auth.uid() OR m.mentee_id = auth.uid())
    )
  )
  WITH CHECK (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.mentorship_matches m
      WHERE m.id = mentorship_sessions.match_id
        AND (m.mentor_id = auth.uid() OR m.mentee_id = auth.uid())
    )
  );

CREATE POLICY "mentorship_sessions_delete_admin" ON public.mentorship_sessions
  FOR DELETE USING (public.is_admin());

-- incubation_programs / incubation_milestones: readable curriculum lookup, admin-managed
CREATE POLICY "incubation_programs_select_authenticated" ON public.incubation_programs
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "incubation_programs_insert_admin" ON public.incubation_programs
  FOR INSERT WITH CHECK (public.is_admin());

CREATE POLICY "incubation_programs_update_admin" ON public.incubation_programs
  FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "incubation_programs_delete_admin" ON public.incubation_programs
  FOR DELETE USING (public.is_admin());

CREATE POLICY "incubation_milestones_select_authenticated" ON public.incubation_milestones
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "incubation_milestones_insert_admin" ON public.incubation_milestones
  FOR INSERT WITH CHECK (public.is_admin());

CREATE POLICY "incubation_milestones_update_admin" ON public.incubation_milestones
  FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "incubation_milestones_delete_admin" ON public.incubation_milestones
  FOR DELETE USING (public.is_admin());

-- incubation_submissions: managed by the submitting venture's owner; visible to admins too
CREATE POLICY "incubation_submissions_select_via_venture_owner" ON public.incubation_submissions
  FOR SELECT USING (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.ventures v
      WHERE v.id = incubation_submissions.venture_id AND v.owner_id = auth.uid()
    )
  );

CREATE POLICY "incubation_submissions_insert_via_venture_owner" ON public.incubation_submissions
  FOR INSERT WITH CHECK (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.ventures v
      WHERE v.id = incubation_submissions.venture_id AND v.owner_id = auth.uid()
    )
  );

CREATE POLICY "incubation_submissions_update_via_venture_owner_or_admin" ON public.incubation_submissions
  FOR UPDATE USING (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.ventures v
      WHERE v.id = incubation_submissions.venture_id AND v.owner_id = auth.uid()
    )
  )
  WITH CHECK (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.ventures v
      WHERE v.id = incubation_submissions.venture_id AND v.owner_id = auth.uid()
    )
  );

CREATE POLICY "incubation_submissions_delete_admin" ON public.incubation_submissions
  FOR DELETE USING (public.is_admin());
