-- ============================================================================
-- Incubation Pathway: Stage Materials (Links, Videos, Documents, Spreadsheets)
--
-- Enables attaching rich stage materials directly to incubation milestones,
-- mirroring the course materials functionality (CourseMaterial).
-- ============================================================================

ALTER TABLE IF EXISTS public.incubation_milestones
  ADD COLUMN IF NOT EXISTS materials JSONB DEFAULT '[]'::jsonb;

COMMENT ON COLUMN public.incubation_milestones.materials IS
  'JSON array of StageMaterial objects: { id, title, url, file_url, file_type, file_size, instructions }';
