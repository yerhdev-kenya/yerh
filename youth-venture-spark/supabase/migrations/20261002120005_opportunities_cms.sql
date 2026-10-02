-- ============================================================================
-- Opportunities CMS, Lead Capture, and Email Updates
-- ============================================================================

-- Helper function for RLS
CREATE OR REPLACE FUNCTION public.can_manage_opportunities()
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_role text;
BEGIN
  -- Get role from claims
  v_role := auth.jwt() ->> 'user_role';
  
  IF v_role IS NULL THEN
    SELECT app_role::text INTO v_role FROM public.profiles WHERE id = auth.uid();
  END IF;

  RETURN v_role IN ('platform_admin', 'content_manager', 'super_admin');
END;
$$;

-- Enums
CREATE TYPE opportunity_type_enum AS ENUM ('internal', 'external');
CREATE TYPE location_mode_enum AS ENUM ('online', 'in_person', 'hybrid');
CREATE TYPE opportunity_status_enum AS ENUM ('draft', 'published', 'closed', 'archived');
CREATE TYPE capture_mode_enum AS ENUM ('gate_details', 'gate_apply_only', 'none');

-- 1. Alter existing opportunities table
ALTER TABLE public.opportunities 
  DROP COLUMN IF EXISTS opportunity_type,
  DROP COLUMN IF EXISTS is_featured;

ALTER TABLE public.opportunities 
  ALTER COLUMN complementor_id DROP NOT NULL,
  ALTER COLUMN deadline DROP NOT NULL;

ALTER TABLE public.opportunities
  ADD COLUMN slug text UNIQUE,
  ADD COLUMN summary text,
  ADD COLUMN description_md text,
  ADD COLUMN opportunity_type opportunity_type_enum NOT NULL DEFAULT 'external',
  ADD COLUMN category text,
  ADD COLUMN organizer_name text,
  ADD COLUMN organizer_logo_url text,
  ADD COLUMN cover_image_url text,
  
  ADD COLUMN eligibility_md text,
  ADD COLUMN benefits_md text,
  ADD COLUMN value_amount numeric,
  ADD COLUMN value_currency text,
  ADD COLUMN required_documents text[],
  ADD COLUMN target_audience text[],
  
  ADD COLUMN stage_tags text[],
  ADD COLUMN sector_tags text[],
  ADD COLUMN sdg_tags text[],
  
  ADD COLUMN location_mode location_mode_enum NOT NULL DEFAULT 'online',
  ADD COLUMN location_text text,
  ADD COLUMN country_scope text,
  
  ADD COLUMN opens_at timestamptz,
  ADD COLUMN deadline_at timestamptz,
  ADD COLUMN is_rolling boolean NOT NULL DEFAULT false,
  ADD COLUMN starts_at timestamptz,
  ADD COLUMN ends_at timestamptz,
  
  ADD COLUMN contact_name text,
  ADD COLUMN contact_email text,
  
  ADD COLUMN status opportunity_status_enum NOT NULL DEFAULT 'draft',
  ADD COLUMN is_featured boolean NOT NULL DEFAULT false,
  ADD COLUMN capture_mode capture_mode_enum NOT NULL DEFAULT 'gate_details',
  ADD COLUMN send_closing_reminder boolean NOT NULL DEFAULT false,
  
  ADD COLUMN seo_title text,
  ADD COLUMN seo_description text,
  
  ADD COLUMN published_at timestamptz,
  ADD COLUMN closed_at timestamptz,
  
  ADD COLUMN external_url text,
  ADD COLUMN application_method text,
  ADD COLUMN application_email text,
  ADD COLUMN external_disclaimer text DEFAULT 'You are being taken to an external site. YERH is not responsible for its content.',
  
  ADD COLUMN internal_target_type text,
  ADD COLUMN internal_target_id uuid,
  ADD COLUMN internal_path text,
  ADD COLUMN how_to_apply_md text,
  ADD COLUMN requires_account_to_apply boolean NOT NULL DEFAULT false,
  ADD COLUMN cohort_name text,
  ADD COLUMN capacity int,
  ADD COLUMN selection_process_md text,
  
  ADD COLUMN created_by uuid REFERENCES public.profiles(id),
  ADD COLUMN updated_by uuid REFERENCES public.profiles(id),
  ADD COLUMN updated_at timestamptz NOT NULL DEFAULT now();

-- Populate required fields for existing rows so we don't break constraints
UPDATE public.opportunities 
SET slug = id::text, 
    organizer_name = 'YERH Partner', 
    status = 'published',
    description_md = description,
    deadline_at = deadline;

ALTER TABLE public.opportunities ALTER COLUMN slug SET NOT NULL;
ALTER TABLE public.opportunities ALTER COLUMN organizer_name SET NOT NULL;

-- Constraints
ALTER TABLE public.opportunities ADD CONSTRAINT opp_external_check CHECK (
  opportunity_type != 'external' OR 
  (external_url IS NOT NULL OR (application_method = 'email' AND application_email IS NOT NULL)) OR
  (complementor_id IS NOT NULL) -- allow old legacy rows to pass
);
ALTER TABLE public.opportunities ADD CONSTRAINT opp_internal_check CHECK (
  opportunity_type != 'internal' OR 
  (internal_target_id IS NOT NULL OR internal_path IS NOT NULL OR how_to_apply_md IS NOT NULL)
);
ALTER TABLE public.opportunities ADD CONSTRAINT opp_deadline_check CHECK (
  deadline_at IS NULL OR opens_at IS NULL OR deadline_at > opens_at
);
ALTER TABLE public.opportunities ADD CONSTRAINT opp_rolling_check CHECK (
  (is_rolling = false) OR (is_rolling = true AND deadline_at IS NULL)
);
ALTER TABLE public.opportunities ADD CONSTRAINT opp_published_check CHECK (
  status != 'published' OR 
  (title IS NOT NULL AND (deadline_at IS NOT NULL OR is_rolling = true))
);

CREATE INDEX idx_opportunities_status_deadline ON public.opportunities (status, deadline_at);
CREATE INDEX idx_opportunities_featured ON public.opportunities (is_featured) WHERE is_featured = true;
CREATE INDEX idx_opportunities_sector_tags ON public.opportunities USING GIN (sector_tags);
CREATE INDEX idx_opportunities_sdg_tags ON public.opportunities USING GIN (sdg_tags);

-- 2. opportunity_attachments
CREATE TABLE public.opportunity_attachments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  opportunity_id uuid NOT NULL REFERENCES public.opportunities(id) ON DELETE CASCADE,
  title text NOT NULL,
  file_url text NOT NULL,
  file_type text,
  file_size_bytes bigint,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 3. contacts
CREATE TABLE public.contacts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  full_name text NOT NULL,
  phone text,
  organisation text,
  user_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  first_seen_at timestamptz NOT NULL DEFAULT now(),
  last_seen_at timestamptz NOT NULL DEFAULT now(),
  consent_given_at timestamptz NOT NULL DEFAULT now(),
  consent_text_version text,
  consent_source text,
  unsubscribed_at timestamptz,
  bounced_at timestamptz,
  suppressed boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX idx_contacts_email_lower ON public.contacts (lower(email));

-- 4. opportunity_interests
CREATE TABLE public.opportunity_interests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contact_id uuid NOT NULL REFERENCES public.contacts(id) ON DELETE CASCADE,
  opportunity_id uuid NOT NULL REFERENCES public.opportunities(id) ON DELETE CASCADE,
  first_interaction_at timestamptz NOT NULL DEFAULT now(),
  last_interaction_at timestamptz NOT NULL DEFAULT now(),
  interaction_count int NOT NULL DEFAULT 1,
  interaction_types text[] DEFAULT '{}',
  source text,
  utm jsonb,
  UNIQUE(contact_id, opportunity_id)
);

-- 5. opportunity_events
CREATE TABLE public.opportunity_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  opportunity_id uuid NOT NULL REFERENCES public.opportunities(id) ON DELETE CASCADE,
  event_type text NOT NULL,
  contact_id uuid REFERENCES public.contacts(id) ON DELETE SET NULL,
  session_id text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 6. audience_segments
CREATE TABLE public.audience_segments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  filter jsonb NOT NULL DEFAULT '{}'::jsonb,
  is_system boolean NOT NULL DEFAULT false,
  created_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 7. audience_segment_members
CREATE TABLE public.audience_segment_members (
  segment_id uuid NOT NULL REFERENCES public.audience_segments(id) ON DELETE CASCADE,
  contact_id uuid NOT NULL REFERENCES public.contacts(id) ON DELETE CASCADE,
  added_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  added_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (segment_id, contact_id)
);

-- 8. email_campaigns
CREATE TABLE public.email_campaigns (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  opportunity_id uuid REFERENCES public.opportunities(id) ON DELETE CASCADE,
  segment_id uuid REFERENCES public.audience_segments(id) ON DELETE SET NULL,
  audience_snapshot_count int NOT NULL DEFAULT 0,
  subject text NOT NULL,
  preheader text,
  body_md text NOT NULL,
  update_type text NOT NULL,
  status text NOT NULL DEFAULT 'draft',
  scheduled_at timestamptz,
  sent_at timestamptz,
  show_on_opportunity_page boolean NOT NULL DEFAULT false,
  created_by uuid REFERENCES public.profiles(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 9. email_campaign_recipients
CREATE TABLE public.email_campaign_recipients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id uuid NOT NULL REFERENCES public.email_campaigns(id) ON DELETE CASCADE,
  contact_id uuid NOT NULL REFERENCES public.contacts(id) ON DELETE CASCADE,
  email_snapshot text NOT NULL,
  status text NOT NULL DEFAULT 'queued',
  provider_message_id text,
  error text,
  sent_at timestamptz,
  UNIQUE(campaign_id, contact_id)
);

-- 10. opportunity_updates
CREATE TABLE public.opportunity_updates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  opportunity_id uuid NOT NULL REFERENCES public.opportunities(id) ON DELETE CASCADE,
  campaign_id uuid REFERENCES public.email_campaigns(id) ON DELETE SET NULL,
  title text NOT NULL,
  body_md text NOT NULL,
  published_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES public.profiles(id),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 11. opportunity_edit_log
CREATE TABLE public.opportunity_edit_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  opportunity_id uuid NOT NULL REFERENCES public.opportunities(id) ON DELETE CASCADE,
  edited_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  change_summary text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 12. contact_data_access_log
CREATE TABLE public.contact_data_access_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role text NOT NULL,
  action text NOT NULL,
  opportunity_id uuid REFERENCES public.opportunities(id) ON DELETE SET NULL,
  record_count int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- RLS Setup
ALTER TABLE public.opportunity_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.opportunity_interests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.opportunity_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audience_segments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audience_segment_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_campaign_recipients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.opportunity_updates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.opportunity_edit_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_data_access_log ENABLE ROW LEVEL SECURITY;

-- 1. opportunities RLS (append to existing policies)
CREATE POLICY opp_managers_all ON public.opportunities FOR ALL TO authenticated USING (public.can_manage_opportunities()) WITH CHECK (public.can_manage_opportunities());

-- 2. attachments RLS
CREATE POLICY opp_att_managers_all ON public.opportunity_attachments FOR ALL TO authenticated USING (public.can_manage_opportunities()) WITH CHECK (public.can_manage_opportunities());
CREATE POLICY opp_att_public_read ON public.opportunity_attachments FOR SELECT TO public USING (EXISTS (SELECT 1 FROM public.opportunities o WHERE o.id = opportunity_id AND o.status IN ('published', 'closed', 'archived')));
CREATE POLICY opp_att_auth_read ON public.opportunity_attachments FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.opportunities o WHERE o.id = opportunity_id AND o.status IN ('published', 'closed', 'archived')));

-- 3. contacts RLS
CREATE POLICY contacts_managers_all ON public.contacts FOR ALL TO authenticated USING (public.can_manage_opportunities()) WITH CHECK (public.can_manage_opportunities());
CREATE POLICY contacts_self_read ON public.contacts FOR SELECT TO authenticated USING (user_id = auth.uid());

-- 4. interests RLS
CREATE POLICY interests_managers_all ON public.opportunity_interests FOR ALL TO authenticated USING (public.can_manage_opportunities()) WITH CHECK (public.can_manage_opportunities());
CREATE POLICY interests_self_read ON public.opportunity_interests FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.contacts c WHERE c.id = contact_id AND c.user_id = auth.uid()));

-- 5-11. Other managerial tables (segments, campaigns, logs)
CREATE POLICY segments_managers_all ON public.audience_segments FOR ALL TO authenticated USING (public.can_manage_opportunities()) WITH CHECK (public.can_manage_opportunities());
CREATE POLICY segment_members_managers_all ON public.audience_segment_members FOR ALL TO authenticated USING (public.can_manage_opportunities()) WITH CHECK (public.can_manage_opportunities());
CREATE POLICY campaigns_managers_all ON public.email_campaigns FOR ALL TO authenticated USING (public.can_manage_opportunities()) WITH CHECK (public.can_manage_opportunities());
CREATE POLICY campaign_recipients_managers_all ON public.email_campaign_recipients FOR ALL TO authenticated USING (public.can_manage_opportunities()) WITH CHECK (public.can_manage_opportunities());
CREATE POLICY opp_updates_managers_all ON public.opportunity_updates FOR ALL TO authenticated USING (public.can_manage_opportunities()) WITH CHECK (public.can_manage_opportunities());
CREATE POLICY edit_log_managers_all ON public.opportunity_edit_log FOR ALL TO authenticated USING (public.can_manage_opportunities()) WITH CHECK (public.can_manage_opportunities());
CREATE POLICY access_log_managers_all ON public.contact_data_access_log FOR ALL TO authenticated USING (public.can_manage_opportunities()) WITH CHECK (public.can_manage_opportunities());

-- Updates are public
CREATE POLICY opp_updates_public_read ON public.opportunity_updates FOR SELECT TO public USING (EXISTS (SELECT 1 FROM public.opportunities o WHERE o.id = opportunity_id AND o.status IN ('published', 'closed', 'archived')));
CREATE POLICY opp_updates_auth_read ON public.opportunity_updates FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.opportunities o WHERE o.id = opportunity_id AND o.status IN ('published', 'closed', 'archived')));

-- Public View for safe reading
CREATE OR REPLACE VIEW public.public_opportunities AS
SELECT
  id, slug, title, summary, description_md, opportunity_type, category, 
  organizer_name, organizer_logo_url, cover_image_url, eligibility_md, benefits_md,
  value_amount, value_currency, required_documents, target_audience,
  stage_tags, sector_tags, sdg_tags, location_mode, location_text, country_scope,
  opens_at, deadline_at, is_rolling, starts_at, ends_at,
  contact_name, contact_email, status, is_featured, capture_mode,
  published_at, closed_at,
  external_url, application_method, external_disclaimer,
  internal_target_type, internal_target_id, internal_path, how_to_apply_md,
  requires_account_to_apply, cohort_name, capacity, selection_process_md
FROM public.opportunities
WHERE status IN ('published', 'closed', 'archived');

GRANT SELECT ON public.public_opportunities TO anon, authenticated;
