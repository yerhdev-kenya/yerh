-- ============================================================================
-- 10. SCHEMA ENRICHMENT
-- Fields the SRS data model (section 19) asks for that the original migrations
-- omitted, plus the columns needed to drive publish/approval-gated visibility
-- and account suspension from the application layer.
-- ============================================================================

ALTER TABLE public.ventures
  ADD COLUMN team_members JSONB DEFAULT '[]'::jsonb NOT NULL,
  ADD COLUMN social_links JSONB DEFAULT '{}'::jsonb NOT NULL,
  ADD COLUMN sdg_tags TEXT[] DEFAULT '{}'::text[] NOT NULL,
  ADD COLUMN impact_area TEXT,
  ADD COLUMN contact_email TEXT,
  ADD COLUMN contact_phone TEXT;

ALTER TABLE public.marketplace_listings
  ADD COLUMN availability TEXT CHECK (availability IN ('in_stock', 'made_to_order', 'limited', 'unavailable')) DEFAULT 'in_stock' NOT NULL;

ALTER TABLE public.opportunities
  ADD COLUMN opportunity_type TEXT CHECK (opportunity_type IN (
    'grant', 'call_for_applications', 'incubation_slot', 'investor_office_hours',
    'procurement', 'competition', 'technical_assistance'
  )) NOT NULL DEFAULT 'grant',
  ADD COLUMN is_featured BOOLEAN DEFAULT FALSE NOT NULL;

ALTER TABLE public.complementor_profiles
  ADD COLUMN website_url TEXT,
  ADD COLUMN eligibility_criteria TEXT,
  ADD COLUMN verification_notes TEXT;

ALTER TABLE public.events
  ADD COLUMN is_published BOOLEAN DEFAULT FALSE NOT NULL,
  ADD COLUMN cohort_name TEXT,
  ADD COLUMN certificate_eligible BOOLEAN DEFAULT TRUE NOT NULL;

ALTER TABLE public.courses
  ADD COLUMN cohort_tag TEXT;

ALTER TABLE public.resources
  ADD COLUMN is_published BOOLEAN DEFAULT TRUE NOT NULL;

ALTER TABLE public.profiles
  ADD COLUMN story_consent BOOLEAN DEFAULT FALSE NOT NULL,
  ADD COLUMN is_active BOOLEAN DEFAULT TRUE NOT NULL;

-- Facilitator-uploaded materials per event (YERH-EVT-009)
CREATE TABLE public.event_resources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID REFERENCES public.events(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  file_url TEXT NOT NULL,
  uploaded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Admin-editable certificate signatory/branding (YERH-ADM-004)
CREATE TABLE public.certificate_templates (
  certificate_type TEXT PRIMARY KEY CHECK (certificate_type IN ('course', 'bootcamp', 'incubation')),
  signatory_name TEXT NOT NULL DEFAULT 'Alexander Njuguna',
  signatory_title TEXT NOT NULL DEFAULT 'Manager, EITT, KCA University',
  footer_text TEXT NOT NULL DEFAULT 'Issued by the Youth Entrepreneurship Resource Hub, KCA University.',
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

CREATE INDEX idx_event_resources_event_id ON public.event_resources(event_id);

-- ============================================================================
-- ROW-LEVEL SECURITY
-- ============================================================================

ALTER TABLE public.event_resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificate_templates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "event_resources_select_registered_or_organizer_or_admin" ON public.event_resources
  FOR SELECT USING (
    public.is_admin()
    OR EXISTS (SELECT 1 FROM public.events e WHERE e.id = event_resources.event_id AND e.created_by = auth.uid())
    OR EXISTS (SELECT 1 FROM public.event_registrations r WHERE r.event_id = event_resources.event_id AND r.user_id = auth.uid())
  );

CREATE POLICY "event_resources_insert_organizer_or_admin" ON public.event_resources
  FOR INSERT WITH CHECK (
    public.is_admin() OR EXISTS (SELECT 1 FROM public.events e WHERE e.id = event_resources.event_id AND e.created_by = auth.uid())
  );

CREATE POLICY "event_resources_delete_organizer_or_admin" ON public.event_resources
  FOR DELETE USING (
    public.is_admin() OR EXISTS (SELECT 1 FROM public.events e WHERE e.id = event_resources.event_id AND e.created_by = auth.uid())
  );

CREATE POLICY "certificate_templates_select_all" ON public.certificate_templates
  FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "certificate_templates_insert_admin" ON public.certificate_templates
  FOR INSERT WITH CHECK (public.is_admin());
CREATE POLICY "certificate_templates_update_admin" ON public.certificate_templates
  FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());
