ALTER TABLE public.courses DROP CONSTRAINT IF EXISTS courses_approval_status_check;
ALTER TABLE public.courses ADD CONSTRAINT courses_approval_status_check CHECK (approval_status IN ('pending', 'approved', 'rejected', 'revision_requested', 'proposed', 'draft', 'Draft', ''));
