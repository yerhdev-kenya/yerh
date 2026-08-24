-- ============================================================================
-- GEN-007 — CMS-driven navigation.
--
-- "The platform shall allow administrators to configure site pages, menu
-- items, banners, announcements, FAQs and contact details without developer
-- intervention." Pages, banners, announcements and FAQs already had a data
-- model (20260818120100_cms_content.sql). Menu items didn't — every nav
-- entry was a hardcoded array in src/components/layout/nav-config.ts, a
-- file every future nav change would have to touch regardless of which
-- track it belonged to. This gives navigation a data model too, so
-- nav-config.ts can be deleted entirely rather than frozen.
-- ============================================================================

CREATE TABLE public.nav_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nav_group TEXT CHECK (nav_group IN ('entrepreneur', 'mentor', 'complementor', 'admin')) NOT NULL,
  path TEXT NOT NULL,
  label TEXT NOT NULL,
  icon TEXT NOT NULL,
  -- Mirrors NavItem.permission: null means always visible to the group;
  -- otherwise gated by has_permission() client-side, same as before.
  permission TEXT,
  order_index INTEGER DEFAULT 0 NOT NULL,
  is_active BOOLEAN DEFAULT TRUE NOT NULL,
  updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

CREATE INDEX idx_nav_items_group ON public.nav_items(nav_group, order_index);

ALTER TABLE public.nav_items ENABLE ROW LEVEL SECURITY;

-- Every signed-in user needs to read their own group's nav to render the
-- sidebar; nothing here is sensitive (it's the same labels/paths that were
-- previously shipped in the client bundle as a hardcoded array).
CREATE POLICY "nav_items_select_authenticated" ON public.nav_items
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "nav_items_insert_admin" ON public.nav_items
  FOR INSERT WITH CHECK (public.is_admin());
CREATE POLICY "nav_items_update_admin" ON public.nav_items
  FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "nav_items_delete_admin" ON public.nav_items
  FOR DELETE USING (public.is_admin());

-- Seed: the exact current content of nav-config.ts's four arrays, in order,
-- so swapping the sidebar from hardcoded to data-driven is a no-op for users.
INSERT INTO public.nav_items (nav_group, path, label, icon, permission, order_index) VALUES
  ('entrepreneur', '/dashboard', 'Dashboard', 'dashboard', NULL, 0),
  ('entrepreneur', '/inbox', 'Inbox', 'inbox', NULL, 1),
  ('entrepreneur', '/projects', 'My Venture', 'folder', NULL, 2),
  ('entrepreneur', '/courses', 'Courses', 'graduation-cap', NULL, 3),
  ('entrepreneur', '/mentorship', 'Mentorship', 'users', NULL, 4),
  ('entrepreneur', '/marketplace', 'Marketplace', 'shopping-bag', NULL, 5),
  ('entrepreneur', '/dashboard/events', 'Bootcamps & Events', 'calendar-days', NULL, 6),
  ('entrepreneur', '/events/mine', 'My Events', 'calendar-check', NULL, 7),
  ('entrepreneur', '/network', 'Network', 'network', NULL, 8),
  ('entrepreneur', '/community', 'Community', 'messages-square', NULL, 9),
  ('entrepreneur', '/opportunities', 'Opportunities', 'sprout', NULL, 10),
  ('entrepreneur', '/resources', 'Resources', 'book-open', NULL, 11),
  ('entrepreneur', '/certificates', 'Certificates', 'award', NULL, 12),
  ('entrepreneur', '/profile', 'My Profile', 'user-circle', NULL, 13),

  ('mentor', '/mentor', 'Mentor Hub', 'dashboard', NULL, 0),
  ('mentor', '/inbox', 'Inbox', 'inbox', NULL, 1),
  ('mentor', '/mentorship', 'Directory', 'users', NULL, 2),
  ('mentor', '/network', 'Network', 'network', NULL, 3),
  ('mentor', '/community', 'Community', 'messages-square', NULL, 4),
  ('mentor', '/resources', 'Resources', 'book-open', NULL, 5),
  ('mentor', '/profile', 'My Profile', 'user-circle', NULL, 6),

  ('complementor', '/complementor', 'Dashboard', 'dashboard', NULL, 0),
  ('complementor', '/inbox', 'Inbox', 'inbox', NULL, 1),
  ('complementor', '/venture-discovery', 'Discover Ventures', 'sprout', NULL, 2),
  ('complementor', '/opportunities', 'Opportunities', 'shopping-bag', NULL, 3),
  ('complementor', '/network', 'Network', 'network', NULL, 4),
  ('complementor', '/community', 'Community', 'messages-square', NULL, 5),
  ('complementor', '/profile', 'My Profile', 'user-circle', NULL, 6),

  ('admin', '/admin/analytics', 'Analytics', 'dashboard', 'me:dashboard_view', 0),
  ('admin', '/inbox', 'Inbox', 'inbox', NULL, 1),
  ('admin', '/admin/approvals', 'Approvals', 'clipboard-check', 'sys:access_admin_portal', 2),
  ('admin', '/admin/users', 'Users', 'users', 'user:read', 3),
  ('admin', '/admin/courses', 'Courses', 'graduation-cap', 'lms:course_manage', 4),
  ('admin', '/admin/marketplace', 'Marketplace', 'shopping-bag', 'mkt:listing_moderate', 5),
  ('admin', '/admin/events', 'Events', 'calendar-days', 'evt:event_manage', 6),
  ('admin', '/admin/mentorship', 'Mentorship & Incubation', 'sprout', 'inc:program_manage', 7),
  ('admin', '/admin/complementors', 'Complementors', 'folder', 'sys:access_admin_portal', 8),
  ('admin', '/admin/moderation', 'Moderation', 'flag', 'net:content_moderate', 9),
  ('admin', '/admin/blog', 'Blog & News', 'newspaper', 'cms:manage', 10),
  ('admin', '/admin/site-content', 'Site Content', 'message-square-quote', 'cms:manage', 11),
  ('admin', '/admin/resources', 'Resources & CMS', 'layout-template', 'res:library_manage', 12),
  ('admin', '/admin/reports', 'Reports', 'bar-chart', 'me:report_export', 13),
  ('admin', '/admin/audit-log', 'Audit Log', 'scroll-text', 'sys:view_audit_logs', 14),
  ('admin', '/profile', 'My Profile', 'user-circle', NULL, 15);
