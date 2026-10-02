-- ============================================================================
-- Resources Metadata & Taxonomy Enhancement
--
-- Adds:
--   - description: Short summary of the resource content and usage instructions.
--   - file_type: MIME type or extension (e.g., 'application/pdf', 'pdf', 'xlsx').
--   - file_size_bytes: Size in bytes for download budgeting.
--
-- Rollback notes:
--   ALTER TABLE public.resources
--     DROP COLUMN IF EXISTS description,
--     DROP COLUMN IF EXISTS file_type,
--     DROP COLUMN IF EXISTS file_size_bytes;
-- ============================================================================

ALTER TABLE public.resources
  ADD COLUMN IF NOT EXISTS description TEXT,
  ADD COLUMN IF NOT EXISTS file_type TEXT,
  ADD COLUMN IF NOT EXISTS file_size_bytes BIGINT;

COMMENT ON COLUMN public.resources.description IS 'Short overview of what the resource contains and how founders should use it.';
COMMENT ON COLUMN public.resources.file_type IS 'File MIME type or clean extension (pdf, docx, xlsx, etc.).';
COMMENT ON COLUMN public.resources.file_size_bytes IS 'File size in bytes for download estimates and bandwidth awareness.';
