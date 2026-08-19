DROP POLICY IF EXISTS "forums_select_public_or_member_or_admin" ON public.forums;
CREATE POLICY "forums_select_public_or_member_or_admin" ON public.forums
  FOR SELECT TO anon, authenticated USING (
    NOT is_private OR (auth.role() = 'authenticated' AND (public.is_admin() OR public.is_forum_member(id)))
  );

DROP POLICY IF EXISTS "forum_posts_select_public_or_member_or_admin" ON public.forum_posts;
CREATE POLICY "forum_posts_select_public_or_member_or_admin" ON public.forum_posts
  FOR SELECT TO anon, authenticated USING (
    (auth.role() = 'authenticated' AND public.is_admin()) OR EXISTS (
      SELECT 1 FROM public.forums f
      WHERE f.id = forum_posts.forum_id AND (NOT f.is_private OR (auth.role() = 'authenticated' AND public.is_forum_member(f.id)))
    )
  );

DROP POLICY IF EXISTS "profiles_select_own_or_admin" ON public.profiles;
CREATE POLICY "profiles_select_public" ON public.profiles
  FOR SELECT TO anon, authenticated USING (true);
