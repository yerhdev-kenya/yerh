-- ============================================================================
-- YERH Platform - Default Roles & Permissions Seed Data
--
-- Mirrors the CONSOLIDATED 6-role model, not the original 9. Migration
-- 20260819090000 folded trainer_facilitator + moderator + me_officer into a
-- single `content_manager` and dropped `incubation_participant` (which was
-- always a venture's pathway state, `mentorship_matches.pathway`, never an
-- access-control distinction). Migration 20260819095000 then took course and
-- assessment control back off content_manager and gave grading to mentors.
--
-- WHY THIS FILE MATTERS: `supabase db reset` replays every migration and THEN
-- applies this seed (see config.toml [db.seed]). While this file still listed
-- the retired roles, a reset re-created the four roles the migrations had just
-- deleted and never created content_manager at all — so a local database could
-- not exercise the CMS permission model, and did not match production.
--
-- Keep this in step with supabase/migrations/20260819090000_role_consolidation.sql
-- and 20260819095000_assessment_ownership.sql. Everything is ON CONFLICT DO
-- NOTHING, so re-running is safe.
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
  ('me:report_export'),
  -- CMS (added by 20260819090000 alongside the content_manager role)
  ('cms:manage')
ON CONFLICT (name) DO NOTHING;

-- ----------------------------------------------------------------------------
-- 2. Default system roles — the six the platform actually operates with
-- ----------------------------------------------------------------------------

INSERT INTO public.roles (name) VALUES
  ('guest_public'),
  ('youth_entrepreneur'),
  ('mentor'),
  ('complementor'),
  ('content_manager'),
  ('platform_admin')
ON CONFLICT (name) DO NOTHING;

-- ----------------------------------------------------------------------------
-- 3. Role -> Permission assignments
-- ----------------------------------------------------------------------------

-- Guest: browse-only. New signups land here (handle_new_user) and stay until a
-- role application is approved.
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

-- Youth entrepreneur / learner.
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

-- Mentor. Holds lms:assessment_grade because signing off an incubation
-- milestone is the only human assessment in the platform — course quizzes are
-- auto-scored against quizzes.pass_mark (see 20260819095000).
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

-- Complementor: investor or partner, distinguished by
-- complementor_profiles.complementor_type rather than by separate roles.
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

-- Content manager: the union of the retired trainer_facilitator, moderator and
-- me_officer, plus cms:manage — MINUS course and assessment control, which
-- 20260819095000 moved to platform_admin (authoring quiz answers and pass marks
-- is de facto grading, and deciding what learners study is an admin call).
-- Deliberately absent: lms:course_manage, lms:assessment_grade,
-- lms:certificate_issue.
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM public.roles r
JOIN public.permissions p ON p.name = ANY(ARRAY[
  'user:read',
  'lms:course_view',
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

-- Platform administrator. is_admin() bypasses every permission check at the RLS
-- layer, but the explicit grants are kept complete so the admin UI's
-- hasPermission() gating and any future non-bypassing check both behave.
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
  'lms:assessment_take',
  'lms:assessment_grade',
  'lms:certificate_issue',
  'lms:certificate_verify',
  'mkt:venture_create',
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
  'me:report_export',
  'cms:manage'
])
WHERE r.name = 'platform_admin'
ON CONFLICT DO NOTHING;
