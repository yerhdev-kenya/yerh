-- ============================================================================
-- Fix a systemic gap in 20260819091500_revoke_anon_admin_rpcs.sql: every
-- "REVOKE EXECUTE ... FROM anon" in that migration was a no-op.
--
-- Postgres grants EXECUTE to PUBLIC by default when a function is created,
-- and anon inherits through that implicit PUBLIC grant regardless of an
-- explicit per-role REVOKE — the same bug found and fixed for notify() in
-- 20260819097000_notify_revoke_public_execute.sql. Verified live: every one
-- of the 16 functions that migration targeted still shows
-- has_function_privilege('anon', ..., 'EXECUTE') = true today.
--
-- Fix is REVOKE ... FROM PUBLIC, which removes the implicit grant from
-- every role at once (including authenticated). Where the original
-- migration's intent was anon-only (admin_* and issue_*_certificate, all of
-- which re-check is_admin()/authorization internally and are meant to stay
-- reachable by any signed-in caller), re-grant to authenticated explicitly.
-- Where the intent was both anon and authenticated blocked (trigger-only
-- functions, invoked by triggers as the table owner, never directly),
-- revoking from PUBLIC alone closes it for both.
-- ============================================================================

REVOKE EXECUTE ON FUNCTION public.admin_list_users() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.admin_set_approval(TEXT, UUID, TEXT) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.admin_set_user_role(UUID, BIGINT) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.admin_set_user_status(UUID, BOOLEAN) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.admin_decide_role_application(UUID, TEXT) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.issue_course_certificate(UUID) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.issue_event_certificate(UUID) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.issue_incubation_certificate(UUID, UUID) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.admin_list_users() TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_set_approval(TEXT, UUID, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_set_user_role(UUID, BIGINT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_set_user_status(UUID, BOOLEAN) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_decide_role_application(UUID, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.issue_course_certificate(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.issue_event_certificate(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.issue_incubation_certificate(UUID, UUID) TO authenticated;

REVOKE EXECUTE ON FUNCTION public.log_audit(TEXT, TEXT, UUID, JSONB) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.notify_event_registration() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.notify_forum_reply() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.notify_new_mentorship_request() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.notify_opportunity_status_change() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.recalc_course_progress() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.check_mentor_capacity() FROM PUBLIC;
