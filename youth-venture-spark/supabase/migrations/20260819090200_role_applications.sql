-- ============================================================================
-- 17. ROLE APPLICATIONS — gated dashboard access
--
-- New signups land as guest_public (see previous migration) and browse only.
-- To get a dashboard, a user applies for a specific role through a real
-- application (captured here), an admin/content_manager reviews it via the
-- existing unified Approvals queue, and only on approval does
-- admin_decide_role_application() actually grant the role.
-- ============================================================================

CREATE TABLE public.role_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  applied_role TEXT CHECK (applied_role IN ('youth_entrepreneur', 'mentor', 'complementor')) NOT NULL,
  applicant_subtype TEXT CHECK (applicant_subtype IN ('investor', 'partner')),
  answers JSONB NOT NULL DEFAULT '{}'::jsonb,
  status TEXT CHECK (status IN ('pending', 'approved', 'rejected')) DEFAULT 'pending' NOT NULL,
  reviewed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  CHECK (applicant_subtype IS NULL OR applied_role = 'complementor')
);

CREATE INDEX idx_role_applications_user_id ON public.role_applications(user_id);
CREATE INDEX idx_role_applications_status ON public.role_applications(status);

ALTER TABLE public.role_applications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "role_applications_select_own_or_admin" ON public.role_applications
  FOR SELECT USING (user_id = auth.uid() OR public.is_admin() OR public.has_permission('cms:manage'));

CREATE POLICY "role_applications_insert_own" ON public.role_applications
  FOR INSERT WITH CHECK (user_id = auth.uid());

-- Admin/content_manager only update (decision happens through the RPC below,
-- but this policy also lets the unified approvals queue's generic list
-- reflect status changes it makes on their behalf).
CREATE POLICY "role_applications_update_admin" ON public.role_applications
  FOR UPDATE USING (public.is_admin() OR public.has_permission('sys:access_admin_portal'))
  WITH CHECK (public.is_admin() OR public.has_permission('sys:access_admin_portal'));

-- One pending application per role per user at a time.
CREATE UNIQUE INDEX idx_role_applications_one_pending_per_role
  ON public.role_applications(user_id, applied_role)
  WHERE status = 'pending';

-- ----------------------------------------------------------------------------
-- Decision RPC: approving grants the role for real (via the same mechanism
-- as admin_set_user_role), rejecting just records the decision. Both notify
-- the applicant.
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
  END IF;

  PERFORM public.log_audit('role_application_decision', 'role_application', p_application_id,
    jsonb_build_object('decision', p_decision, 'applied_role', v_app.applied_role));

  INSERT INTO public.notifications (user_id, type, title, body, link_path)
  VALUES (
    v_app.user_id,
    'role_application',
    CASE WHEN p_decision = 'approved' THEN 'Your application was approved' ELSE 'Update on your application' END,
    CASE WHEN p_decision = 'approved'
      THEN format('Welcome aboard — your %s application was approved. Your dashboard is ready.', replace(v_app.applied_role, '_', ' '))
      ELSE format('Your %s application was not approved this time.', replace(v_app.applied_role, '_', ' '))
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
