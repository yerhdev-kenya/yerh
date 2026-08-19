-- ============================================================================
-- 24. COURSE STAGE TAGGING
--
-- The Education Hub filters courses by `courses.recommended_stage`, and the
-- admin course editor has always been able to set it - but no course ever had
-- it set. Every row was `{}`, and the frontend treated an empty array as
-- "relevant to every stage", so picking Idea, MVP or Scaling all returned the
-- identical full list and the filter looked broken.
--
-- The frontend rule is now "a stage filter shows only courses tagged for that
-- stage", and the admin editor requires at least one stage before a course can
-- be published. This migration backfills the seeded catalogue so the filter has
-- something real to work with the moment it ships.
--
-- Stages mirror ventures.stage: idea | validation | mvp | early_growth | scaling
-- ============================================================================

UPDATE public.courses SET recommended_stage = ARRAY['idea', 'validation']
WHERE title = 'Entrepreneurship Basics' AND cardinality(recommended_stage) = 0;

UPDATE public.courses SET recommended_stage = ARRAY['idea', 'validation']
WHERE title = 'Business Model Canvas' AND cardinality(recommended_stage) = 0;

UPDATE public.courses SET recommended_stage = ARRAY['mvp', 'early_growth']
WHERE title = 'Digital Marketing' AND cardinality(recommended_stage) = 0;

UPDATE public.courses SET recommended_stage = ARRAY['validation', 'mvp', 'early_growth']
WHERE title = 'Financial Literacy' AND cardinality(recommended_stage) = 0;

UPDATE public.courses SET recommended_stage = ARRAY['mvp', 'early_growth', 'scaling']
WHERE title = 'Pitching and Investor Readiness' AND cardinality(recommended_stage) = 0;

UPDATE public.courses SET recommended_stage = ARRAY['validation', 'mvp']
WHERE title = 'IP Awareness' AND cardinality(recommended_stage) = 0;

-- Relevant throughout, so tagged for every stage rather than left empty.
UPDATE public.courses SET recommended_stage = ARRAY['idea', 'validation', 'mvp', 'early_growth', 'scaling']
WHERE title = 'Responsible and Inclusive Entrepreneurship' AND cardinality(recommended_stage) = 0;

-- Anything still untagged (including courses added since) defaults to the two
-- earliest stages rather than staying invisible to every stage filter.
UPDATE public.courses
SET recommended_stage = ARRAY['idea', 'validation']
WHERE cardinality(recommended_stage) = 0 AND is_published;
