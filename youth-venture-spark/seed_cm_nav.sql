INSERT INTO public.nav_items (nav_group, path, label, icon, permission, order_index) VALUES
  ('content_manager', '/admin/analytics', 'Analytics', 'bar-chart', 'me:dashboard_view', 1),
  ('content_manager', '/admin/events', 'Events', 'calendar', 'evt:event_manage', 2),
  ('content_manager', '/admin/marketplace', 'Marketplace', 'shopping-bag', 'mkt:listing_moderate', 3),
  ('content_manager', '/admin/moderation', 'Moderation', 'shield', 'net:content_moderate', 4),
  ('content_manager', '/admin/resources', 'Resources', 'library', 'res:library_manage', 5),
  ('content_manager', '/admin/reports', 'Reports', 'file-text', 'me:report_export', 6);
