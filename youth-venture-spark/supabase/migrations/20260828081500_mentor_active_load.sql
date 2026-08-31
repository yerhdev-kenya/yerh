-- ============================================================================
-- MENTOR CAPACITY: make the platform's stated promise ("you set how many
-- mentees you can take... you will not be assigned past your stated limit
-- without your say-so") visible where the decision actually gets made,
-- instead of a number nobody checks.
--
-- This does NOT hard-block a mentor from accepting past their stated
-- capacity — the promise is "not without your say-so", meaning the mentor
-- keeps final judgment. What was missing was ever telling them (or the
-- founder requesting them) how full they already are. That's a UI problem
-- fed by data that didn't exist anywhere queryable — this view is that data.
--
-- A mentor's active mentee count carries no sensitive information (it's a
-- number, shown next to a stated capacity that's already public on the
-- mentor directory), so this view intentionally reads across all of
-- mentorship_matches regardless of the caller's own RLS visibility into
-- individual match rows - same reasoning as any other aggregate-only view.
-- ============================================================================
CREATE OR REPLACE VIEW public.mentor_active_load AS
SELECT mentor_id, count(*) AS active_count
FROM public.mentorship_matches
WHERE status = 'active'
GROUP BY mentor_id;

GRANT SELECT ON public.mentor_active_load TO anon, authenticated;
