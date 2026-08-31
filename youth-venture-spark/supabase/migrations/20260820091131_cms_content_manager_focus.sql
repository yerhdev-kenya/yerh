-- RECOVERED from supabase_migrations.schema_migrations on the linked project.
-- This migration was applied to the remote database but its file existed on no
-- branch (Andrew, dev, dev2, feiso, main all checked), so the database was the
-- only copy. Restored verbatim at its recorded version so the schema stays
-- reproducible from migrations alone.

UPDATE public.nav_items SET order_index = order_index + 1
WHERE nav_group = 'admin' AND order_index >= 14;

INSERT INTO public.nav_items (nav_group, path, label, icon, permission, order_index)
VALUES ('admin', '/admin/navigation', 'Navigation', 'settings', 'sys:manage_settings', 14);
