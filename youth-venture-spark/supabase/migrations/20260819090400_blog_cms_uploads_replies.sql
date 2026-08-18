-- ============================================================================
-- 18. BLOG CMS, CONTENT-MANAGER WRITE ACCESS, BANNER PLACEMENTS,
--     UPLOAD-BACKING COLUMNS, FORUM REPLY THREADING
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Blog posts (real data model — Blog.tsx was 100% hardcoded before this)
-- ----------------------------------------------------------------------------

CREATE TABLE public.blog_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  excerpt TEXT,
  body TEXT NOT NULL,
  cover_image_url TEXT,
  category TEXT DEFAULT 'general' NOT NULL,
  author_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  is_published BOOLEAN DEFAULT FALSE NOT NULL,
  published_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

CREATE INDEX idx_blog_posts_slug ON public.blog_posts(slug);

ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "blog_posts_select_published_or_manager" ON public.blog_posts
  FOR SELECT TO anon, authenticated USING (is_published OR public.is_admin() OR public.has_permission('cms:manage'));
CREATE POLICY "blog_posts_insert_manager" ON public.blog_posts
  FOR INSERT WITH CHECK (public.is_admin() OR public.has_permission('cms:manage'));
CREATE POLICY "blog_posts_update_manager" ON public.blog_posts
  FOR UPDATE USING (public.is_admin() OR public.has_permission('cms:manage')) WITH CHECK (public.is_admin() OR public.has_permission('cms:manage'));
CREATE POLICY "blog_posts_delete_manager" ON public.blog_posts
  FOR DELETE USING (public.is_admin() OR public.has_permission('cms:manage'));

-- ----------------------------------------------------------------------------
-- Let content_manager (cms:manage) write the CMS tables that were admin-only
-- ----------------------------------------------------------------------------

DROP POLICY IF EXISTS "banners_insert_admin" ON public.banners;
CREATE POLICY "banners_insert_manager" ON public.banners FOR INSERT WITH CHECK (public.is_admin() OR public.has_permission('cms:manage'));
DROP POLICY IF EXISTS "banners_update_admin" ON public.banners;
CREATE POLICY "banners_update_manager" ON public.banners FOR UPDATE USING (public.is_admin() OR public.has_permission('cms:manage')) WITH CHECK (public.is_admin() OR public.has_permission('cms:manage'));
DROP POLICY IF EXISTS "banners_delete_admin" ON public.banners;
CREATE POLICY "banners_delete_manager" ON public.banners FOR DELETE USING (public.is_admin() OR public.has_permission('cms:manage'));

DROP POLICY IF EXISTS "announcements_insert_admin" ON public.announcements;
CREATE POLICY "announcements_insert_manager" ON public.announcements FOR INSERT WITH CHECK (public.is_admin() OR public.has_permission('cms:manage'));
DROP POLICY IF EXISTS "announcements_update_admin" ON public.announcements;
CREATE POLICY "announcements_update_manager" ON public.announcements FOR UPDATE USING (public.is_admin() OR public.has_permission('cms:manage')) WITH CHECK (public.is_admin() OR public.has_permission('cms:manage'));
DROP POLICY IF EXISTS "announcements_delete_admin" ON public.announcements;
CREATE POLICY "announcements_delete_manager" ON public.announcements FOR DELETE USING (public.is_admin() OR public.has_permission('cms:manage'));

DROP POLICY IF EXISTS "faqs_insert_admin" ON public.faqs;
CREATE POLICY "faqs_insert_manager" ON public.faqs FOR INSERT WITH CHECK (public.is_admin() OR public.has_permission('cms:manage'));
DROP POLICY IF EXISTS "faqs_update_admin" ON public.faqs;
CREATE POLICY "faqs_update_manager" ON public.faqs FOR UPDATE USING (public.is_admin() OR public.has_permission('cms:manage')) WITH CHECK (public.is_admin() OR public.has_permission('cms:manage'));
DROP POLICY IF EXISTS "faqs_delete_admin" ON public.faqs;
CREATE POLICY "faqs_delete_manager" ON public.faqs FOR DELETE USING (public.is_admin() OR public.has_permission('cms:manage'));

DROP POLICY IF EXISTS "site_settings_insert_admin" ON public.site_settings;
CREATE POLICY "site_settings_insert_manager" ON public.site_settings FOR INSERT WITH CHECK (public.is_admin() OR public.has_permission('cms:manage'));
DROP POLICY IF EXISTS "site_settings_update_admin" ON public.site_settings;
CREATE POLICY "site_settings_update_manager" ON public.site_settings FOR UPDATE USING (public.is_admin() OR public.has_permission('cms:manage')) WITH CHECK (public.is_admin() OR public.has_permission('cms:manage'));
DROP POLICY IF EXISTS "site_settings_delete_admin" ON public.site_settings;
CREATE POLICY "site_settings_delete_manager" ON public.site_settings FOR DELETE USING (public.is_admin() OR public.has_permission('cms:manage'));

DROP POLICY IF EXISTS "success_stories_insert_admin" ON public.success_stories;
CREATE POLICY "success_stories_insert_manager" ON public.success_stories FOR INSERT WITH CHECK (public.is_admin() OR public.has_permission('cms:manage'));
DROP POLICY IF EXISTS "success_stories_update_admin" ON public.success_stories;
CREATE POLICY "success_stories_update_manager" ON public.success_stories FOR UPDATE USING (public.is_admin() OR public.has_permission('cms:manage')) WITH CHECK (public.is_admin() OR public.has_permission('cms:manage'));
DROP POLICY IF EXISTS "success_stories_delete_admin" ON public.success_stories;
CREATE POLICY "success_stories_delete_manager" ON public.success_stories FOR DELETE USING (public.is_admin() OR public.has_permission('cms:manage'));

-- ----------------------------------------------------------------------------
-- Banner placements: add opportunities_hero + about_hero
-- ----------------------------------------------------------------------------

ALTER TABLE public.banners DROP CONSTRAINT banners_placement_check;
ALTER TABLE public.banners ADD CONSTRAINT banners_placement_check
  CHECK (placement IN ('homepage_hero', 'homepage_secondary', 'dashboard', 'opportunities_hero', 'about_hero'));

-- ----------------------------------------------------------------------------
-- Columns the new upload widgets and Education Hub need
-- ----------------------------------------------------------------------------

ALTER TABLE public.courses ADD COLUMN recommended_stage TEXT[] DEFAULT '{}'::text[] NOT NULL;
ALTER TABLE public.events ADD COLUMN cover_image_url TEXT;

-- ----------------------------------------------------------------------------
-- Forum reply threading (WhatsApp-style "replying to")
-- ----------------------------------------------------------------------------

ALTER TABLE public.forum_posts ADD COLUMN parent_post_id UUID REFERENCES public.forum_posts(id) ON DELETE SET NULL;
CREATE INDEX idx_forum_posts_parent_post_id ON public.forum_posts(parent_post_id);

CREATE OR REPLACE FUNCTION public.notify_forum_reply()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_parent_author UUID;
BEGIN
  IF NEW.parent_post_id IS NOT NULL THEN
    SELECT author_id INTO v_parent_author FROM public.forum_posts WHERE id = NEW.parent_post_id;
    IF v_parent_author IS NOT NULL AND v_parent_author <> NEW.author_id THEN
      INSERT INTO public.notifications (user_id, type, title, body, link_path)
      VALUES (v_parent_author, 'forum_reply', 'New reply to your post', 'Someone replied to your post in the network.', '/network');
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_notify_forum_reply
  AFTER INSERT ON public.forum_posts
  FOR EACH ROW EXECUTE FUNCTION public.notify_forum_reply();
