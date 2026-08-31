-- ============================================================================
-- CMS: separate "editing content" from "editing site structure."
--
-- NavigationEditor (sidebar structure — paths, permissions, ordering) was
-- mounted on AdminSiteContent.tsx, the content manager's actual working
-- page (testimonials, success stories, hero images, contact details). A
-- content manager's job is content, not routing/permissions, and the two
-- were never separable by role there: both platform_admin and
-- content_manager hold cms:manage, so both saw the nav editor regardless
-- of which of them it was actually meant for.
--
-- The component moved to its own page (AdminNavigation.tsx, src-side),
-- gated by sys:manage_settings — a permission platform_admin holds and
-- content_manager does not (confirmed via role_permissions before writing
-- this). This adds the sidebar entry for it, admin-group only.
-- ============================================================================

UPDATE public.nav_items SET order_index = order_index + 1
WHERE nav_group = 'admin' AND order_index >= 14;

INSERT INTO public.nav_items (nav_group, path, label, icon, permission, order_index)
VALUES ('admin', '/admin/navigation', 'Navigation', 'settings', 'sys:manage_settings', 14);
