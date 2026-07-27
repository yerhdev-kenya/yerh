-- This CLI version defaults `auto_expose_new_tables` to off (the new cloud default), so tables
-- created in earlier migrations were never granted to the Data API roles at the Postgres privilege
-- level. RLS policies only take effect once a role already has the underlying GRANT — without it,
-- every request fails with "permission denied for table ..." (42501) before RLS is even evaluated.
-- Access is still fully governed by the RLS policies defined per-table in the earlier migrations;
-- these GRANTs just allow those roles to reach that check at all, matching Supabase's own default
-- template for schemas exposed via the Data API.

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL ROUTINES IN SCHEMA public TO anon, authenticated, service_role;

ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON ROUTINES TO anon, authenticated, service_role;
