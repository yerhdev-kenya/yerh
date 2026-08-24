-- ============================================================================
-- Community & partners package — NET-002, COM-005.
--
-- NET-002 (Should): "reactions and @mentions on posts." The composer/feed
-- copy already promised "like content" (Network.tsx's read-only banner) but
-- PostCard's like button was pure client state — useState(0), reset on every
-- reload, never shared between viewers. This adds a real reactions table
-- (one like per user per post, toggleable) and an explicit mentions table
-- (recorded by the post author at publish time from an @-picker, not parsed
-- from free text, since name-matching plain text is ambiguous with repeat
-- names) with a notification fan-out to whoever was mentioned.
--
-- COM-005 (Should): "sensitive detail withheld until the founder agrees."
-- opportunity_applications already joins the full applicant profile straight
-- into the complementor's view with no gating at all. This adds a
-- contact_shared_at flag the applicant controls, and two RPCs: one for the
-- applicant to flip it, one for the opportunity's owning complementor (or
-- admin) to read the phone number — and only once shared. Deliberately an
-- RPC rather than widening the SELECT policy, because opportunity_applications
-- has no per-column RLS: the phone would otherwise ship with every
-- `applicant:profiles(*)` embed regardless of the flag.
--
-- (COM-007 "featured opportunities" needs no migration — opportunities.
-- is_featured already exists live since 20260818120200_schema_enrichment.sql
-- and OpportunitiesDirectory.tsx already reads it; nothing anywhere lets
-- anyone set it. That's a query/admin-UI change only.)
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Reactions — one "like" per user per post.
-- ----------------------------------------------------------------------------
CREATE TABLE public.forum_post_reactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID REFERENCES public.forum_posts(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  UNIQUE (post_id, user_id)
);

CREATE INDEX idx_forum_post_reactions_post_id ON public.forum_post_reactions(post_id);

ALTER TABLE public.forum_post_reactions ENABLE ROW LEVEL SECURITY;

-- Mirrors forum_posts_select_public_or_member_or_admin
-- (20260818175000_fix_public_forums_anon.sql) — a reaction is exactly as
-- visible as the post it's attached to: readable in a public forum, but
-- gated to members for a private one. Getting this wrong (e.g. a bare
-- `USING (true)`) would leak which users reacted to a private-forum post
-- to non-members even though the post content itself stays hidden from them.
CREATE POLICY "forum_post_reactions_select_public_or_member_or_admin" ON public.forum_post_reactions
  FOR SELECT TO authenticated USING (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.forum_posts fp
      JOIN public.forums f ON f.id = fp.forum_id
      WHERE fp.id = forum_post_reactions.post_id
        AND (NOT f.is_private OR public.is_forum_member(f.id))
    )
  );

CREATE POLICY "forum_post_reactions_insert_own" ON public.forum_post_reactions
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "forum_post_reactions_delete_own_or_admin" ON public.forum_post_reactions
  FOR DELETE USING (user_id = auth.uid() OR public.is_admin());

-- ----------------------------------------------------------------------------
-- Mentions — recorded explicitly by the composer's @-picker, not parsed from
-- text, so a mention always resolves to a real user id even when two members
-- share a name.
-- ----------------------------------------------------------------------------
CREATE TABLE public.forum_post_mentions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID REFERENCES public.forum_posts(id) ON DELETE CASCADE NOT NULL,
  mentioned_user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  UNIQUE (post_id, mentioned_user_id)
);

CREATE INDEX idx_forum_post_mentions_post_id ON public.forum_post_mentions(post_id);
CREATE INDEX idx_forum_post_mentions_user_id ON public.forum_post_mentions(mentioned_user_id);

ALTER TABLE public.forum_post_mentions ENABLE ROW LEVEL SECURITY;

-- Same reasoning as forum_post_reactions above — gated to the post's own
-- visibility, not a blanket `USING (true)`.
CREATE POLICY "forum_post_mentions_select_public_or_member_or_admin" ON public.forum_post_mentions
  FOR SELECT TO authenticated USING (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.forum_posts fp
      JOIN public.forums f ON f.id = fp.forum_id
      WHERE fp.id = forum_post_mentions.post_id
        AND (NOT f.is_private OR public.is_forum_member(f.id))
    )
  );

CREATE POLICY "forum_post_mentions_insert_via_post_author" ON public.forum_post_mentions
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.forum_posts fp
      WHERE fp.id = post_id AND fp.author_id = auth.uid()
    )
  );

CREATE POLICY "forum_post_mentions_delete_admin" ON public.forum_post_mentions
  FOR DELETE USING (public.is_admin());

CREATE OR REPLACE FUNCTION public.notify_forum_mention()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_post public.forum_posts;
BEGIN
  SELECT * INTO v_post FROM public.forum_posts WHERE id = NEW.post_id;

  IF v_post.author_id = NEW.mentioned_user_id THEN
    RETURN NEW;
  END IF;

  INSERT INTO public.notifications (user_id, type, title, body, link_path)
  VALUES (
    NEW.mentioned_user_id, 'forum_mention', 'You were mentioned in a post',
    left(v_post.content, 140), '/network'
  );
  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.notify_forum_mention() FROM PUBLIC;

DROP TRIGGER IF EXISTS trg_notify_forum_mention ON public.forum_post_mentions;
CREATE TRIGGER trg_notify_forum_mention
  AFTER INSERT ON public.forum_post_mentions
  FOR EACH ROW EXECUTE FUNCTION public.notify_forum_mention();

-- ----------------------------------------------------------------------------
-- Staged contact disclosure on expressions of interest.
-- ----------------------------------------------------------------------------
ALTER TABLE public.opportunity_applications
  ADD COLUMN contact_shared_at TIMESTAMP WITH TIME ZONE;

CREATE OR REPLACE FUNCTION public.share_application_contact(p_application_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_app public.opportunity_applications;
  v_opportunity public.opportunities;
  v_complementor public.complementor_profiles;
BEGIN
  SELECT * INTO v_app FROM public.opportunity_applications WHERE id = p_application_id;
  IF v_app IS NULL THEN
    RAISE EXCEPTION 'Application not found';
  END IF;
  IF v_app.applicant_id <> auth.uid() THEN
    RAISE EXCEPTION 'Only the applicant can share their own contact details';
  END IF;

  UPDATE public.opportunity_applications
  SET contact_shared_at = now()
  WHERE id = p_application_id AND contact_shared_at IS NULL;

  SELECT * INTO v_opportunity FROM public.opportunities WHERE id = v_app.opportunity_id;
  SELECT * INTO v_complementor
    FROM public.complementor_profiles WHERE id = v_opportunity.complementor_id;

  INSERT INTO public.notifications (user_id, type, title, body, link_path)
  VALUES (
    v_complementor.user_id, 'contact_shared', 'Applicant shared contact details',
    format('The applicant for "%s" shared their contact details.', v_opportunity.title),
    '/complementor'
  );
END;
$$;

REVOKE EXECUTE ON FUNCTION public.share_application_contact(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.share_application_contact(UUID) TO authenticated;

CREATE OR REPLACE FUNCTION public.get_applicant_contact(p_application_id UUID)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_app public.opportunity_applications;
  v_is_owner BOOLEAN;
  v_phone TEXT;
BEGIN
  SELECT * INTO v_app FROM public.opportunity_applications WHERE id = p_application_id;
  IF v_app IS NULL THEN
    RAISE EXCEPTION 'Application not found';
  END IF;

  SELECT EXISTS (
    SELECT 1 FROM public.opportunities o
    JOIN public.complementor_profiles cp ON cp.id = o.complementor_id
    WHERE o.id = v_app.opportunity_id AND cp.user_id = auth.uid()
  ) INTO v_is_owner;

  IF NOT (v_is_owner OR public.is_admin()) THEN
    RAISE EXCEPTION 'Not authorized to view this applicant''s contact details';
  END IF;

  IF v_app.contact_shared_at IS NULL THEN
    RAISE EXCEPTION 'The applicant has not shared their contact details yet';
  END IF;

  SELECT phone INTO v_phone FROM public.profiles WHERE id = v_app.applicant_id;
  RETURN v_phone;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.get_applicant_contact(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_applicant_contact(UUID) TO authenticated;
