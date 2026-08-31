-- ============================================================================
-- 25. ASSESSMENT OWNERSHIP: course control to admin, validation to mentors
--
-- The 9-to-6 role consolidation (20260819090000) gave content_manager the union
-- of the retired trainer_facilitator, moderator and me_officer permissions.
-- That handed a content editor three things that do not belong to the job:
--
--   lms:course_manage      - create/edit courses, i.e. decide what learners take
--   lms:assessment_grade   - in practice, authoring quiz answers and pass marks
--   lms:certificate_issue  - issue certificates off the back of those marks
--
-- Course quizzes are auto-scored against `quizzes.pass_mark`; there is no human
-- marking step. So "grading" here really means *setting the questions, the
-- correct answers and the pass mark* - which lives in the admin course editor,
-- behind lms:course_manage. Revoking that one permission removes both the
-- course-selection power and the de facto grading power in a single move.
--
-- The genuine human assessment in this platform is a mentor signing off an
-- incubation milestone. Mentors were granted inc:milestone_validate from day
-- one, and incubation_submissions carries `mentor_notes` and `validated_at`
-- for exactly that - but the RLS only ever allowed the venture owner or an
-- admin to UPDATE, so no mentor could actually validate anything. That is
-- fixed below too; the permission has been decorative until now.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Take course and assessment control off content_manager.
--    Left in place: lms:course_view (they still need to see the catalogue),
--    and everything editorial, event and moderation related.
-- ----------------------------------------------------------------------------
DELETE FROM public.role_permissions rp
USING public.roles r, public.permissions p
WHERE rp.role_id = r.id
  AND rp.permission_id = p.id
  AND r.name = 'content_manager'
  AND p.name IN ('lms:course_manage', 'lms:assessment_grade', 'lms:certificate_issue');

-- ----------------------------------------------------------------------------
-- 2. Give assessment grading to mentors, where the SRS puts it.
-- ----------------------------------------------------------------------------
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM public.roles r
JOIN public.permissions p ON p.name = 'lms:assessment_grade'
WHERE r.name = 'mentor'
ON CONFLICT DO NOTHING;

-- ----------------------------------------------------------------------------
-- 3. Let a mentor reach the ventures they are actually matched to.
--
-- SECURITY DEFINER so the policy can read mentorship_matches without the
-- caller needing their own SELECT rights on it, and to avoid the policy
-- recursing through another RLS-protected table.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_mentor_for_venture(p_venture_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.mentorship_matches m
    WHERE m.venture_id = p_venture_id
      AND m.mentor_id = auth.uid()
      AND m.status IN ('active', 'completed')
  );
$$;

REVOKE EXECUTE ON FUNCTION public.is_mentor_for_venture(UUID) FROM anon;

-- ----------------------------------------------------------------------------
-- 4. Mentors can now read and validate their mentees' milestone submissions.
--    The venture owner keeps their own access; admins keep theirs.
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "incubation_submissions_select_via_venture_owner" ON public.incubation_submissions;
CREATE POLICY "incubation_submissions_select_owner_mentor_or_admin" ON public.incubation_submissions
  FOR SELECT USING (
    public.is_admin()
    OR public.is_mentor_for_venture(venture_id)
    OR EXISTS (
      SELECT 1 FROM public.ventures v
      WHERE v.id = incubation_submissions.venture_id AND v.owner_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "incubation_submissions_update_via_venture_owner_or_admin" ON public.incubation_submissions;
CREATE POLICY "incubation_submissions_update_owner_mentor_or_admin" ON public.incubation_submissions
  FOR UPDATE USING (
    public.is_admin()
    OR public.is_mentor_for_venture(venture_id)
    OR EXISTS (
      SELECT 1 FROM public.ventures v
      WHERE v.id = incubation_submissions.venture_id AND v.owner_id = auth.uid()
    )
  )
  WITH CHECK (
    public.is_admin()
    OR public.is_mentor_for_venture(venture_id)
    OR EXISTS (
      SELECT 1 FROM public.ventures v
      WHERE v.id = incubation_submissions.venture_id AND v.owner_id = auth.uid()
    )
  );
