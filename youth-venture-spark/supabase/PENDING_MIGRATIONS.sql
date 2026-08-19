-- ============================================================
-- Pending YERH migrations for project bxkeegvzuzbkykluaxzp
-- Paste this whole file into the Supabase SQL Editor and Run.
-- Safe to run once; the final block records them so a future
-- 'supabase db push' will not try to re-apply them.
--
-- 20260818175000 was never applied to this project: anon still
-- cannot read profiles/forums/forum_posts, which is why the
-- community feed is blank for logged-out visitors.
-- ============================================================

BEGIN;

-- >>> 20260818175000_fix_public_forums_anon.sql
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

-- >>> 20260819092000_complementor_subtype.sql
-- ============================================================================
-- 22. COMPLEMENTOR SUBTYPE — make Investor vs Partner survive approval
--
-- The role consolidation (20260819090000) folded Investor and Partner into the
-- single `complementor` role, and role_applications (20260819090200) captures
-- which of the two someone applied as in `applicant_subtype`. But
-- admin_decide_role_application never carried that anywhere: it granted the
-- role and dropped the subtype on the floor, so nothing downstream could tell
-- an Investor from a Partner.
--
-- The consolidation header claimed complementor_profiles.org_type was the
-- discriminator. It cannot be: org_type is free TEXT fed by three separate
-- vocabularies (the investor apply form, the partner apply form, and the
-- dashboard list), only the last of which actually writes the column, and all
-- three offer "Other". "Corporate Partner" / "Corporate partner" / "Corporate
-- venture arm" sit across the investor/partner line from each other, and
-- "NGO / Foundation" is legitimately either.
--
-- So: give the distinction its own column, carry the application answers into
-- a real profile on approval, and drop the second redundant approval.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. The discriminator.
--
-- org_type stays exactly as it is - the descriptive sub-category ("Venture
-- fund", "Incubator / Accelerator"). It is rendered to founders as prose in
-- the opportunities directory, so it stays human-readable and deliberately
-- non-load-bearing.
-- ----------------------------------------------------------------------------
ALTER TABLE public.complementor_profiles
  ADD COLUMN complementor_type TEXT CHECK (complementor_type IN ('investor', 'partner'));

COMMENT ON COLUMN public.complementor_profiles.complementor_type IS
  'Investor or Partner - the entity this user applied as (role_applications.applicant_subtype). The real discriminator; org_type is descriptive only. NULL only for pre-existing profiles that could not be classified.';

-- ----------------------------------------------------------------------------
-- 2. Backfill.
-- ----------------------------------------------------------------------------

-- 2a. Authoritative: the most recent complementor application by that user.
UPDATE public.complementor_profiles cp
SET complementor_type = ra.applicant_subtype
FROM (
  SELECT DISTINCT ON (user_id) user_id, applicant_subtype
  FROM public.role_applications
  WHERE applied_role = 'complementor' AND applicant_subtype IS NOT NULL
  ORDER BY user_id, created_at DESC
) ra
WHERE cp.user_id = ra.user_id
  AND cp.complementor_type IS NULL;

-- 2b. Heuristic, for profiles created straight from the dashboard that never
--     had an application behind them. Only unambiguous values are mapped;
--     "Other" is left NULL for an admin to settle rather than guessed at.
UPDATE public.complementor_profiles
SET complementor_type = CASE
  WHEN org_type ILIKE 'investor%'
    OR org_type ILIKE 'angel%'
    OR org_type ILIKE '%fund'
    OR org_type ILIKE '%venture arm'
    OR org_type ILIKE 'development finance%'   THEN 'investor'
  WHEN org_type ILIKE '%accelerator%'
    OR org_type ILIKE '%incubator%'
    OR org_type ILIKE 'corporate partner%'
    OR org_type ILIKE 'government%'
    OR org_type ILIKE 'ngo%'
    OR org_type ILIKE 'university%'
    OR org_type ILIKE 'professional services%' THEN 'partner'
  ELSE NULL
END
WHERE complementor_type IS NULL;

-- 2c. Complementors approved before this migration have a role but no profile,
--     so they are still shown "Become a Complementor" and asked to retype what
--     they already submitted. Seed them from the application they were
--     approved on.
INSERT INTO public.complementor_profiles (
  user_id, organization_name, org_type, sector_focus, contact_person,
  website_url, eligibility_criteria, complementor_type, approval_status
)
SELECT DISTINCT ON (ra.user_id)
  ra.user_id,
  COALESCE(NULLIF(btrim(ra.answers->>'organization_name'), ''), 'Unnamed organisation'),
  COALESCE(NULLIF(btrim(ra.answers->>'org_type'), ''), 'Other'),
  COALESCE(
    (SELECT array_agg(x) FILTER (WHERE x <> '')
     FROM (SELECT btrim(val) AS x
           FROM unnest(string_to_array(COALESCE(ra.answers->>'sector_focus', ''), ',')) AS t(val)) q),
    ARRAY[]::TEXT[]
  ),
  COALESCE(NULLIF(btrim(ra.answers->>'contact_person'), ''), 'Not provided'),
  NULLIF(btrim(ra.answers->>'website'), ''),
  NULLIF(btrim(COALESCE(ra.answers->>'eligibility', ra.answers->>'eligibility_criteria')), ''),
  ra.applicant_subtype,
  CASE
    WHEN NULLIF(btrim(COALESCE(ra.answers->>'organization_name', '')), '') IS NULL
      THEN 'pending'
    ELSE 'approved'
  END
FROM public.role_applications ra
WHERE ra.applied_role = 'complementor'
  AND ra.status = 'approved'
ORDER BY ra.user_id, ra.reviewed_at DESC NULLS LAST, ra.created_at DESC
ON CONFLICT (user_id) DO NOTHING;

-- ----------------------------------------------------------------------------
-- 3. Approving a complementor application now produces a real, already-vetted
--    profile instead of just a role.
--
-- Previously the applicant was granted `complementor`, landed on a dashboard
-- titled "Become a Complementor", and had to retype organisation name, type,
-- sectors and contact - from a different dropdown than the one they had
-- originally chosen from - after which an admin had to approve the same
-- organisation a second time in the complementor_profiles queue. That second
-- review saw nothing the first had not already vetted.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.admin_decide_role_application(p_application_id UUID, p_decision TEXT)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_app public.role_applications;
  v_role_id BIGINT;
  v_answers JSONB;
  v_sectors TEXT[];
  v_label TEXT;
BEGIN
  IF NOT (public.is_admin() OR public.has_permission('sys:access_admin_portal')) THEN
    RAISE EXCEPTION 'not authorized';
  END IF;
  IF p_decision NOT IN ('approved', 'rejected') THEN
    RAISE EXCEPTION 'invalid decision %', p_decision;
  END IF;

  SELECT * INTO v_app FROM public.role_applications WHERE id = p_application_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'application not found';
  END IF;

  UPDATE public.role_applications
  SET status = p_decision, reviewed_by = auth.uid(), reviewed_at = TIMEZONE('utc', NOW())
  WHERE id = p_application_id;

  IF p_decision = 'approved' THEN
    SELECT id INTO v_role_id FROM public.roles WHERE name = v_app.applied_role;
    IF v_role_id IS NOT NULL THEN
      DELETE FROM public.user_roles WHERE user_id = v_app.user_id;
      INSERT INTO public.user_roles (user_id, role_id) VALUES (v_app.user_id, v_role_id);
    END IF;

    IF v_app.applied_role = 'complementor' THEN
      v_answers := COALESCE(v_app.answers, '{}'::jsonb);

      -- "Agriculture, Technology" becomes {Agriculture,Technology}
      SELECT COALESCE(array_agg(x) FILTER (WHERE x <> ''), ARRAY[]::TEXT[])
        INTO v_sectors
        FROM (SELECT btrim(val) AS x
              FROM unnest(string_to_array(COALESCE(v_answers->>'sector_focus', ''), ',')) AS t(val)) q;

      INSERT INTO public.complementor_profiles (
        user_id, organization_name, org_type, sector_focus, contact_person,
        website_url, eligibility_criteria, complementor_type, approval_status
      )
      VALUES (
        v_app.user_id,
        COALESCE(NULLIF(btrim(v_answers->>'organization_name'), ''), 'Unnamed organisation'),
        COALESCE(NULLIF(btrim(v_answers->>'org_type'), ''), 'Other'),
        v_sectors,
        COALESCE(NULLIF(btrim(v_answers->>'contact_person'), ''), 'Not provided'),
        NULLIF(btrim(v_answers->>'website'), ''),
        NULLIF(btrim(COALESCE(v_answers->>'eligibility', v_answers->>'eligibility_criteria')), ''),
        v_app.applicant_subtype,
        -- Every one of these fields is required on both apply forms, so this
        -- is defensive only: never publish an "Unnamed organisation" to the
        -- founder-facing directory just because an application arrived empty.
        CASE
          WHEN NULLIF(btrim(COALESCE(v_answers->>'organization_name', '')), '') IS NULL
            THEN 'pending'
          ELSE 'approved'
        END
      )
      -- They may already have curated a profile (legacy path, or a second
      -- application). Settle only what this decision establishes and leave
      -- their own edits alone.
      ON CONFLICT (user_id) DO UPDATE SET
        complementor_type = COALESCE(complementor_profiles.complementor_type, EXCLUDED.complementor_type),
        approval_status   = 'approved';
    END IF;
  END IF;

  PERFORM public.log_audit('role_application_decision', 'role_application', p_application_id,
    jsonb_build_object('decision', p_decision, 'applied_role', v_app.applied_role,
                       'applicant_subtype', v_app.applicant_subtype));

  -- Say "investor"/"partner" back to them, not the internal "complementor"
  -- they never saw named.
  v_label := CASE
    WHEN v_app.applied_role = 'complementor' THEN COALESCE(v_app.applicant_subtype, 'complementor')
    ELSE replace(v_app.applied_role, '_', ' ')
  END;

  INSERT INTO public.notifications (user_id, type, title, body, link_path)
  VALUES (
    v_app.user_id,
    'role_application',
    CASE WHEN p_decision = 'approved' THEN 'Your application was approved' ELSE 'Update on your application' END,
    CASE WHEN p_decision = 'approved'
      THEN format('Welcome aboard - your %s application was approved. Your dashboard is ready.', v_label)
      ELSE format('Your %s application was not approved this time.', v_label)
    END,
    CASE
      WHEN p_decision <> 'approved' THEN '/apply'
      WHEN v_app.applied_role = 'mentor' THEN '/mentor'
      WHEN v_app.applied_role = 'complementor' THEN '/complementor'
      ELSE '/dashboard'
    END
  );
END;
$$;

REVOKE EXECUTE ON FUNCTION public.admin_decide_role_application(UUID, TEXT) FROM anon;

-- ----------------------------------------------------------------------------
-- 4. Let Investor and Partner be pending at the same time.
--
-- The old partial unique index was on (user_id, applied_role) only. Because
-- both entities map to applied_role = 'complementor', a pending Investor
-- application blocked a Partner one - but ApplyOverview matches on role AND
-- subtype, so the Partner card still advertised itself as available. The
-- applicant filled in the whole form and got "You already have an application
-- pending review for this role" for a role they had never seen named.
-- The frontend treats them as separate entities; the index now agrees.
-- ----------------------------------------------------------------------------
DROP INDEX IF EXISTS public.idx_role_applications_one_pending_per_role;
CREATE UNIQUE INDEX idx_role_applications_one_pending_per_role
  ON public.role_applications(user_id, applied_role, (COALESCE(applicant_subtype, '')))
  WHERE status = 'pending';

-- ----------------------------------------------------------------------------
-- 5. Close the bypass around the application gate.
--
-- complementor_profiles_insert_own_active checked only whether the row was
-- yours and your account was active - so any authenticated user, including a
-- guest_public who never applied, could POST a complementor profile straight
-- to the API and show up in the directory once approved. Gating that is the
-- entire point of role_applications. admin_decide_role_application is
-- SECURITY DEFINER and grants the role before inserting, so it is unaffected.
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "complementor_profiles_insert_own_active" ON public.complementor_profiles;
CREATE POLICY "complementor_profiles_insert_own_active" ON public.complementor_profiles
  FOR INSERT WITH CHECK (
    public.is_admin()
    OR (user_id = auth.uid() AND public.is_active_user() AND public.has_role('complementor'))
  );

-- >>> 20260819093000_site_content_cms.sql
-- ============================================================================
-- 23. SITE CONTENT CMS: TESTIMONIALS + CONTACT / SOCIAL CHANNELS
--
-- Testimonials were a hardcoded TESTIMONIALS array in TestimonialSection.tsx,
-- and the contact details (email, WhatsApp, phone) plus social URLs were
-- copy-pasted literals across Navbar, Footer and ContactInfoPanel - four
-- places to edit, none of them reachable by a content_manager.
--
-- Testimonials get a real table. Contact/social details go into the existing
-- site_settings key/value store, which content_manager can already write
-- (see 20260819090400: site_settings_*_manager policies).
-- ============================================================================

CREATE TABLE public.testimonials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_name TEXT NOT NULL,
  author_role TEXT NOT NULL,
  quote TEXT NOT NULL,
  image_url TEXT,
  is_published BOOLEAN DEFAULT TRUE NOT NULL,
  order_index INTEGER DEFAULT 0 NOT NULL,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

CREATE INDEX idx_testimonials_published ON public.testimonials(is_published, order_index);

ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;

-- Anonymous visitors read the published ones - this renders on the landing page.
CREATE POLICY "testimonials_select_published_or_manager" ON public.testimonials
  FOR SELECT TO anon, authenticated
  USING (is_published OR public.is_admin() OR public.has_permission('cms:manage'));

CREATE POLICY "testimonials_insert_manager" ON public.testimonials
  FOR INSERT WITH CHECK (public.is_admin() OR public.has_permission('cms:manage'));

CREATE POLICY "testimonials_update_manager" ON public.testimonials
  FOR UPDATE USING (public.is_admin() OR public.has_permission('cms:manage'))
  WITH CHECK (public.is_admin() OR public.has_permission('cms:manage'));

CREATE POLICY "testimonials_delete_manager" ON public.testimonials
  FOR DELETE USING (public.is_admin() OR public.has_permission('cms:manage'));

-- Seed the three testimonials that were hardcoded, so the landing page looks
-- identical the moment this ships and the manager has something to edit.
INSERT INTO public.testimonials (author_name, author_role, quote, image_url, order_index) VALUES
  ('Stephen Macharia', 'Co-Founder, TechForge',
   'The differentiator for YERH relative to other accelerators has always been the tight-knit community and relentless mentorship. The insights we gained directly shaped our product.',
   'https://images.unsplash.com/photo-1506277886164-e25aa3f4ef7f?w=150&h=150&fit=crop&q=80', 0),
  ('Andrew Macharia', 'CEO, AgriTech Innovators',
   'Being a part of YERH gave us the exact resources and network we needed to scale our operations across Kenya. The support system here is truly unmatched for early-stage founders.',
   'https://images.unsplash.com/photo-1522529599102-193c0d76b5b6?w=150&h=150&fit=crop&q=80', 1),
  ('Feiswal Dindi', 'Founder, CodeHive',
   'From idea to execution, the YERH team was there. The connections I made during the bootcamp directly led to our first major round of funding. I could not recommend it enough.',
   'https://images.unsplash.com/photo-1507038732509-8b4e9eaaa5b3?w=150&h=150&fit=crop&q=80', 2)
ON CONFLICT DO NOTHING;

-- ----------------------------------------------------------------------------
-- Contact + social channels, seeded from the literals currently in the code.
-- One key each so a manager can edit them independently. The frontend merges
-- these over built-in defaults, so a missing or partial row degrades to what
-- the site shows today rather than to blanks.
-- ----------------------------------------------------------------------------
INSERT INTO public.site_settings (key, value) VALUES
  ('contact_channels', jsonb_build_object(
    'email', 'yerhdev@gmail.com',
    'phone', '+254768980297',
    'whatsapp', '254768980297',
    'sms', '+254768980297',
    'address', 'Nairobi, Kenya'
  )),
  ('social_links', jsonb_build_object(
    'linkedin', 'https://linkedin.com',
    'instagram', 'https://instagram.com',
    'facebook', 'https://facebook.com',
    'twitter', ''
  ))
ON CONFLICT (key) DO NOTHING;

-- >>> 20260819094000_course_stages.sql
-- ============================================================================
-- 24. COURSE STAGE TAGGING
--
-- The Education Hub filters courses by `courses.recommended_stage`, and the
-- admin course editor has always been able to set it - but no course ever had
-- it set. Every row was `{}`, and the frontend treated an empty array as
-- "relevant to every stage", so picking Idea, MVP or Scaling all returned the
-- identical full list and the filter looked broken.
--
-- The frontend rule is now "a stage filter shows only courses tagged for that
-- stage", and the admin editor requires at least one stage before a course can
-- be published. This migration backfills the seeded catalogue so the filter has
-- something real to work with the moment it ships.
--
-- Stages mirror ventures.stage: idea | validation | mvp | early_growth | scaling
-- ============================================================================

UPDATE public.courses SET recommended_stage = ARRAY['idea', 'validation']
WHERE title = 'Entrepreneurship Basics' AND cardinality(recommended_stage) = 0;

UPDATE public.courses SET recommended_stage = ARRAY['idea', 'validation']
WHERE title = 'Business Model Canvas' AND cardinality(recommended_stage) = 0;

UPDATE public.courses SET recommended_stage = ARRAY['mvp', 'early_growth']
WHERE title = 'Digital Marketing' AND cardinality(recommended_stage) = 0;

UPDATE public.courses SET recommended_stage = ARRAY['validation', 'mvp', 'early_growth']
WHERE title = 'Financial Literacy' AND cardinality(recommended_stage) = 0;

UPDATE public.courses SET recommended_stage = ARRAY['mvp', 'early_growth', 'scaling']
WHERE title = 'Pitching and Investor Readiness' AND cardinality(recommended_stage) = 0;

UPDATE public.courses SET recommended_stage = ARRAY['validation', 'mvp']
WHERE title = 'IP Awareness' AND cardinality(recommended_stage) = 0;

-- Relevant throughout, so tagged for every stage rather than left empty.
UPDATE public.courses SET recommended_stage = ARRAY['idea', 'validation', 'mvp', 'early_growth', 'scaling']
WHERE title = 'Responsible and Inclusive Entrepreneurship' AND cardinality(recommended_stage) = 0;

-- Anything still untagged (including courses added since) defaults to the two
-- earliest stages rather than staying invisible to every stage filter.
UPDATE public.courses
SET recommended_stage = ARRAY['idea', 'validation']
WHERE cardinality(recommended_stage) = 0 AND is_published;

-- >>> 20260819095000_assessment_ownership.sql
-- ============================================================================
-- 25. ASSESSMENT OWNERSHIP: course control to admin, validation to mentors
--
-- The 9-to-6 role consolidation (20260819090000) gave content_manager the union
-- of the retired trainer_facilitator, moderator and me_officer permissions.
-- That handed a content editor three things that do not belong to the job:
--
--   lms:course_manage      - create/edit courses, i.e. decide what learners take
--   lms:assessment_grade   - in practice, authoring quiz answers and pass marks
--   lms:certificate_issue  - issue certificates off the back of those marks
--
-- Course quizzes are auto-scored against `quizzes.pass_mark`; there is no human
-- marking step. So "grading" here really means *setting the questions, the
-- correct answers and the pass mark* - which lives in the admin course editor,
-- behind lms:course_manage. Revoking that one permission removes both the
-- course-selection power and the de facto grading power in a single move.
--
-- The genuine human assessment in this platform is a mentor signing off an
-- incubation milestone. Mentors were granted inc:milestone_validate from day
-- one, and incubation_submissions carries `mentor_notes` and `validated_at`
-- for exactly that - but the RLS only ever allowed the venture owner or an
-- admin to UPDATE, so no mentor could actually validate anything. That is
-- fixed below too; the permission has been decorative until now.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Take course and assessment control off content_manager.
--    Left in place: lms:course_view (they still need to see the catalogue),
--    and everything editorial, event and moderation related.
-- ----------------------------------------------------------------------------
DELETE FROM public.role_permissions rp
USING public.roles r, public.permissions p
WHERE rp.role_id = r.id
  AND rp.permission_id = p.id
  AND r.name = 'content_manager'
  AND p.name IN ('lms:course_manage', 'lms:assessment_grade', 'lms:certificate_issue');

-- ----------------------------------------------------------------------------
-- 2. Give assessment grading to mentors, where the SRS puts it.
-- ----------------------------------------------------------------------------
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM public.roles r
JOIN public.permissions p ON p.name = 'lms:assessment_grade'
WHERE r.name = 'mentor'
ON CONFLICT DO NOTHING;

-- ----------------------------------------------------------------------------
-- 3. Let a mentor reach the ventures they are actually matched to.
--
-- SECURITY DEFINER so the policy can read mentorship_matches without the
-- caller needing their own SELECT rights on it, and to avoid the policy
-- recursing through another RLS-protected table.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_mentor_for_venture(p_venture_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.mentorship_matches m
    WHERE m.venture_id = p_venture_id
      AND m.mentor_id = auth.uid()
      AND m.status IN ('active', 'completed')
  );
$$;

REVOKE EXECUTE ON FUNCTION public.is_mentor_for_venture(UUID) FROM anon;

-- ----------------------------------------------------------------------------
-- 4. Mentors can now read and validate their mentees' milestone submissions.
--    The venture owner keeps their own access; admins keep theirs.
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "incubation_submissions_select_via_venture_owner" ON public.incubation_submissions;
CREATE POLICY "incubation_submissions_select_owner_mentor_or_admin" ON public.incubation_submissions
  FOR SELECT USING (
    public.is_admin()
    OR public.is_mentor_for_venture(venture_id)
    OR EXISTS (
      SELECT 1 FROM public.ventures v
      WHERE v.id = incubation_submissions.venture_id AND v.owner_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "incubation_submissions_update_via_venture_owner_or_admin" ON public.incubation_submissions;
CREATE POLICY "incubation_submissions_update_owner_mentor_or_admin" ON public.incubation_submissions
  FOR UPDATE USING (
    public.is_admin()
    OR public.is_mentor_for_venture(venture_id)
    OR EXISTS (
      SELECT 1 FROM public.ventures v
      WHERE v.id = incubation_submissions.venture_id AND v.owner_id = auth.uid()
    )
  )
  WITH CHECK (
    public.is_admin()
    OR public.is_mentor_for_venture(venture_id)
    OR EXISTS (
      SELECT 1 FROM public.ventures v
      WHERE v.id = incubation_submissions.venture_id AND v.owner_id = auth.uid()
    )
  );

-- >>> record as applied
INSERT INTO supabase_migrations.schema_migrations (version)
VALUES ('20260818175000'), ('20260819092000'), ('20260819093000'), ('20260819094000'), ('20260819095000')
ON CONFLICT (version) DO NOTHING;

COMMIT;
