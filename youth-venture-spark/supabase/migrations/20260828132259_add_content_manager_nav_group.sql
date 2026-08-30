ALTER TABLE public.nav_items DROP CONSTRAINT nav_items_nav_group_check;
ALTER TABLE public.nav_items ADD CONSTRAINT nav_items_nav_group_check CHECK (nav_group IN ('entrepreneur', 'mentor', 'complementor', 'admin', 'content_manager'));

DELETE FROM public.nav_items WHERE nav_group = 'admin' AND path = '/admin/blog';

INSERT INTO public.nav_items (nav_group, path, label, icon, permission, order_index) VALUES
  ('content_manager', '/admin/blog', 'Site Content', 'newspaper', 'cms:manage', 0);
