-- ----------------------------------------------------------------------------
-- REVOKE EXECUTE ... FROM anon in 20260819096000_notify_primitive.sql did not
-- actually block anonymous callers: Postgres grants EXECUTE to PUBLIC by
-- default on function creation, and anon inherits through that PUBLIC grant
-- regardless of an explicit per-role REVOKE. Verified live: after the prior
-- migration, has_function_privilege('anon', 'public.notify(...)', 'EXECUTE')
-- still returned true. Revoking from PUBLIC removes the implicit grant while
-- leaving authenticated's own explicit grant intact.
-- ----------------------------------------------------------------------------
REVOKE EXECUTE ON FUNCTION public.notify(UUID, TEXT, TEXT, TEXT, TEXT) FROM PUBLIC;
