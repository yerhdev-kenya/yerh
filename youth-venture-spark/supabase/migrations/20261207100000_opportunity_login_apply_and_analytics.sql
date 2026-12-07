-- ============================================================================
-- Login-Only Opportunity Applications, Card/Apply Funnel Tracking, and
-- Multi-Angle Admin & Content Manager Analytics
-- ============================================================================

-- 1. Ensure category exists on opportunities & default capture_mode to 'none'
--    (Users no longer type an email to apply; signing in is the sole requirement.)
ALTER TABLE public.opportunities
  ADD COLUMN IF NOT EXISTS category text;

ALTER TABLE public.opportunities
  ALTER COLUMN capture_mode SET DEFAULT 'none';

UPDATE public.opportunities
   SET capture_mode = 'none'
 WHERE capture_mode <> 'none';

-- Refresh public_opportunities view preserving exact existing column order + category
CREATE OR REPLACE VIEW public.public_opportunities AS
SELECT
  id,
  complementor_id,
  title,
  description,
  eligibility_criteria,
  deadline,
  approval_status,
  created_at,
  slug,
  summary,
  description_md,
  opportunity_type,
  organizer_name,
  organizer_logo_url,
  cover_image_url,
  eligibility_md,
  benefits_md,
  value_amount,
  value_currency,
  required_documents,
  target_audience,
  stage_tags,
  sector_tags,
  sdg_tags,
  location_mode,
  location_text,
  country_scope,
  opens_at,
  deadline_at,
  is_rolling,
  starts_at,
  ends_at,
  contact_name,
  contact_email,
  status,
  is_featured,
  capture_mode,
  send_closing_reminder,
  seo_title,
  seo_description,
  published_at,
  closed_at,
  external_url,
  application_method,
  application_email,
  external_disclaimer,
  internal_target_type,
  internal_target_id,
  internal_path,
  how_to_apply_md,
  requires_account_to_apply,
  cohort_name,
  capacity,
  selection_process_md,
  created_by,
  updated_by,
  updated_at,
  category
FROM public.opportunities
WHERE status IN ('published', 'closed', 'archived');

GRANT SELECT ON public.public_opportunities TO anon, authenticated, service_role;

-- 2. Extend opportunity_events for direct authenticated user attribution & source tracking
ALTER TABLE public.opportunity_events
  ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS source text,
  ADD COLUMN IF NOT EXISTS metadata jsonb NOT NULL DEFAULT '{}'::jsonb;

CREATE INDEX IF NOT EXISTS idx_opp_events_opp_type_created
  ON public.opportunity_events (opportunity_id, event_type, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_opp_events_user_opp_type
  ON public.opportunity_events (user_id, opportunity_id, event_type);

CREATE INDEX IF NOT EXISTS idx_opp_events_session_id
  ON public.opportunity_events (session_id)
  WHERE session_id IS NOT NULL;

DROP POLICY IF EXISTS opp_events_managers_select ON public.opportunity_events;
CREATE POLICY opp_events_managers_select
  ON public.opportunity_events
  FOR SELECT
  TO authenticated
  USING (public.can_manage_opportunities());

DROP POLICY IF EXISTS opp_events_self_select ON public.opportunity_events;
CREATE POLICY opp_events_self_select
  ON public.opportunity_events
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

GRANT SELECT ON public.opportunity_events TO authenticated, service_role;

-- 3. Track Opportunity Event RPC (card_click, detail_view, apply_click)
--    - Allows anonymous card_click / detail_view with session_id
--    - Requires authentication for apply_click (no email typing needed)
--    - Automatically stitches pre-login anonymous card clicks from the same session_id
--      to auth.uid() once the user signs in
--    - Syncs contacts & opportunity_interests automatically from auth.users + profiles
CREATE OR REPLACE FUNCTION public.track_opportunity_event(
  p_opportunity_id uuid,
  p_event_type text,
  p_source text DEFAULT NULL,
  p_session_id text DEFAULT NULL,
  p_metadata jsonb DEFAULT '{}'::jsonb
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid;
  v_session_id text;
  v_email text;
  v_full_name text;
  v_phone text;
  v_contact_id uuid;
  v_existing_id uuid;
  v_event_id uuid;
  v_dedupe_window interval;
BEGIN
  IF p_event_type NOT IN ('card_click', 'detail_view', 'apply_click') THEN
    RAISE EXCEPTION 'Unsupported opportunity event_type: %', p_event_type
      USING ERRCODE = '22023';
  END IF;

  v_user_id := auth.uid();

  IF p_event_type = 'apply_click' AND v_user_id IS NULL THEN
    RAISE EXCEPTION 'You must be signed in to apply for an opportunity.'
      USING ERRCODE = '42501';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.opportunities WHERE id = p_opportunity_id) THEN
    RETURN NULL;
  END IF;

  v_session_id := NULLIF(btrim(COALESCE(p_session_id, '')), '');

  -- Sync contact & stitch pre-login anonymous session events when authenticated
  IF v_user_id IS NOT NULL THEN
    SELECT lower(btrim(au.email))
      INTO v_email
      FROM auth.users au
     WHERE au.id = v_user_id;

    SELECT COALESCE(NULLIF(btrim(pr.full_name), ''), split_part(COALESCE(v_email, 'member'), '@', 1)),
           NULLIF(btrim(pr.phone), '')
      INTO v_full_name, v_phone
      FROM public.profiles pr
     WHERE pr.id = v_user_id;

    IF v_email IS NOT NULL AND v_email <> '' THEN
      SELECT c.id
        INTO v_contact_id
        FROM public.contacts c
       WHERE lower(btrim(c.email)) = v_email
       LIMIT 1;

      IF v_contact_id IS NOT NULL THEN
        UPDATE public.contacts
           SET user_id = COALESCE(user_id, v_user_id),
               full_name = COALESCE(NULLIF(v_full_name, ''), full_name),
               phone = COALESCE(NULLIF(v_phone, ''), phone),
               last_seen_at = now()
         WHERE id = v_contact_id;
      ELSE
        INSERT INTO public.contacts (
          email,
          full_name,
          phone,
          user_id,
          first_seen_at,
          last_seen_at,
          consent_given_at,
          consent_source
        )
        VALUES (
          v_email,
          COALESCE(v_full_name, 'YERH Member'),
          v_phone,
          v_user_id,
          now(),
          now(),
          now(),
          'authenticated_opportunity'
        )
        ON CONFLICT DO NOTHING
        RETURNING id INTO v_contact_id;

        IF v_contact_id IS NULL THEN
          SELECT c.id
            INTO v_contact_id
            FROM public.contacts c
           WHERE lower(btrim(c.email)) = v_email
           LIMIT 1;
        END IF;
      END IF;
    END IF;

    -- Stitch recent anonymous card clicks from the same browser session to this user
    IF v_session_id IS NOT NULL AND length(v_session_id) >= 8 THEN
      UPDATE public.opportunity_events
         SET user_id = v_user_id,
             contact_id = COALESCE(contact_id, v_contact_id)
       WHERE session_id = v_session_id
         AND user_id IS NULL
         AND created_at >= now() - interval '7 days';
    END IF;
  END IF;

  -- Short deduplication guard against double-clicks / StrictMode double-mounts
  v_dedupe_window := CASE
    WHEN p_event_type = 'apply_click' THEN interval '3 seconds'
    ELSE interval '8 seconds'
  END;

  SELECT oe.id
    INTO v_existing_id
    FROM public.opportunity_events oe
   WHERE oe.opportunity_id = p_opportunity_id
     AND oe.event_type = p_event_type
     AND (
       (v_user_id IS NOT NULL AND oe.user_id = v_user_id)
       OR (v_user_id IS NULL AND v_session_id IS NOT NULL AND oe.session_id = v_session_id)
     )
     AND oe.created_at >= now() - v_dedupe_window
   ORDER BY oe.created_at DESC
   LIMIT 1;

  IF v_existing_id IS NOT NULL THEN
    RETURN v_existing_id;
  END IF;

  INSERT INTO public.opportunity_events (
    opportunity_id,
    event_type,
    user_id,
    contact_id,
    session_id,
    source,
    metadata
  )
  VALUES (
    p_opportunity_id,
    p_event_type,
    v_user_id,
    v_contact_id,
    v_session_id,
    NULLIF(btrim(COALESCE(p_source, '')), ''),
    COALESCE(p_metadata, '{}'::jsonb)
  )
  RETURNING id INTO v_event_id;

  IF v_contact_id IS NOT NULL THEN
    INSERT INTO public.opportunity_interests (
      contact_id,
      opportunity_id,
      first_interaction_at,
      last_interaction_at,
      interaction_count,
      interaction_types,
      source
    )
    VALUES (
      v_contact_id,
      p_opportunity_id,
      now(),
      now(),
      1,
      ARRAY[p_event_type],
      COALESCE(NULLIF(btrim(COALESCE(p_source, '')), ''), 'web')
    )
    ON CONFLICT (contact_id, opportunity_id) DO UPDATE
      SET last_interaction_at = now(),
          interaction_count = public.opportunity_interests.interaction_count + 1,
          interaction_types = (
            SELECT ARRAY(
              SELECT DISTINCT unnest(
                COALESCE(public.opportunity_interests.interaction_types, '{}'::text[])
                || ARRAY[p_event_type]
              )
            )
          ),
          source = COALESCE(EXCLUDED.source, public.opportunity_interests.source);
  END IF;

  RETURN v_event_id;
END;
$$;

REVOKE ALL ON FUNCTION public.track_opportunity_event(uuid, text, text, text, jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.track_opportunity_event(uuid, text, text, text, jsonb) TO anon, authenticated, service_role;

-- 4. Authenticated user's own opportunity interactions (drives "Applied" state & My Applications tab)
CREATE OR REPLACE FUNCTION public.get_my_opportunity_interactions()
RETURNS TABLE (
  opportunity_id uuid,
  clicked_card boolean,
  viewed_detail boolean,
  applied boolean,
  first_clicked_at timestamptz,
  last_applied_at timestamptz,
  apply_count bigint
)
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
BEGIN
  IF v_uid IS NULL THEN
    RETURN;
  END IF;

  RETURN QUERY
  SELECT
    oe.opportunity_id,
    bool_or(oe.event_type = 'card_click') AS clicked_card,
    bool_or(oe.event_type = 'detail_view') AS viewed_detail,
    bool_or(oe.event_type IN ('apply_click', 'external_redirect_clicked')) AS applied,
    min(oe.created_at) FILTER (WHERE oe.event_type IN ('card_click', 'detail_view')) AS first_clicked_at,
    max(oe.created_at) FILTER (WHERE oe.event_type IN ('apply_click', 'external_redirect_clicked')) AS last_applied_at,
    count(*) FILTER (WHERE oe.event_type IN ('apply_click', 'external_redirect_clicked')) AS apply_count
  FROM public.opportunity_events oe
  LEFT JOIN public.contacts c ON c.id = oe.contact_id
  WHERE oe.user_id = v_uid OR c.user_id = v_uid
  GROUP BY oe.opportunity_id;
END;
$$;

REVOKE ALL ON FUNCTION public.get_my_opportunity_interactions() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_my_opportunity_interactions() TO authenticated, service_role;

-- 5. Comprehensive Analytics RPC for BOTH Platform Admins and Content Managers
CREATE OR REPLACE FUNCTION public.get_opportunity_analytics_events()
RETURNS TABLE (
  event_id uuid,
  event_type text,
  source text,
  session_id text,
  created_at timestamptz,
  opportunity_id uuid,
  opportunity_title text,
  opportunity_slug text,
  opportunity_category text,
  organizer_name text,
  opportunity_type text,
  opportunity_status text,
  location_mode text,
  is_featured boolean,
  deadline_at timestamptz,
  is_rolling boolean,
  user_id uuid,
  is_authenticated boolean,
  user_full_name text,
  user_email text,
  user_phone text,
  user_gender text,
  user_age_range text,
  user_institution_status text,
  user_county_location text,
  user_role text,
  user_joined_at timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
BEGIN
  IF NOT public.can_manage_opportunities() THEN
    RAISE EXCEPTION 'Forbidden: requires platform_admin or content_manager access.'
      USING ERRCODE = '42501';
  END IF;

  RETURN QUERY
  SELECT
    oe.id AS event_id,
    CASE
      WHEN oe.event_type = 'external_redirect_clicked' THEN 'apply_click'
      WHEN oe.event_type = 'capture_opened' THEN 'card_click'
      ELSE oe.event_type
    END AS event_type,
    COALESCE(oe.source, 'direct') AS source,
    oe.session_id,
    oe.created_at,
    o.id AS opportunity_id,
    o.title AS opportunity_title,
    o.slug AS opportunity_slug,
    COALESCE(NULLIF(btrim(o.category), ''), 'Uncategorized') AS opportunity_category,
    o.organizer_name,
    o.opportunity_type::text AS opportunity_type,
    o.status::text AS opportunity_status,
    o.location_mode::text AS location_mode,
    o.is_featured,
    o.deadline_at,
    o.is_rolling,
    COALESCE(oe.user_id, c.user_id) AS user_id,
    (COALESCE(oe.user_id, c.user_id) IS NOT NULL OR c.email IS NOT NULL) AS is_authenticated,
    COALESCE(NULLIF(btrim(pr.full_name::text), ''), NULLIF(btrim(c.full_name::text), ''), 'Anonymous Visitor') AS user_full_name,
    COALESCE(au.email::text, c.email::text) AS user_email,
    COALESCE(NULLIF(btrim(pr.phone::text), ''), NULLIF(btrim(c.phone::text), '')) AS user_phone,
    pr.gender::text AS user_gender,
    pr.age_range::text AS user_age_range,
    pr.institution_status::text AS user_institution_status,
    pr.county_location::text AS user_county_location,
    COALESCE(
      role_lookup.role_name::text,
      CASE WHEN COALESCE(oe.user_id, c.user_id) IS NOT NULL THEN 'guest_public' ELSE 'anonymous' END
    ) AS user_role,
    pr.created_at AS user_joined_at
  FROM public.opportunity_events oe
  JOIN public.opportunities o ON o.id = oe.opportunity_id
  LEFT JOIN public.contacts c ON c.id = oe.contact_id
  LEFT JOIN public.profiles pr ON pr.id = COALESCE(oe.user_id, c.user_id)
  LEFT JOIN auth.users au ON au.id = COALESCE(oe.user_id, c.user_id)
  LEFT JOIN LATERAL (
    SELECT r.name AS role_name
    FROM public.user_roles ur
    JOIN public.roles r ON r.id = ur.role_id
    WHERE ur.user_id = COALESCE(oe.user_id, c.user_id)
    ORDER BY CASE r.name
      WHEN 'platform_admin' THEN 1
      WHEN 'content_manager' THEN 2
      WHEN 'youth_entrepreneur' THEN 3
      WHEN 'mentor' THEN 4
      WHEN 'complementor' THEN 5
      WHEN 'guest_public' THEN 6
      ELSE 9
    END
    LIMIT 1
  ) role_lookup ON TRUE
  ORDER BY oe.created_at DESC;
END;
$$;

REVOKE ALL ON FUNCTION public.get_opportunity_analytics_events() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_opportunity_analytics_events() TO authenticated, service_role;

-- 6. Audit Log helper for Analytics CSV / Excel / PDF Exports
CREATE OR REPLACE FUNCTION public.log_opportunity_analytics_export(
  p_action text,
  p_opportunity_id uuid DEFAULT NULL,
  p_record_count int DEFAULT 0
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_role text;
BEGIN
  IF v_uid IS NULL OR NOT public.can_manage_opportunities() THEN
    RAISE EXCEPTION 'Forbidden' USING ERRCODE = '42501';
  END IF;

  SELECT r.name
    INTO v_role
    FROM public.user_roles ur
    JOIN public.roles r ON r.id = ur.role_id
   WHERE ur.user_id = v_uid
     AND r.name IN ('platform_admin', 'content_manager', 'super_admin')
   ORDER BY CASE r.name WHEN 'platform_admin' THEN 1 ELSE 2 END
   LIMIT 1;

  INSERT INTO public.contact_data_access_log (
    user_id,
    role,
    action,
    opportunity_id,
    record_count
  )
  VALUES (
    v_uid,
    COALESCE(v_role, 'manager'),
    COALESCE(NULLIF(btrim(p_action), ''), 'export_analytics'),
    p_opportunity_id,
    GREATEST(COALESCE(p_record_count, 0), 0)
  );
END;
$$;

REVOKE ALL ON FUNCTION public.log_opportunity_analytics_export(text, uuid, int) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.log_opportunity_analytics_export(text, uuid, int) TO authenticated, service_role;

-- Notify PostgREST to reload schema cache immediately
NOTIFY pgrst, 'reload schema';
