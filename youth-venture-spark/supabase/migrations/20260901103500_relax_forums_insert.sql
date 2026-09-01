
DROP POLICY IF EXISTS "forums_insert_mentorship" ON public.forums;
CREATE POLICY "forums_insert_mentorship" ON public.forums
  FOR INSERT WITH CHECK (
    is_private = true AND category LIKE 'mentorship:%'
  );
