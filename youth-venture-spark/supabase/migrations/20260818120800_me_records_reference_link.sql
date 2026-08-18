-- me_records had no way to tie a pre/post survey response to *which*
-- course/event/incubation program it was about, which breaks the grant's
-- core "pre vs post confidence change" measurement (SRS YERH-ME-004) once a
-- learner takes more than one course.
ALTER TABLE public.me_records
  ADD COLUMN reference_type TEXT CHECK (reference_type IN ('course', 'event', 'incubation_program')),
  ADD COLUMN reference_id UUID;

CREATE INDEX idx_me_records_reference ON public.me_records(reference_type, reference_id);
