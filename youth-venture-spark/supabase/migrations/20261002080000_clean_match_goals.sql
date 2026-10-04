-- Clean up polluted incubation_submissions JSON from mentorship_matches.goals

-- 1. Extract text_goals if present in the JSON object
UPDATE public.mentorship_matches
SET goals = NULLIF(TRIM(goals::jsonb->>'text_goals'), '')
WHERE goals LIKE '%incubation_submissions%'
  AND (
    CASE 
      WHEN goals ~ '^\s*\{.*\}\s*$' THEN (goals::jsonb ? 'text_goals')
      ELSE FALSE
    END
  );

-- 2. For all remaining matches that have embedded incubation_submissions JSON, reset goals to NULL
UPDATE public.mentorship_matches
SET goals = NULL
WHERE goals LIKE '%incubation_submissions%';

COMMENT ON COLUMN public.mentorship_matches.goals IS
  'Mentorship goals collaboratively agreed upon between mentor and mentee. Plain text only. Incubation submissions are stored strictly in the incubation_submissions table.';
