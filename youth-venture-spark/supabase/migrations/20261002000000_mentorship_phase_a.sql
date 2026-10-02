-- ============================================================================
-- Mentorship Phase A: Security and safe fixes
--
-- Implements:
--   FIX-4: Separate read vs write RLS on incubation_submissions for mentors.
--          is_mentor_for_venture now covers active+completed (read history).
--          New is_active_mentor_for_venture covers active only (write/validate).
--
--   FIX-2: admin_note_history table — notes are archived on resubmission,
--          never silently overwritten. RPC resubmit_incubation_application
--          archives the current note then resets status to pending.
--
--   ONE-MENTOR RULE: Partial unique index prevents an entrepreneur from
--          having two simultaneous open incubation matches (product decision:
--          one entrepreneur = one mentor at a time).
--
-- Rollback notes:
--   DROP INDEX uidx_one_active_incubation_per_mentee;
--   DROP TABLE public.admin_note_history;
--   DROP FUNCTION public.resubmit_incubation_application(UUID);
--   DROP FUNCTION public.is_active_mentor_for_venture(UUID);
--   Restore UPDATE policy from 20260819095000 (is_mentor_for_venture).
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. admin_note_history — preserves admin feedback across resubmissions
-- ----------------------------------------------------------------------------
CREATE TABLE public.admin_note_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id UUID REFERENCES public.mentorship_matches(id) ON DELETE CASCADE NOT NULL,
  note TEXT NOT NULL,
  written_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  superseded_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

CREATE INDEX idx_admin_note_history_match ON public.admin_note_history(match_id);

ALTER TABLE public.admin_note_history ENABLE ROW LEVEL SECURITY;

-- Mentee can see their own note history (so they can reference past feedback).
-- Admin sees all. Mentors do NOT see note history (admin-to-mentee channel).
CREATE POLICY "admin_note_history_select_mentee_or_admin" ON public.admin_note_history
  FOR SELECT USING (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.mentorship_matches m
      WHERE m.id = admin_note_history.match_id AND m.mentee_id = auth.uid()
    )
  );

-- Only written by the RPC below (SECURITY DEFINER). No direct client insert.
CREATE POLICY "admin_note_history_insert_admin" ON public.admin_note_history
  FOR INSERT WITH CHECK (public.is_admin());

COMMENT ON TABLE public.admin_note_history IS
  'Archived admin_notes from mentorship_matches, preserved each time an entrepreneur resubmits after needs_more_info. Written only by resubmit_incubation_application(). Never delete rows here — this is the audit trail.';

-- ----------------------------------------------------------------------------
-- 2a. is_mentor_for_venture — READ access (active + completed matches)
--     Mentors retain read access to a venture\'s submissions after the
--     programme completes, for reference and portfolio purposes.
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
    WHERE (
      m.venture_id = p_venture_id
      OR m.mentee_id = (SELECT owner_id FROM public.ventures WHERE id = p_venture_id)
    )
    AND m.mentor_id = auth.uid()
    AND m.status IN ('active', 'completed')
  );
$$;

-- ----------------------------------------------------------------------------
-- 2b. is_active_mentor_for_venture — WRITE access (active matches only)
--     A mentor can only validate/update milestone submissions while the
--     match is live. Pending (placeholder), terminated, waitlisted, and
--     completed matches do not grant write access.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_active_mentor_for_venture(p_venture_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.mentorship_matches m
    WHERE (
      m.venture_id = p_venture_id
      OR m.mentee_id = (SELECT owner_id FROM public.ventures WHERE id = p_venture_id)
    )
    AND m.mentor_id = auth.uid()
    AND m.status = 'active'
  );
$$;

REVOKE EXECUTE ON FUNCTION public.is_active_mentor_for_venture(UUID) FROM anon;

COMMENT ON FUNCTION public.is_active_mentor_for_venture(UUID) IS
  'Returns true only if the caller is the assigned mentor AND the match is currently active. Used in UPDATE RLS on incubation_submissions to prevent validation after match ends or while still pending.';

-- ----------------------------------------------------------------------------
-- 2c. Update the UPDATE policy on incubation_submissions to use the stricter
--     is_active_mentor_for_venture (write) instead of is_mentor_for_venture (read).
--     SELECT policy stays as is_mentor_for_venture (active + completed).
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "incubation_submissions_update_owner_mentor_or_admin" ON public.incubation_submissions;

CREATE POLICY "incubation_submissions_update_owner_mentor_or_admin" ON public.incubation_submissions
  FOR UPDATE USING (
    public.is_admin()
    OR public.is_active_mentor_for_venture(venture_id)
    OR EXISTS (
      SELECT 1 FROM public.ventures v
      WHERE v.id = incubation_submissions.venture_id AND v.owner_id = auth.uid()
    )
  )
  WITH CHECK (
    public.is_admin()
    OR public.is_active_mentor_for_venture(venture_id)
    OR EXISTS (
      SELECT 1 FROM public.ventures v
      WHERE v.id = incubation_submissions.venture_id AND v.owner_id = auth.uid()
    )
  );

-- ----------------------------------------------------------------------------
-- 3. One-mentor rule: prevent simultaneous open incubation matches per entrepreneur.
--    A partial unique index on (mentee_id, pathway) where the match is still open.
--    Terminated/completed matches do not block a fresh start.
-- ----------------------------------------------------------------------------
CREATE UNIQUE INDEX IF NOT EXISTS uidx_one_active_incubation_per_mentee
  ON public.mentorship_matches (mentee_id, pathway)
  WHERE pathway = 'virtual_incubation'
    AND status IN ('pending', 'active', 'waitlisted', 'needs_more_info');

-- ----------------------------------------------------------------------------
-- 4. resubmit_incubation_application RPC
--    Archives the current admin_notes into admin_note_history, then resets
--    the match status to pending and clears the active note.
--    Called by the entrepreneur; validates ownership and current status.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.resubmit_incubation_application(p_match_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_match RECORD;
BEGIN
  SELECT id, mentee_id, status, admin_notes
    INTO v_match
    FROM public.mentorship_matches
   WHERE id = p_match_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'match not found';
  END IF;

  IF v_match.mentee_id <> auth.uid() THEN
    RAISE EXCEPTION 'not authorized — only the applicant can resubmit';
  END IF;

  IF v_match.status <> 'needs_more_info' THEN
    RAISE EXCEPTION 'match is not awaiting more information (current status: %)', v_match.status;
  END IF;

  -- Archive the current note so it is never lost.
  IF v_match.admin_notes IS NOT NULL AND btrim(v_match.admin_notes) <> '' THEN
    INSERT INTO public.admin_note_history (match_id, note, written_by, superseded_at)
    VALUES (p_match_id, v_match.admin_notes, NULL, NOW());
  END IF;

  -- Reset status and clear the active note.
  UPDATE public.mentorship_matches
     SET status = 'pending',
         admin_notes = NULL
   WHERE id = p_match_id;

  -- Notify admins so they know the resubmission arrived.
  PERFORM public.notify(
    ur.user_id,
    'incubation_resubmission',
    'Incubation application resubmitted',
    'An applicant has resubmitted their incubation application after providing more information.',
    '/admin/mentorship'
  )
  FROM public.user_roles ur
  JOIN public.roles r ON r.id = ur.role_id
  WHERE r.name IN ('platform_admin', 'admin');

END;
$$;

REVOKE EXECUTE ON FUNCTION public.resubmit_incubation_application(UUID) FROM anon;
GRANT EXECUTE ON FUNCTION public.resubmit_incubation_application(UUID) TO authenticated;

COMMENT ON FUNCTION public.resubmit_incubation_application(UUID) IS
  'Entrepreneur-callable RPC. Archives the current admin_notes to admin_note_history, clears admin_notes, sets status=pending, and notifies admins. Validates that the caller is the mentee and the match is in needs_more_info status.';
