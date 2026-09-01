-- Add a unique constraint to incubation_submissions to support upsert operations
ALTER TABLE public.incubation_submissions ADD CONSTRAINT incubation_submissions_venture_milestone_key UNIQUE (venture_id, milestone_id);
