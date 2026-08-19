-- admin_list_users() was dropped and recreated by the SEC-004 migration
-- (RETURNS TABLE columns changed). Supabase's default-privileges rule
-- grants anon an explicit EXECUTE on every newly created function in
-- public, independent of the PUBLIC grant already revoked in
-- 20260819098500_fix_public_grant_leak.sql — confirmed via pg_proc.proacl
-- showing an explicit anon=X entry that REVOKE ... FROM PUBLIC does not
-- touch. Revoke it directly.
REVOKE EXECUTE ON FUNCTION public.admin_list_users() FROM anon;
