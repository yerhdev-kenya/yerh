-- ============================================================================
-- Migration: Mentor Recommendations (Optional for Founder)
--
-- Adds mentor_recommendations column to incubation_submissions so mentors
-- can give non-blocking guidance, advice, or suggestions to founders.
-- ============================================================================

ALTER TABLE public.incubation_submissions
  ADD COLUMN IF NOT EXISTS mentor_recommendations TEXT;

COMMENT ON COLUMN public.incubation_submissions.mentor_recommendations IS
  'Optional recommendations and non-blocking guidance provided by the mentor during milestone reviews.';
