-- ============================================================================
-- 6. MODULE 5 & 6: NETWORKING, COMPLEMENTORS & OPPORTUNITIES
-- ============================================================================

-- Community discussion groups and forums
CREATE TABLE public.forums (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL,
  is_private BOOLEAN DEFAULT FALSE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Posts published within forums
CREATE TABLE public.forum_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  forum_id UUID REFERENCES public.forums(id) ON DELETE CASCADE NOT NULL,
  author_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  content TEXT NOT NULL,
  attachment_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Community moderation flags and report queue
CREATE TABLE public.moderation_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reported_by UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  entity_type TEXT CHECK (entity_type IN ('forum_post', 'marketplace_listing', 'profile')) NOT NULL,
  entity_id UUID NOT NULL,
  reason TEXT NOT NULL,
  status TEXT CHECK (status IN ('pending', 'reviewed', 'action_taken', 'dismissed')) DEFAULT 'pending' NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Profiles for investors, funds, accelerators, and partners
CREATE TABLE public.complementor_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE UNIQUE NOT NULL,
  organization_name TEXT NOT NULL,
  org_type TEXT NOT NULL,
  sector_focus TEXT[] NOT NULL,
  contact_person TEXT NOT NULL,
  approval_status TEXT CHECK (approval_status IN ('pending', 'approved', 'rejected')) DEFAULT 'pending' NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Opportunities (grants, funding calls, competitions)
CREATE TABLE public.opportunities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  complementor_id UUID REFERENCES public.complementor_profiles(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  eligibility_criteria TEXT,
  deadline TIMESTAMP WITH TIME ZONE NOT NULL,
  approval_status TEXT CHECK (approval_status IN ('pending', 'approved', 'rejected')) DEFAULT 'pending' NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Entrepreneur submissions to listed opportunities
CREATE TABLE public.opportunity_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  opportunity_id UUID REFERENCES public.opportunities(id) ON DELETE CASCADE NOT NULL,
  venture_id UUID REFERENCES public.ventures(id) ON DELETE CASCADE NOT NULL,
  applicant_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  status TEXT CHECK (status IN ('submitted', 'under_review', 'shortlisted', 'rejected', 'awarded')) DEFAULT 'submitted' NOT NULL,
  applied_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  UNIQUE (opportunity_id, venture_id)
);

CREATE INDEX idx_forum_posts_forum_id ON public.forum_posts(forum_id);
CREATE INDEX idx_forum_posts_author_id ON public.forum_posts(author_id);
CREATE INDEX idx_moderation_reports_reported_by ON public.moderation_reports(reported_by);
CREATE INDEX idx_moderation_reports_entity ON public.moderation_reports(entity_type, entity_id);
CREATE INDEX idx_complementor_profiles_user_id ON public.complementor_profiles(user_id);
CREATE INDEX idx_opportunities_complementor_id ON public.opportunities(complementor_id);
CREATE INDEX idx_opportunity_applications_opportunity_id ON public.opportunity_applications(opportunity_id);
CREATE INDEX idx_opportunity_applications_venture_id ON public.opportunity_applications(venture_id);
CREATE INDEX idx_opportunity_applications_applicant_id ON public.opportunity_applications(applicant_id);

-- ============================================================================
-- ROW-LEVEL SECURITY
-- ============================================================================

ALTER TABLE public.forums ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.forum_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.moderation_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complementor_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.opportunities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.opportunity_applications ENABLE ROW LEVEL SECURITY;

-- forums: readable lookup of discussion spaces, admin-managed
CREATE POLICY "forums_select_authenticated" ON public.forums
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "forums_insert_admin" ON public.forums
  FOR INSERT WITH CHECK (public.is_admin());

CREATE POLICY "forums_update_admin" ON public.forums
  FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "forums_delete_admin" ON public.forums
  FOR DELETE USING (public.is_admin());

-- forum_posts: readable by any authenticated user; managed by their author or admins
CREATE POLICY "forum_posts_select_authenticated" ON public.forum_posts
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "forum_posts_insert_own" ON public.forum_posts
  FOR INSERT WITH CHECK (author_id = auth.uid() OR public.is_admin());

CREATE POLICY "forum_posts_update_own_or_admin" ON public.forum_posts
  FOR UPDATE USING (author_id = auth.uid() OR public.is_admin())
  WITH CHECK (author_id = auth.uid() OR public.is_admin());

CREATE POLICY "forum_posts_delete_own_or_admin" ON public.forum_posts
  FOR DELETE USING (author_id = auth.uid() OR public.is_admin());

-- moderation_reports: reporters can see/create their own reports; admins triage all
CREATE POLICY "moderation_reports_select_own_or_admin" ON public.moderation_reports
  FOR SELECT USING (reported_by = auth.uid() OR public.is_admin());

CREATE POLICY "moderation_reports_insert_own" ON public.moderation_reports
  FOR INSERT WITH CHECK (reported_by = auth.uid() OR public.is_admin());

CREATE POLICY "moderation_reports_update_admin" ON public.moderation_reports
  FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "moderation_reports_delete_admin" ON public.moderation_reports
  FOR DELETE USING (public.is_admin());

-- complementor_profiles: discoverable by any authenticated user; managed by their owner or admins
CREATE POLICY "complementor_profiles_select_authenticated" ON public.complementor_profiles
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "complementor_profiles_insert_own" ON public.complementor_profiles
  FOR INSERT WITH CHECK (user_id = auth.uid() OR public.is_admin());

CREATE POLICY "complementor_profiles_update_own_or_admin" ON public.complementor_profiles
  FOR UPDATE USING (user_id = auth.uid() OR public.is_admin())
  WITH CHECK (user_id = auth.uid() OR public.is_admin());

CREATE POLICY "complementor_profiles_delete_own_or_admin" ON public.complementor_profiles
  FOR DELETE USING (user_id = auth.uid() OR public.is_admin());

-- opportunities: browsable listings; managed via the parent complementor profile's owner
CREATE POLICY "opportunities_select_authenticated" ON public.opportunities
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "opportunities_insert_via_complementor_owner" ON public.opportunities
  FOR INSERT WITH CHECK (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.complementor_profiles cp
      WHERE cp.id = opportunities.complementor_id AND cp.user_id = auth.uid()
    )
  );

CREATE POLICY "opportunities_update_via_complementor_owner" ON public.opportunities
  FOR UPDATE USING (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.complementor_profiles cp
      WHERE cp.id = opportunities.complementor_id AND cp.user_id = auth.uid()
    )
  )
  WITH CHECK (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.complementor_profiles cp
      WHERE cp.id = opportunities.complementor_id AND cp.user_id = auth.uid()
    )
  );

CREATE POLICY "opportunities_delete_via_complementor_owner" ON public.opportunities
  FOR DELETE USING (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.complementor_profiles cp
      WHERE cp.id = opportunities.complementor_id AND cp.user_id = auth.uid()
    )
  );

-- opportunity_applications: visible to the applicant, the hosting complementor, and admins
CREATE POLICY "opportunity_applications_select_participant_or_admin" ON public.opportunity_applications
  FOR SELECT USING (
    applicant_id = auth.uid() OR public.is_admin() OR EXISTS (
      SELECT 1 FROM public.opportunities o
      JOIN public.complementor_profiles cp ON cp.id = o.complementor_id
      WHERE o.id = opportunity_applications.opportunity_id AND cp.user_id = auth.uid()
    )
  );

CREATE POLICY "opportunity_applications_insert_own" ON public.opportunity_applications
  FOR INSERT WITH CHECK (applicant_id = auth.uid() OR public.is_admin());

CREATE POLICY "opportunity_applications_update_complementor_or_admin" ON public.opportunity_applications
  FOR UPDATE USING (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.opportunities o
      JOIN public.complementor_profiles cp ON cp.id = o.complementor_id
      WHERE o.id = opportunity_applications.opportunity_id AND cp.user_id = auth.uid()
    )
  )
  WITH CHECK (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.opportunities o
      JOIN public.complementor_profiles cp ON cp.id = o.complementor_id
      WHERE o.id = opportunity_applications.opportunity_id AND cp.user_id = auth.uid()
    )
  );

CREATE POLICY "opportunity_applications_delete_admin" ON public.opportunity_applications
  FOR DELETE USING (public.is_admin());
