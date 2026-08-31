-- ============================================================================
-- 16. ROLE MODEL CONSOLIDATION
--
-- Collapses the original 9-role model down to the 6 the platform owner
-- actually operates with: guest_public, youth_entrepreneur, mentor,
-- complementor (covers both Investor and Partner, distinguished by
-- complementor_profiles.org_type), a new content_manager (absorbing
-- trainer_facilitator + moderator + me_officer's duties), and
-- platform_admin. incubation_participant is dropped as a role — it was
-- always a venture's mentorship-pathway state
-- (mentorship_matches.pathway = 'virtual_incubation'), never a real
-- access-control distinction.
--
-- Verified via query before writing this migration: zero users are
-- currently assigned to trainer_facilitator, moderator, me_officer, or
-- incubation_participant, so no user_roles reassignment is needed —
-- dropping the roles cascades their (empty) role_permissions/user_roles rows.
-- ============================================================================

-- New permission covering blog posts, homepage banners, About Us content and
-- the opportunities-page hero — the CMS surfaces this task adds.
INSERT INTO public.permissions (name) VALUES ('cms:manage')
ON CONFLICT (name) DO NOTHING;

-- New role
INSERT INTO public.roles (name) VALUES ('content_manager')
ON CONFLICT (name) DO NOTHING;

-- content_manager permissions = union of what trainer_facilitator + moderator
-- + me_officer carried, plus cms:manage.
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM public.roles r
JOIN public.permissions p ON p.name = ANY(ARRAY[
  'user:read',
  'lms:course_view',
  'lms:course_manage',
  'lms:assessment_grade',
  'lms:certificate_issue',
  'evt:event_view',
  'evt:event_manage',
  'evt:attendance_track',
  'res:library_manage',
  'res:library_read',
  'net:forum_read',
  'net:forum_post',
  'net:content_moderate',
  'mkt:listing_view',
  'mkt:listing_moderate',
  'me:dashboard_view',
  'me:report_export',
  'sys:access_admin_portal',
  'cms:manage'
])
WHERE r.name = 'content_manager'
ON CONFLICT DO NOTHING;

-- Keep platform_admin's explicit permission list complete (it doesn't rely
-- solely on the is_admin() RLS bypass — see existing seed.sql pattern).
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM public.roles r
JOIN public.permissions p ON p.name = 'cms:manage'
WHERE r.name = 'platform_admin'
ON CONFLICT DO NOTHING;

-- Drop the four retired roles. ON DELETE CASCADE on role_permissions.role_id
-- and user_roles.role_id (see 20260725101500_core_auth_rbac.sql) cleans up
-- automatically; both are empty for these roles as verified above.
DELETE FROM public.roles WHERE name IN ('trainer_facilitator', 'moderator', 'me_officer', 'incubation_participant');

-- New signups now land as guest_public (browse-only) instead of
-- youth_entrepreneur — they must apply for a role and be approved
-- (see role_applications, migration 20260819090200) before getting a
-- dashboard.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  default_role_id BIGINT;
BEGIN
  INSERT INTO public.profiles (id, full_name)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1), 'New User')
  );

  SELECT id INTO default_role_id FROM public.roles WHERE name = 'guest_public';
  IF default_role_id IS NOT NULL THEN
    INSERT INTO public.user_roles (user_id, role_id)
    VALUES (NEW.id, default_role_id)
    ON CONFLICT (user_id, role_id) DO NOTHING;
  END IF;

  RETURN NEW;
END;
$$;
