-- ============================================================================
-- 19. STORAGE BUCKETS FOR REAL IMAGE/DOCUMENT UPLOADS
--
-- Two buckets: `public-images` (public read — logos, photos, covers,
-- banners) and `documents` (authenticated read — resource files, incubation
-- submissions). Both scope writes to a `{uid}/...` folder prefix per user,
-- with a `cms/...` prefix reserved for admin/content_manager-owned assets
-- (banners, blog covers, course covers) that aren't tied to one user.
-- ============================================================================

INSERT INTO storage.buckets (id, name, public)
VALUES ('public-images', 'public-images', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public)
VALUES ('documents', 'documents', false)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "public_images_select_all" ON storage.objects
  FOR SELECT TO anon, authenticated USING (bucket_id = 'public-images');

CREATE POLICY "public_images_insert_own_or_cms" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (
    bucket_id = 'public-images' AND (
      (storage.foldername(name))[1] = auth.uid()::text
      OR ((storage.foldername(name))[1] = 'cms' AND (public.is_admin() OR public.has_permission('cms:manage')))
    )
  );

CREATE POLICY "public_images_update_own_or_cms" ON storage.objects
  FOR UPDATE TO authenticated USING (
    bucket_id = 'public-images' AND (
      (storage.foldername(name))[1] = auth.uid()::text
      OR ((storage.foldername(name))[1] = 'cms' AND (public.is_admin() OR public.has_permission('cms:manage')))
    )
  );

CREATE POLICY "public_images_delete_own_or_cms" ON storage.objects
  FOR DELETE TO authenticated USING (
    bucket_id = 'public-images' AND (
      (storage.foldername(name))[1] = auth.uid()::text
      OR ((storage.foldername(name))[1] = 'cms' AND (public.is_admin() OR public.has_permission('cms:manage')))
    )
  );

CREATE POLICY "documents_select_authenticated" ON storage.objects
  FOR SELECT TO authenticated USING (bucket_id = 'documents');

CREATE POLICY "documents_insert_own_or_cms" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (
    bucket_id = 'documents' AND (
      (storage.foldername(name))[1] = auth.uid()::text
      OR ((storage.foldername(name))[1] = 'cms' AND (public.is_admin() OR public.has_permission('cms:manage')))
    )
  );

CREATE POLICY "documents_update_own_or_cms" ON storage.objects
  FOR UPDATE TO authenticated USING (
    bucket_id = 'documents' AND (
      (storage.foldername(name))[1] = auth.uid()::text
      OR ((storage.foldername(name))[1] = 'cms' AND (public.is_admin() OR public.has_permission('cms:manage')))
    )
  );

CREATE POLICY "documents_delete_own_or_cms" ON storage.objects
  FOR DELETE TO authenticated USING (
    bucket_id = 'documents' AND (
      (storage.foldername(name))[1] = auth.uid()::text
      OR ((storage.foldername(name))[1] = 'cms' AND (public.is_admin() OR public.has_permission('cms:manage')))
    )
  );
