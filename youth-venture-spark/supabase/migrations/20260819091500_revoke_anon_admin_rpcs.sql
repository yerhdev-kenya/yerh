-- ============================================================================
-- 21. DEFENCE IN DEPTH: keep admin RPCs off the anonymous API surface
--
-- Every admin_* function already re-checks is_admin()/has_permission()
-- internally, so an anonymous caller only ever got "not authorized". But
-- there is no reason for them to be callable by `anon` at all — revoking
-- EXECUTE removes them from the unauthenticated attack surface entirely
-- (flagged by the Supabase security advisor, lint 0028).
--
-- Deliberately NOT revoked: is_admin(), has_permission(), has_role(),
-- is_active_user(), is_forum_member(), is_forum_owner(). These are called
-- from RLS policies, which evaluate as the querying role — revoking EXECUTE
-- would break policy evaluation for anonymous reads of public content.
-- Trigger functions (notify_*, recalc_*, check_mentor_capacity,
-- handle_new_user) are invoked by the trigger as the table owner, never
-- directly, so revoking them is safe.
-- ============================================================================

REVOKE EXECUTE ON FUNCTION public.admin_list_users() FROM anon;
REVOKE EXECUTE ON FUNCTION public.admin_set_approval(TEXT, UUID, TEXT) FROM anon;
REVOKE EXECUTE ON FUNCTION public.admin_set_user_role(UUID, BIGINT) FROM anon;
REVOKE EXECUTE ON FUNCTION public.admin_set_user_status(UUID, BOOLEAN) FROM anon;
REVOKE EXECUTE ON FUNCTION public.admin_decide_role_application(UUID, TEXT) FROM anon;
REVOKE EXECUTE ON FUNCTION public.log_audit(TEXT, TEXT, UUID, JSONB) FROM anon, authenticated;

REVOKE EXECUTE ON FUNCTION public.issue_course_certificate(UUID) FROM anon;
REVOKE EXECUTE ON FUNCTION public.issue_event_certificate(UUID) FROM anon;
REVOKE EXECUTE ON FUNCTION public.issue_incubation_certificate(UUID, UUID) FROM anon;

REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.notify_event_registration() FROM anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.notify_forum_reply() FROM anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.notify_new_mentorship_request() FROM anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.notify_opportunity_status_change() FROM anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.recalc_course_progress() FROM anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.check_mentor_capacity() FROM anon, authenticated;
