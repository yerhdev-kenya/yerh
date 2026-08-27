-- ============================================================================
-- FOUNDER ONBOARDING: don't make an approved founder re-type what they
-- already told the platform.
--
-- The Founder apply form already collects venture_name, problem, sector,
-- stage, progress and support_needed (config/apply-content.ts). Every one of
-- these answers already reaches the admin queue in full — the review UI
-- renders every key in role_applications.answers, unfiltered.
--
-- What was missing: on approval, admin_decide_role_application() already had
-- a branch that turns a complementor's answers into a complementor_profiles
-- row (20260819092000) — but no equivalent branch for youth_entrepreneur.
-- A newly-approved founder landed on an empty dashboard and had to retype
-- their venture name, sector and stage from scratch in a second form, as if
-- the platform had never asked the first time.
--
-- Fix: on approval, if the founder doesn't already have a venture, create
-- one as a draft (approval_status stays 'pending' — this does not skip the
-- venture's own review, it only removes the re-typing). This also seeds
-- ventures.stage immediately, which the founder dashboard now uses to show
-- stage-appropriate guidance (see EntrepreneurDashboard.tsx).
-- ============================================================================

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
  v_stage TEXT;
  v_description TEXT;
  v_county TEXT;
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

    IF v_app.applied_role = 'youth_entrepreneur' THEN
      v_answers := COALESCE(v_app.answers, '{}'::jsonb);

      -- Only seed a starter venture if this founder doesn't already have one
      -- (a returning founder, or one who built their profile manually before
      -- this existed, keeps full control of what's already there).
      IF NOT EXISTS (SELECT 1 FROM public.ventures WHERE owner_id = v_app.user_id) THEN

        -- The apply form's STAGES are human-readable ("Idea — still shaping
        -- the concept"); ventures.stage is a fixed enum. Match on the
        -- leading word so a future copy tweak to the label doesn't silently
        -- stop matching.
        v_stage := CASE
          WHEN v_answers->>'stage' ILIKE 'Idea%'         THEN 'idea'
          WHEN v_answers->>'stage' ILIKE 'Validation%'   THEN 'validation'
          WHEN v_answers->>'stage' ILIKE 'MVP%'          THEN 'mvp'
          WHEN v_answers->>'stage' ILIKE 'Early growth%' THEN 'early_growth'
          WHEN v_answers->>'stage' ILIKE 'Scaling%'      THEN 'scaling'
          ELSE 'idea'
        END;

        v_description := NULLIF(btrim(COALESCE(v_answers->>'problem', '')), '');
        IF NULLIF(btrim(COALESCE(v_answers->>'progress', '')), '') IS NOT NULL THEN
          v_description := COALESCE(v_description || E'\n\n', '') ||
            'Progress so far: ' || btrim(v_answers->>'progress');
        END IF;
        IF NULLIF(btrim(COALESCE(v_answers->>'support_needed', '')), '') IS NOT NULL THEN
          v_description := COALESCE(v_description || E'\n\n', '') ||
            'What would help most: ' || btrim(v_answers->>'support_needed');
        END IF;

        SELECT county_location INTO v_county FROM public.profiles WHERE id = v_app.user_id;

        INSERT INTO public.ventures (
          owner_id, business_name, description, sector, stage, location, approval_status
        )
        VALUES (
          v_app.user_id,
          COALESCE(NULLIF(btrim(v_answers->>'venture_name'), ''), 'Untitled venture'),
          v_description,
          COALESCE(NULLIF(btrim(v_answers->>'sector'), ''), 'Other'),
          v_stage,
          v_county,
          'pending'
        );
      END IF;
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
