-- ============================================================================
-- 9. CMS: SITE SETTINGS, BANNERS, ANNOUNCEMENTS, FAQS, SUCCESS STORIES
-- Closes YERH-GEN-007 and YERH-ADM-005/006 — none of this had a data model.
-- ============================================================================

CREATE TABLE public.site_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

CREATE TABLE public.banners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  subtitle TEXT,
  image_url TEXT,
  link_url TEXT,
  placement TEXT CHECK (placement IN ('homepage_hero', 'homepage_secondary', 'dashboard')) DEFAULT 'homepage_hero' NOT NULL,
  is_active BOOLEAN DEFAULT TRUE NOT NULL,
  order_index INTEGER DEFAULT 0 NOT NULL,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

CREATE TABLE public.announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  audience TEXT CHECK (audience IN ('all', 'youth_entrepreneur', 'mentor', 'complementor', 'incubation_participant')) DEFAULT 'all' NOT NULL,
  is_active BOOLEAN DEFAULT TRUE NOT NULL,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  expires_at TIMESTAMP WITH TIME ZONE
);

CREATE TABLE public.faqs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  category TEXT DEFAULT 'general' NOT NULL,
  order_index INTEGER DEFAULT 0 NOT NULL,
  is_published BOOLEAN DEFAULT TRUE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Success stories are distinct from the generic resource library: they carry
-- an optional venture link, tags, and a showcase flag (demo day / exhibition).
CREATE TABLE public.success_stories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  image_url TEXT,
  venture_id UUID REFERENCES public.ventures(id) ON DELETE SET NULL,
  tags TEXT[] DEFAULT '{}'::text[] NOT NULL,
  is_published BOOLEAN DEFAULT FALSE NOT NULL,
  is_showcase BOOLEAN DEFAULT FALSE NOT NULL,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

CREATE INDEX idx_banners_placement ON public.banners(placement);
CREATE INDEX idx_success_stories_venture_id ON public.success_stories(venture_id);

-- ============================================================================
-- ROW-LEVEL SECURITY
-- ============================================================================

ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.banners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.faqs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.success_stories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "site_settings_select_all" ON public.site_settings
  FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "site_settings_insert_admin" ON public.site_settings
  FOR INSERT WITH CHECK (public.is_admin());
CREATE POLICY "site_settings_update_admin" ON public.site_settings
  FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "site_settings_delete_admin" ON public.site_settings
  FOR DELETE USING (public.is_admin());

CREATE POLICY "banners_select_active_or_admin" ON public.banners
  FOR SELECT TO anon, authenticated USING (is_active OR public.is_admin());
CREATE POLICY "banners_insert_admin" ON public.banners
  FOR INSERT WITH CHECK (public.is_admin());
CREATE POLICY "banners_update_admin" ON public.banners
  FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "banners_delete_admin" ON public.banners
  FOR DELETE USING (public.is_admin());

CREATE POLICY "announcements_select_active_or_admin" ON public.announcements
  FOR SELECT TO authenticated USING (is_active OR public.is_admin());
CREATE POLICY "announcements_insert_admin" ON public.announcements
  FOR INSERT WITH CHECK (public.is_admin());
CREATE POLICY "announcements_update_admin" ON public.announcements
  FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "announcements_delete_admin" ON public.announcements
  FOR DELETE USING (public.is_admin());

CREATE POLICY "faqs_select_published_or_admin" ON public.faqs
  FOR SELECT TO anon, authenticated USING (is_published OR public.is_admin());
CREATE POLICY "faqs_insert_admin" ON public.faqs
  FOR INSERT WITH CHECK (public.is_admin());
CREATE POLICY "faqs_update_admin" ON public.faqs
  FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "faqs_delete_admin" ON public.faqs
  FOR DELETE USING (public.is_admin());

CREATE POLICY "success_stories_select_published_or_admin" ON public.success_stories
  FOR SELECT TO anon, authenticated USING (is_published OR public.is_admin());
CREATE POLICY "success_stories_insert_admin" ON public.success_stories
  FOR INSERT WITH CHECK (public.is_admin());
CREATE POLICY "success_stories_update_admin" ON public.success_stories
  FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "success_stories_delete_admin" ON public.success_stories
  FOR DELETE USING (public.is_admin());
