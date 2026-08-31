-- ============================================================================
-- MENTOR & MULTI-ROLE APPLICATION ONBOARDING INTEGRATION
--
-- Ensures all role applications (Founder, Mentor, Investor, Partner)
-- automatically propagate their submitted answers directly into their
-- respective platform profiles upon admin approval in the admin panel:
-- 1. youth_entrepreneur -> seeds draft venture in public.ventures
-- 2. mentor -> seeds public.mentor_profiles with parsed expertise, sectors,
--    experience, and capacity
-- 3. complementor (investor/partner) -> seeds public.complementor_profiles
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
  v_expertise TEXT[];
  v_label TEXT;
  v_stage TEXT;
  v_description TEXT;
  v_county TEXT;
  v_years INT;
  v_cap INT;
  v_eligibility TEXT;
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

    -- 1. COMPLEMENTOR (INVESTOR / PARTNER) PROVISIONING
    IF v_app.applied_role = 'complementor' THEN
      v_answers := COALESCE(v_app.answers, '{}'::jsonb);

      -- "Agriculture, Technology" becomes {Agriculture,Technology}
      SELECT COALESCE(array_agg(x) FILTER (WHERE x <> ''), ARRAY[]::TEXT[])
        INTO v_sectors
        FROM (SELECT btrim(val) AS x
              FROM unnest(string_to_array(COALESCE(v_answers->>'sector_focus', ''), ',')) AS t(val)) q;

      -- Combine support_offered, eligibility, ticket_size, stage_focus into eligibility_criteria if present
      v_eligibility := NULLIF(btrim(COALESCE(v_answers->>'eligibility', v_answers->>'eligibility_criteria', '')), '');
      IF NULLIF(btrim(COALESCE(v_answers->>'support_offered', '')), '') IS NOT NULL THEN
        v_eligibility := COALESCE('Support offered: ' || btrim(v_answers->>'support_offered') || E'\n\n', '') || COALESCE(v_eligibility, '');
      END IF;
      IF NULLIF(btrim(COALESCE(v_answers->>'ticket_size', '')), '') IS NOT NULL THEN
        v_eligibility := COALESCE(v_eligibility || E'\n\n', '') || 'Ticket size: ' || btrim(v_answers->>'ticket_size');
      END IF;
      IF NULLIF(btrim(COALESCE(v_answers->>'stage_focus', '')), '') IS NOT NULL THEN
        v_eligibility := COALESCE(v_eligibility || E'\n\n', '') || 'Stage focus: ' || btrim(v_answers->>'stage_focus');
      END IF;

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
        v_eligibility,
        v_app.applicant_subtype,
        CASE
          WHEN NULLIF(btrim(COALESCE(v_answers->>'organization_name', '')), '') IS NULL
            THEN 'pending'
          ELSE 'approved'
        END
      )
      ON CONFLICT (user_id) DO UPDATE SET
        organization_name    = COALESCE(NULLIF(EXCLUDED.organization_name, 'Unnamed organisation'), complementor_profiles.organization_name),
        org_type             = COALESCE(NULLIF(EXCLUDED.org_type, 'Other'), complementor_profiles.org_type),
        sector_focus         = CASE WHEN cardinality(EXCLUDED.sector_focus) > 0 THEN EXCLUDED.sector_focus ELSE complementor_profiles.sector_focus END,
        contact_person       = COALESCE(NULLIF(EXCLUDED.contact_person, 'Not provided'), complementor_profiles.contact_person),
        website_url          = COALESCE(EXCLUDED.website_url, complementor_profiles.website_url),
        eligibility_criteria = COALESCE(EXCLUDED.eligibility_criteria, complementor_profiles.eligibility_criteria),
        complementor_type    = COALESCE(complementor_profiles.complementor_type, EXCLUDED.complementor_type),
        approval_status      = 'approved';
    END IF;

    -- 2. FOUNDER / YOUTH ENTREPRENEUR PROVISIONING
    IF v_app.applied_role = 'youth_entrepreneur' THEN
      v_answers := COALESCE(v_app.answers, '{}'::jsonb);

      IF NOT EXISTS (SELECT 1 FROM public.ventures WHERE owner_id = v_app.user_id) THEN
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

    -- 3. MENTOR PROVISIONING
    IF v_app.applied_role = 'mentor' THEN
      v_answers := COALESCE(v_app.answers, '{}'::jsonb);

      -- Parse comma-separated expertise and sectors
      SELECT COALESCE(array_agg(x) FILTER (WHERE x <> ''), ARRAY[]::TEXT[])
        INTO v_expertise
        FROM (SELECT btrim(val) AS x
              FROM unnest(string_to_array(COALESCE(v_answers->>'expertise', ''), ',')) AS t(val)) q;

      SELECT COALESCE(array_agg(x) FILTER (WHERE x <> ''), ARRAY[]::TEXT[])
        INTO v_sectors
        FROM (SELECT btrim(val) AS x
              FROM unnest(string_to_array(COALESCE(v_answers->>'sectors', ''), ',')) AS t(val)) q;

      -- If empty, provide fallbacks so schema constraints are met
      IF cardinality(v_expertise) = 0 THEN
        v_expertise := ARRAY['General Mentorship']::TEXT[];
      END IF;
      IF cardinality(v_sectors) = 0 THEN
        v_sectors := ARRAY['General Business']::TEXT[];
      END IF;

      BEGIN
        v_years := COALESCE(NULLIF(btrim(v_answers->>'years_experience'), '')::INTEGER, 1);
      EXCEPTION WHEN OTHERS THEN
        v_years := 1;
      END;

      BEGIN
        v_cap := COALESCE(NULLIF(btrim(v_answers->>'capacity'), '')::INTEGER, 3);
      EXCEPTION WHEN OTHERS THEN
        v_cap := 3;
      END;

      INSERT INTO public.mentor_profiles (
        user_id, expertise, industry_sectors, years_experience, mentorship_capacity, approval_status
      )
      VALUES (
        v_app.user_id,
        v_expertise,
        v_sectors,
        GREATEST(v_years, 0),
        GREATEST(v_cap, 1),
        'approved'
      )
      ON CONFLICT (user_id) DO UPDATE SET
        expertise           = CASE WHEN cardinality(EXCLUDED.expertise) > 0 THEN EXCLUDED.expertise ELSE mentor_profiles.expertise END,
        industry_sectors    = CASE WHEN cardinality(EXCLUDED.industry_sectors) > 0 THEN EXCLUDED.industry_sectors ELSE mentor_profiles.industry_sectors END,
        years_experience    = EXCLUDED.years_experience,
        mentorship_capacity = EXCLUDED.mentorship_capacity,
        approval_status     = 'approved';
    END IF;
  END IF;

  PERFORM public.log_audit('role_application_decision', 'role_application', p_application_id,
    jsonb_build_object('decision', p_decision, 'applied_role', v_app.applied_role,
                       'applicant_subtype', v_app.applicant_subtype));

  -- Say "investor"/"partner" back to them, not the internal "complementor"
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
REVOKE EXECUTE ON FUNCTION public.admin_decide_role_application(UUID, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.admin_decide_role_application(UUID, TEXT) TO authenticated;

