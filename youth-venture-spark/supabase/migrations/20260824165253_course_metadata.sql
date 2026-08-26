-- ============================================================================
-- 28. COURSE METADATA
--
-- `courses` has carried the bare minimum since 20260725101600: title,
-- description, cover image, pass mark, published flag. Everything a catalogue
-- normally sorts, filters and reassures on — how long it takes, how hard it
-- is, who teaches it, what you walk away able to do — did not exist, so the
-- course cards had nothing to show beyond a title and a pass mark.
--
-- Backfilled for the seeded catalogue in the same migration, following
-- 20260819094000_course_stages.sql — which exists precisely because
-- recommended_stage shipped empty and left the Education Hub filter looking
-- broken. New columns that nothing populates have a habit of staying empty.
--
-- Note `cohort_tag` is NOT added here: 20260818120200 already added it, but
-- nothing has ever written to it or read it. The admin course editor starts
-- authoring it in this change.
-- ============================================================================

ALTER TABLE public.courses
  ADD COLUMN summary TEXT,
  ADD COLUMN category TEXT,
  ADD COLUMN level TEXT CHECK (level IS NULL OR level IN ('beginner', 'intermediate', 'advanced')),
  ADD COLUMN estimated_minutes INTEGER CHECK (estimated_minutes IS NULL OR estimated_minutes > 0),
  ADD COLUMN instructor_name TEXT,
  ADD COLUMN instructor_title TEXT,
  ADD COLUMN learning_outcomes TEXT[] NOT NULL DEFAULT '{}',
  ADD COLUMN prerequisites TEXT;

COMMENT ON COLUMN public.courses.summary IS
  'One-line catalogue blurb. Distinct from `description`, which is the full about-this-course prose.';
COMMENT ON COLUMN public.courses.estimated_minutes IS
  'Author''s estimate of total time to complete, in minutes. Rendered as hours/minutes.';
COMMENT ON COLUMN public.courses.learning_outcomes IS
  'What a learner can do after finishing — rendered as a bulleted list on the course page.';

-- ----------------------------------------------------------------------------
-- Backfill the seeded catalogue (20260818120500). Guarded on IS NULL so a
-- course an admin has since edited by hand is never overwritten.
-- ----------------------------------------------------------------------------

UPDATE public.courses SET
  category = 'Entrepreneurship',
  level = 'beginner',
  estimated_minutes = 240,
  summary = 'Spot real opportunities and build the mindset to start.',
  learning_outcomes = ARRAY[
    'Recognise a problem worth building a business around',
    'Test an idea before committing money to it',
    'Describe your venture in a way other people understand'
  ]
WHERE title = 'Entrepreneurship Basics' AND category IS NULL;

UPDATE public.courses SET
  category = 'Business Planning',
  level = 'beginner',
  estimated_minutes = 180,
  summary = 'Map your whole venture onto a single page.',
  learning_outcomes = ARRAY[
    'Fill in all nine blocks of a Business Model Canvas',
    'Tell a value proposition apart from a feature list',
    'Spot which assumptions on your canvas are the risky ones'
  ]
WHERE title = 'Business Model Canvas' AND category IS NULL;

UPDATE public.courses SET
  category = 'Marketing & Sales',
  level = 'intermediate',
  estimated_minutes = 240,
  summary = 'Reach customers on a budget, and measure whether it worked.',
  learning_outcomes = ARRAY[
    'Define who you are targeting and where they already are',
    'Produce content on a small budget',
    'Read the numbers that show whether a channel is working'
  ]
WHERE title = 'Digital Marketing' AND category IS NULL;

UPDATE public.courses SET
  category = 'Finance',
  level = 'beginner',
  estimated_minutes = 300,
  summary = 'Price with confidence and keep books you can trust.',
  learning_outcomes = ARRAY[
    'Price a product so it actually covers its costs',
    'Keep books simple enough that you keep them',
    'See a cash shortfall coming before it arrives'
  ]
WHERE title = 'Financial Literacy' AND category IS NULL;

UPDATE public.courses SET
  category = 'Investment Readiness',
  level = 'intermediate',
  estimated_minutes = 300,
  summary = 'Build a pitch that survives an investor''s questions.',
  learning_outcomes = ARRAY[
    'Structure a deck that holds an investor''s attention',
    'Answer the questions investors reliably ask',
    'Judge honestly whether you are investment ready yet'
  ]
WHERE title = 'Pitching and Investor Readiness' AND category IS NULL;

UPDATE public.courses SET
  category = 'Legal & Compliance',
  level = 'beginner',
  estimated_minutes = 150,
  summary = 'Protect what you have built, and stay on the right side of the law.',
  learning_outcomes = ARRAY[
    'Tell trademarks, copyright and patents apart',
    'Know what your obligations are under the Data Protection Act',
    'Get the basic legal housekeeping of a young venture in order'
  ]
WHERE title = 'IP Awareness' AND category IS NULL;

UPDATE public.courses SET
  category = 'Entrepreneurship',
  level = 'beginner',
  estimated_minutes = 180,
  summary = 'Build a venture that is inclusive and sustainable by design.',
  learning_outcomes = ARRAY[
    'Design products that do not exclude people by accident',
    'Weigh the social and environmental cost of a business decision',
    'Explain your venture''s impact to a funder in their terms'
  ]
WHERE title = 'Responsible and Inclusive Entrepreneurship' AND category IS NULL;

-- Anything published but still untagged (courses added since the seed) gets a
-- neutral default rather than rendering a card with blank fields.
UPDATE public.courses
   SET category = COALESCE(category, 'Entrepreneurship'),
       level = COALESCE(level, 'beginner')
 WHERE is_published AND (category IS NULL OR level IS NULL);
