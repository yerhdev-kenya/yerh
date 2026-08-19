-- ============================================================================
-- YERH Platform - Default Roles & Permissions Seed Data
-- Source: YERH_SEED_DB.md
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Permissions master list
-- ----------------------------------------------------------------------------

INSERT INTO public.permissions (name) VALUES
  -- Core & User Management
  ('user:read'),
  ('user:create'),
  ('user:update'),
  ('user:delete'),
  ('user:manage_roles'),
  ('sys:access_admin_portal'),
  ('sys:manage_settings'),
  ('sys:view_audit_logs'),
  -- Module 1: E-Learning Platform
  ('lms:course_view'),
  ('lms:course_enroll'),
  ('lms:course_manage'),
  ('lms:assessment_take'),
  ('lms:assessment_grade'),
  ('lms:certificate_issue'),
  ('lms:certificate_verify'),
  -- Module 2: Marketplace
  ('mkt:venture_create'),
  ('mkt:listing_create'),
  ('mkt:listing_view'),
  ('mkt:listing_moderate'),
  ('mkt:inquiry_send'),
  -- Module 3: Bootcamps & Workshops
  ('evt:event_view'),
  ('evt:event_register'),
  ('evt:event_manage'),
  ('evt:attendance_track'),
  -- Module 4: Mentorship & Virtual Incubation
  ('men:profile_create'),
  ('men:request_create'),
  ('men:match_manage'),
  ('men:session_manage'),
  ('inc:program_manage'),
  ('inc:application_apply'),
  ('inc:application_review'),
  ('inc:milestone_validate'),
  -- Module 5: Community & Networking
  ('net:forum_read'),
  ('net:forum_post'),
  ('net:group_manage'),
  ('net:content_moderate'),
  -- Module 6: Complementors & Ecosystem
  ('com:profile_create'),
  ('opp:opportunity_create'),
  ('opp:opportunity_apply'),
  ('com:venture_discover'),
  -- M&E, Resources & Analytics
  ('res:library_manage'),
  ('res:library_read'),
  ('me:dashboard_view'),
  ('me:report_export')
ON CONFLICT (name) DO NOTHING;

-- ----------------------------------------------------------------------------
-- 2. Default system roles
-- ----------------------------------------------------------------------------

INSERT INTO public.roles (name) VALUES
  ('guest_public'),
  ('youth_entrepreneur'),
  ('mentor'),
  ('incubation_participant'),
  ('complementor'),
  ('trainer_facilitator'),
  ('moderator'),
  ('me_officer'),
  ('platform_admin')
ON CONFLICT (name) DO NOTHING;

-- ----------------------------------------------------------------------------
-- 3. Role -> Permission assignments
-- ----------------------------------------------------------------------------

INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM public.roles r
JOIN public.permissions p ON p.name = ANY(ARRAY[
  'mkt:listing_view',
  'evt:event_view',
  'res:library_read',
  'lms:certificate_verify'
])
WHERE r.name = 'guest_public'
ON CONFLICT DO NOTHING;

INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM public.roles r
JOIN public.permissions p ON p.name = ANY(ARRAY[
  'user:read',
  'user:update',
  'lms:course_view',
  'lms:course_enroll',
  'lms:assessment_take',
  'mkt:venture_create',
  'mkt:listing_create',
  'mkt:listing_view',
  'mkt:inquiry_send',
  'evt:event_view',
  'evt:event_register',
  'men:request_create',
  'inc:application_apply',
  'net:forum_read',
  'net:forum_post',
  'opp:opportunity_apply',
  'res:library_read'
])
WHERE r.name = 'youth_entrepreneur'
ON CONFLICT DO NOTHING;

INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM public.roles r
JOIN public.permissions p ON p.name = ANY(ARRAY[
  'user:read',
  'user:update',
  'men:profile_create',
  'men:session_manage',
  'inc:milestone_validate',
  'lms:assessment_grade',
  'net:forum_read',
  'net:forum_post',
  'res:library_read'
])
WHERE r.name = 'mentor'
ON CONFLICT DO NOTHING;

INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM public.roles r
JOIN public.permissions p ON p.name = ANY(ARRAY[
  'user:read',
  'user:update',
  'lms:course_view',
  'lms:course_enroll',
  'lms:assessment_take',
  'mkt:venture_create',
  'mkt:listing_create',
  'mkt:listing_view',
  'mkt:inquiry_send',
  'evt:event_view',
  'evt:event_register',
  'men:request_create',
  'men:session_manage',
  'inc:application_apply',
  'net:forum_read',
  'net:forum_post',
  'opp:opportunity_apply',
  'res:library_read'
])
WHERE r.name = 'incubation_participant'
ON CONFLICT DO NOTHING;

INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM public.roles r
JOIN public.permissions p ON p.name = ANY(ARRAY[
  'user:read',
  'user:update',
  'com:profile_create',
  'com:venture_discover',
  'opp:opportunity_create',
  'mkt:listing_view',
  'res:library_read'
])
WHERE r.name = 'complementor'
ON CONFLICT DO NOTHING;

INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM public.roles r
JOIN public.permissions p ON p.name = ANY(ARRAY[
  'user:read',
  'user:update',
  'lms:course_view',
  'lms:course_manage',
  'lms:assessment_grade',
  'lms:certificate_issue',
  'evt:event_view',
  'evt:event_manage',
  'evt:attendance_track',
  'res:library_manage',
  'net:forum_read',
  'net:forum_post'
])
WHERE r.name = 'trainer_facilitator'
ON CONFLICT DO NOTHING;

INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM public.roles r
JOIN public.permissions p ON p.name = ANY(ARRAY[
  'user:read',
  'mkt:listing_view',
  'mkt:listing_moderate',
  'net:forum_read',
  'net:content_moderate',
  'sys:access_admin_portal'
])
WHERE r.name = 'moderator'
ON CONFLICT DO NOTHING;

INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM public.roles r
JOIN public.permissions p ON p.name = ANY(ARRAY[
  'user:read',
  'me:dashboard_view',
  'me:report_export',
  'sys:access_admin_portal'
])
WHERE r.name = 'me_officer'
ON CONFLICT DO NOTHING;

INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM public.roles r
JOIN public.permissions p ON p.name = ANY(ARRAY[
  'user:read',
  'user:create',
  'user:update',
  'user:delete',
  'user:manage_roles',
  'sys:access_admin_portal',
  'sys:manage_settings',
  'sys:view_audit_logs',
  'lms:course_view',
  'lms:course_manage',
  'lms:assessment_grade',
  'lms:certificate_issue',
  'mkt:listing_view',
  'mkt:listing_moderate',
  'evt:event_view',
  'evt:event_manage',
  'evt:attendance_track',
  'men:profile_create',
  'men:match_manage',
  'men:session_manage',
  'inc:program_manage',
  'inc:application_review',
  'inc:milestone_validate',
  'net:forum_read',
  'net:forum_post',
  'net:group_manage',
  'net:content_moderate',
  'com:profile_create',
  'com:venture_discover',
  'opp:opportunity_create',
  'res:library_manage',
  'res:library_read',
  'me:dashboard_view',
  'me:report_export'
])
WHERE r.name = 'platform_admin'
ON CONFLICT DO NOTHING;

