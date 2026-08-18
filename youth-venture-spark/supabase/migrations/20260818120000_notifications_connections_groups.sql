-- ============================================================================
-- 8. NOTIFICATIONS, CONNECTIONS & FORUM MEMBERSHIP
-- Closes YERH-GEN-004/005 (notifications), YERH-NET-003 (connections) and
-- YERH-NET-004 (restricted groups need an actual membership record to enforce).
-- ============================================================================

CREATE TABLE public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT,
  link_path TEXT,
  read_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

CREATE TABLE public.connections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  requester_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  addressee_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  status TEXT CHECK (status IN ('pending', 'accepted', 'declined')) DEFAULT 'pending' NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  responded_at TIMESTAMP WITH TIME ZONE,
  UNIQUE (requester_id, addressee_id),
  CHECK (requester_id <> addressee_id)
);

-- Membership roster for a forum, required to actually enforce forums.is_private
CREATE TABLE public.forum_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  forum_id UUID REFERENCES public.forums(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  role TEXT CHECK (role IN ('member', 'owner')) DEFAULT 'member' NOT NULL,
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  UNIQUE (forum_id, user_id)
);

CREATE INDEX idx_notifications_user_created ON public.notifications(user_id, created_at DESC);
CREATE INDEX idx_connections_requester ON public.connections(requester_id);
CREATE INDEX idx_connections_addressee ON public.connections(addressee_id);
CREATE INDEX idx_forum_members_forum_id ON public.forum_members(forum_id);
CREATE INDEX idx_forum_members_user_id ON public.forum_members(user_id);

-- ============================================================================
-- RBAC-style helper functions (mirrors has_role/is_admin pattern) to avoid
-- recursive RLS self-joins on forum_members.
-- ============================================================================

CREATE OR REPLACE FUNCTION public.is_forum_member(p_forum_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.forum_members WHERE forum_id = p_forum_id AND user_id = auth.uid()
  );
$$;

CREATE OR REPLACE FUNCTION public.is_forum_owner(p_forum_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.forum_members WHERE forum_id = p_forum_id AND user_id = auth.uid() AND role = 'owner'
  );
$$;

-- ============================================================================
-- ROW-LEVEL SECURITY
-- ============================================================================

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.forum_members ENABLE ROW LEVEL SECURITY;

-- notifications: a user only ever sees/updates their own inbox; issuance is via
-- SECURITY DEFINER functions (which run as table owner and bypass RLS), so the
-- only client-facing policies needed are read/mark-read/dismiss on your own rows.
CREATE POLICY "notifications_select_own" ON public.notifications
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "notifications_update_own" ON public.notifications
  FOR UPDATE USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

CREATE POLICY "notifications_insert_admin" ON public.notifications
  FOR INSERT WITH CHECK (public.is_admin());

CREATE POLICY "notifications_delete_own_or_admin" ON public.notifications
  FOR DELETE USING (user_id = auth.uid() OR public.is_admin());

-- connections: either participant can see/manage a request
CREATE POLICY "connections_select_participant_or_admin" ON public.connections
  FOR SELECT USING (requester_id = auth.uid() OR addressee_id = auth.uid() OR public.is_admin());

CREATE POLICY "connections_insert_own" ON public.connections
  FOR INSERT WITH CHECK (requester_id = auth.uid());

CREATE POLICY "connections_update_participant_or_admin" ON public.connections
  FOR UPDATE USING (requester_id = auth.uid() OR addressee_id = auth.uid() OR public.is_admin())
  WITH CHECK (requester_id = auth.uid() OR addressee_id = auth.uid() OR public.is_admin());

CREATE POLICY "connections_delete_participant_or_admin" ON public.connections
  FOR DELETE USING (requester_id = auth.uid() OR addressee_id = auth.uid() OR public.is_admin());

-- forum_members: visible to yourself, fellow members of that forum, and admins
CREATE POLICY "forum_members_select_self_or_member_or_admin" ON public.forum_members
  FOR SELECT USING (user_id = auth.uid() OR public.is_admin() OR public.is_forum_member(forum_id));

CREATE POLICY "forum_members_insert_self_or_owner_or_admin" ON public.forum_members
  FOR INSERT WITH CHECK (user_id = auth.uid() OR public.is_admin() OR public.is_forum_owner(forum_id));

CREATE POLICY "forum_members_delete_self_or_owner_or_admin" ON public.forum_members
  FOR DELETE USING (user_id = auth.uid() OR public.is_admin() OR public.is_forum_owner(forum_id));

-- ============================================================================
-- Tighten forums / forum_posts to actually respect is_private + membership
-- ============================================================================

DROP POLICY IF EXISTS "forums_select_authenticated" ON public.forums;
CREATE POLICY "forums_select_public_or_member_or_admin" ON public.forums
  FOR SELECT TO authenticated USING (
    NOT is_private OR public.is_admin() OR public.is_forum_member(id)
  );

DROP POLICY IF EXISTS "forum_posts_select_authenticated" ON public.forum_posts;
CREATE POLICY "forum_posts_select_public_or_member_or_admin" ON public.forum_posts
  FOR SELECT TO authenticated USING (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.forums f
      WHERE f.id = forum_posts.forum_id AND (NOT f.is_private OR public.is_forum_member(f.id))
    )
  );

DROP POLICY IF EXISTS "forum_posts_insert_own" ON public.forum_posts;
CREATE POLICY "forum_posts_insert_member_or_admin" ON public.forum_posts
  FOR INSERT WITH CHECK (
    author_id = auth.uid() AND (
      public.is_admin() OR EXISTS (
        SELECT 1 FROM public.forums f
        WHERE f.id = forum_posts.forum_id AND (NOT f.is_private OR public.is_forum_member(f.id))
      )
    )
  );
