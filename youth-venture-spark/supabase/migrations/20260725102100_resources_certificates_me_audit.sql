-- ============================================================================
-- 7. CROSS-CUTTING: RESOURCES, CERTIFICATES, M&E & AUDITING
-- ============================================================================

-- Centralized resource downloads and toolkit library
CREATE TABLE public.resources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  file_url TEXT NOT NULL,
  sdg_tags TEXT[],
  sector_tags TEXT[],
  uploaded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Cryptographically verifiable platform certificates
CREATE TABLE public.certificates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  certificate_number TEXT UNIQUE NOT NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  certificate_type TEXT CHECK (certificate_type IN ('course', 'bootcamp', 'incubation')) NOT NULL,
  reference_id UUID NOT NULL,
  verification_url TEXT NOT NULL,
  issued_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Monitoring & Evaluation survey records and metric tracking
CREATE TABLE public.me_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  venture_id UUID REFERENCES public.ventures(id) ON DELETE CASCADE,
  survey_type TEXT CHECK (survey_type IN ('baseline', 'pre_training', 'post_training', 'venture_outcome')) NOT NULL,
  jobs_created INTEGER DEFAULT 0,
  revenue_milestone_kes NUMERIC,
  survey_responses JSONB,
  recorded_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Centralized administrative audit logging
CREATE TABLE public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id UUID,
  details JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

CREATE INDEX idx_resources_uploaded_by ON public.resources(uploaded_by);
CREATE INDEX idx_certificates_user_id ON public.certificates(user_id);
CREATE INDEX idx_me_records_user_id ON public.me_records(user_id);
CREATE INDEX idx_me_records_venture_id ON public.me_records(venture_id);
CREATE INDEX idx_audit_logs_user_id ON public.audit_logs(user_id);

-- ============================================================================
-- ROW-LEVEL SECURITY
-- ============================================================================

ALTER TABLE public.resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.me_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- resources: readable knowledge library, admin/uploader-managed
CREATE POLICY "resources_select_authenticated" ON public.resources
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "resources_insert_own" ON public.resources
  FOR INSERT WITH CHECK (uploaded_by = auth.uid() OR public.is_admin());

CREATE POLICY "resources_update_own_or_admin" ON public.resources
  FOR UPDATE USING (uploaded_by = auth.uid() OR public.is_admin())
  WITH CHECK (uploaded_by = auth.uid() OR public.is_admin());

CREATE POLICY "resources_delete_own_or_admin" ON public.resources
  FOR DELETE USING (uploaded_by = auth.uid() OR public.is_admin());

-- certificates: owner can view their own; issuance/edits are admin-only (server-side)
CREATE POLICY "certificates_select_own_or_admin" ON public.certificates
  FOR SELECT USING (user_id = auth.uid() OR public.is_admin());

CREATE POLICY "certificates_insert_admin" ON public.certificates
  FOR INSERT WITH CHECK (public.is_admin());

CREATE POLICY "certificates_update_admin" ON public.certificates
  FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "certificates_delete_admin" ON public.certificates
  FOR DELETE USING (public.is_admin());

-- me_records: a participant can view/submit their own M&E data; only admins edit/delete after the fact
CREATE POLICY "me_records_select_own_or_admin" ON public.me_records
  FOR SELECT USING (user_id = auth.uid() OR public.is_admin());

CREATE POLICY "me_records_insert_own" ON public.me_records
  FOR INSERT WITH CHECK (user_id = auth.uid() OR public.is_admin());

CREATE POLICY "me_records_update_admin" ON public.me_records
  FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "me_records_delete_admin" ON public.me_records
  FOR DELETE USING (public.is_admin());

-- audit_logs: append-only trail, readable by admins only; a user may log their own actions
CREATE POLICY "audit_logs_select_admin" ON public.audit_logs
  FOR SELECT USING (public.is_admin());

CREATE POLICY "audit_logs_insert_own_or_admin" ON public.audit_logs
  FOR INSERT WITH CHECK (user_id = auth.uid() OR public.is_admin());

CREATE POLICY "audit_logs_delete_admin" ON public.audit_logs
  FOR DELETE USING (public.is_admin());
