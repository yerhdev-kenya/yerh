-- ============================================================================
-- 11. GUEST VISIBILITY FIX + APPROVED-ONLY VISIBILITY + SUSPENSION ENFORCEMENT
--
-- The SRS explicitly defines a "Guest / Public Visitor" role that can view
-- featured ventures, public resources, events and selected marketplace
-- listings without logging in (SRS section 6, section 24 sitemap). The
-- original migrations restricted SELECT on these tables to `authenticated`
-- only, which silently contradicts that. This migration opens read access to
-- `anon` for rows that have actually cleared moderation/publication, while
-- keeping pending/draft rows visible only to their owner and admins.
--
-- It also tightens mentor/complementor profile visibility, which previously
-- broadcast pending and rejected profiles to every authenticated user instead
-- of only after admin approval (YERH-GEN-002).
--
-- Finally, it wires the new profiles.is_active flag into the write policies
-- that let a user create new public-facing content, so a suspended account
-- can no longer publish while an admin review is pending.
-- ============================================================================

CREATE OR REPLACE FUNCTION public.is_active_user()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT COALESCE((SELECT is_active FROM public.profiles WHERE id = auth.uid()), true);
$$;

-- ---------------------------------------------------------------------------
-- Ventures / marketplace listings: approved rows are public
-- ---------------------------------------------------------------------------

DROP POLICY IF EXISTS "ventures_select_authenticated" ON public.ventures;
CREATE POLICY "ventures_select_approved_or_own_or_admin" ON public.ventures
  FOR SELECT TO anon, authenticated USING (
    approval_status = 'approved' OR owner_id = auth.uid() OR public.is_admin()
  );

DROP POLICY IF EXISTS "ventures_insert_own" ON public.ventures;
CREATE POLICY "ventures_insert_own_active" ON public.ventures
  FOR INSERT WITH CHECK ((owner_id = auth.uid() AND public.is_active_user()) OR public.is_admin());

DROP POLICY IF EXISTS "marketplace_listings_select_authenticated" ON public.marketplace_listings;
CREATE POLICY "marketplace_listings_select_approved_or_owner_or_admin" ON public.marketplace_listings
  FOR SELECT TO anon, authenticated USING (
    approval_status = 'approved'
    OR public.is_admin()
    OR EXISTS (SELECT 1 FROM public.ventures v WHERE v.id = marketplace_listings.venture_id AND v.owner_id = auth.uid())
  );

DROP POLICY IF EXISTS "marketplace_listings_insert_via_venture_owner" ON public.marketplace_listings;
CREATE POLICY "marketplace_listings_insert_via_venture_owner_active" ON public.marketplace_listings
  FOR INSERT WITH CHECK (
    public.is_admin() OR (
      public.is_active_user() AND EXISTS (
        SELECT 1 FROM public.ventures v WHERE v.id = marketplace_listings.venture_id AND v.owner_id = auth.uid()
      )
    )
  );

-- ---------------------------------------------------------------------------
-- Events: published events are public
-- ---------------------------------------------------------------------------

DROP POLICY IF EXISTS "events_select_authenticated" ON public.events;
CREATE POLICY "events_select_published_or_own_or_admin" ON public.events
  FOR SELECT TO anon, authenticated USING (
    is_published OR created_by = auth.uid() OR public.is_admin()
  );

DROP POLICY IF EXISTS "event_registrations_insert_own" ON public.event_registrations;
CREATE POLICY "event_registrations_insert_own_active" ON public.event_registrations
  FOR INSERT WITH CHECK ((user_id = auth.uid() AND public.is_active_user()) OR public.is_admin());

-- ---------------------------------------------------------------------------
-- Courses: published courses are browsable by guests (catalog-level only —
-- lesson/quiz content stays behind the existing `authenticated` policies so a
-- guest can decide to register but can't read full course content for free).
-- ---------------------------------------------------------------------------

DROP POLICY IF EXISTS "courses_select_authenticated" ON public.courses;
CREATE POLICY "courses_select_published_or_own_or_admin" ON public.courses
  FOR SELECT TO anon, authenticated USING (
    is_published OR created_by = auth.uid() OR public.is_admin()
  );

DROP POLICY IF EXISTS "course_enrollments_insert_own" ON public.course_enrollments;
CREATE POLICY "course_enrollments_insert_own_active" ON public.course_enrollments
  FOR INSERT WITH CHECK ((user_id = auth.uid() AND public.is_active_user()) OR public.is_admin());

-- ---------------------------------------------------------------------------
-- Opportunities: approved opportunities are public (SRS sitemap lists
-- "Opportunities" under public pages)
-- ---------------------------------------------------------------------------

DROP POLICY IF EXISTS "opportunities_select_authenticated" ON public.opportunities;
CREATE POLICY "opportunities_select_approved_or_own_or_admin" ON public.opportunities
  FOR SELECT TO anon, authenticated USING (
    approval_status = 'approved'
    OR public.is_admin()
    OR EXISTS (SELECT 1 FROM public.complementor_profiles cp WHERE cp.id = opportunities.complementor_id AND cp.user_id = auth.uid())
  );

DROP POLICY IF EXISTS "opportunity_applications_insert_own" ON public.opportunity_applications;
CREATE POLICY "opportunity_applications_insert_own_active" ON public.opportunity_applications
  FOR INSERT WITH CHECK ((applicant_id = auth.uid() AND public.is_active_user()) OR public.is_admin());

-- ---------------------------------------------------------------------------
-- Resources: published items are public
-- ---------------------------------------------------------------------------

DROP POLICY IF EXISTS "resources_select_authenticated" ON public.resources;
CREATE POLICY "resources_select_published_or_owner_or_admin" ON public.resources
  FOR SELECT TO anon, authenticated USING (
    is_published OR uploaded_by = auth.uid() OR public.is_admin()
  );

-- ---------------------------------------------------------------------------
-- Mentor / complementor profiles: only approved profiles are broadcast to the
-- wider authenticated user base; the owner can always see their own pending
-- or rejected profile, and admins see everything for the review queue.
-- ---------------------------------------------------------------------------

DROP POLICY IF EXISTS "mentor_profiles_select_authenticated" ON public.mentor_profiles;
CREATE POLICY "mentor_profiles_select_approved_or_own_or_admin" ON public.mentor_profiles
  FOR SELECT TO authenticated USING (
    approval_status = 'approved' OR user_id = auth.uid() OR public.is_admin()
  );

DROP POLICY IF EXISTS "mentor_profiles_insert_own" ON public.mentor_profiles;
CREATE POLICY "mentor_profiles_insert_own_active" ON public.mentor_profiles
  FOR INSERT WITH CHECK ((user_id = auth.uid() AND public.is_active_user()) OR public.is_admin());

DROP POLICY IF EXISTS "complementor_profiles_select_authenticated" ON public.complementor_profiles;
CREATE POLICY "complementor_profiles_select_approved_or_own_or_admin" ON public.complementor_profiles
  FOR SELECT TO authenticated USING (
    approval_status = 'approved' OR user_id = auth.uid() OR public.is_admin()
  );

DROP POLICY IF EXISTS "complementor_profiles_insert_own" ON public.complementor_profiles;
CREATE POLICY "complementor_profiles_insert_own_active" ON public.complementor_profiles
  FOR INSERT WITH CHECK ((user_id = auth.uid() AND public.is_active_user()) OR public.is_admin());

-- ---------------------------------------------------------------------------
-- Mentorship matches / forum posts: block a suspended account from starting
-- new mentorship requests or new posts (editing/withdrawing existing content
-- they already own is left alone — suspension gates new activity, not cleanup).
-- ---------------------------------------------------------------------------

DROP POLICY IF EXISTS "mentorship_matches_insert_participant" ON public.mentorship_matches;
CREATE POLICY "mentorship_matches_insert_participant_active" ON public.mentorship_matches
  FOR INSERT WITH CHECK (
    (mentee_id = auth.uid() AND public.is_active_user())
    OR (mentor_id = auth.uid() AND public.is_active_user())
    OR public.is_admin()
  );

DROP POLICY IF EXISTS "forum_posts_insert_member_or_admin" ON public.forum_posts;
CREATE POLICY "forum_posts_insert_member_or_admin_active" ON public.forum_posts
  FOR INSERT WITH CHECK (
    author_id = auth.uid() AND public.is_active_user() AND (
      public.is_admin() OR EXISTS (
        SELECT 1 FROM public.forums f
        WHERE f.id = forum_posts.forum_id AND (NOT f.is_private OR public.is_forum_member(f.id))
      )
    )
  );
