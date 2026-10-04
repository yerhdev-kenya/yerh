-- ============================================================================
-- Mentorship Phase B: Target Match Lifecycle & Mentor Acknowledgement
--
-- Implements:
--   B1. Status check widening:
--       'requested', 'assigned', 'declined', 'active', 'paused', 'completed',
--       'cancelled', 'reassigned', 'waitlisted', 'needs_more_info',
--       plus backward-compatible 'pending' and 'terminated'.
--   B2. Extended match tracking columns on mentorship_matches:
--       requested_by, assigned_by, assigned_at, acknowledged_at, declined_reason,
--       ended_reason, source, goals_summary, started_at, ended_at.
--   B3. match_status_history table & RLS:
--       Audit log for every status transition.
--   B4. transition_match() RPC:
--       Atomic, validated server-side transition with role checks, status history
--       logging, and notification dispatch.
--   B5. Backfill:
--       Existing active matches set acknowledged_at = created_at, started_at = created_at,
--       and backfilled into match_status_history.
--
-- Rollback notes:
--   DROP FUNCTION IF EXISTS public.transition_match(UUID, TEXT, TEXT);
--   DROP TABLE IF EXISTS public.match_status_history;
--   ALTER TABLE public.mentorship_matches DROP COLUMN IF EXISTS requested_by, ...;
--   RESTORE previous check constraint on mentorship_matches(status).
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Status Check Widening on mentorship_matches
-- ----------------------------------------------------------------------------
ALTER TABLE public.mentorship_matches
  DROP CONSTRAINT IF EXISTS mentorship_matches_status_check;

ALTER TABLE public.mentorship_matches
  ADD CONSTRAINT mentorship_matches_status_check
  CHECK (status IN (
    'requested',
    'assigned',
    'declined',
    'active',
    'paused',
    'completed',
    'cancelled',
    'reassigned',
    'waitlisted',
    'needs_more_info',
    'pending',
    'terminated'
  ));

-- ----------------------------------------------------------------------------
-- 2. Extended match tracking columns on mentorship_matches
-- ----------------------------------------------------------------------------
ALTER TABLE public.mentorship_matches
  ADD COLUMN IF NOT EXISTS requested_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS assigned_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS assigned_at TIMESTAMP WITH TIME ZONE,
  ADD COLUMN IF NOT EXISTS acknowledged_at TIMESTAMP WITH TIME ZONE,
  ADD COLUMN IF NOT EXISTS declined_reason TEXT,
  ADD COLUMN IF NOT EXISTS ended_reason TEXT,
  ADD COLUMN IF NOT EXISTS source TEXT DEFAULT 'entrepreneur_request',
  ADD COLUMN IF NOT EXISTS goals_summary TEXT,
  ADD COLUMN IF NOT EXISTS started_at TIMESTAMP WITH TIME ZONE,
  ADD COLUMN IF NOT EXISTS ended_at TIMESTAMP WITH TIME ZONE;

-- ----------------------------------------------------------------------------
-- 3. Audit table: match_status_history
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.match_status_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id UUID REFERENCES public.mentorship_matches(id) ON DELETE CASCADE NOT NULL,
  from_status TEXT,
  to_status TEXT NOT NULL,
  changed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  reason TEXT,
  source TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_match_status_history_match ON public.match_status_history(match_id);

ALTER TABLE public.match_status_history ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "match_status_history_select_participants_or_admin" ON public.match_status_history;
CREATE POLICY "match_status_history_select_participants_or_admin" ON public.match_status_history
  FOR SELECT USING (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.mentorship_matches m
      WHERE m.id = match_status_history.match_id
        AND (m.mentor_id = auth.uid() OR m.mentee_id = auth.uid())
    )
  );

DROP POLICY IF EXISTS "match_status_history_insert_admin" ON public.match_status_history;
CREATE POLICY "match_status_history_insert_admin" ON public.match_status_history
  FOR INSERT WITH CHECK (public.is_admin());

-- ----------------------------------------------------------------------------
-- 4. Atomic Transition RPC: transition_match
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.transition_match(
  p_match_id UUID,
  p_to_status TEXT,
  p_reason TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_match RECORD;
  v_caller UUID;
  v_is_admin BOOLEAN;
  v_is_mentor BOOLEAN;
  v_is_mentee BOOLEAN;
  v_mentor_name TEXT;
  v_founder_name TEXT;
  v_venture_name TEXT;
BEGIN
  v_caller := auth.uid();
  IF v_caller IS NULL THEN
    RAISE EXCEPTION 'transition_match requires an authenticated caller';
  END IF;

  SELECT m.*, 
         v.business_name AS v_business_name,
         p_mentor.full_name AS v_mentor_name,
         p_mentee.full_name AS v_mentee_name
    INTO v_match
    FROM public.mentorship_matches m
    LEFT JOIN public.ventures v ON v.id = m.venture_id
    LEFT JOIN public.profiles p_mentor ON p_mentor.id = m.mentor_id
    LEFT JOIN public.profiles p_mentee ON p_mentee.id = m.mentee_id
   WHERE m.id = p_match_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'match % not found', p_match_id;
  END IF;

  -- Idempotency check: if already in the target status, return cleanly without duplicate actions
  IF v_match.status = p_to_status THEN
    RETURN jsonb_build_object('success', true, 'match_id', p_match_id, 'status', v_match.status, 'unchanged', true);
  END IF;

  v_is_admin := public.is_admin();
  v_is_mentor := (v_match.mentor_id IS NOT NULL AND v_match.mentor_id = v_caller);
  v_is_mentee := (v_match.mentee_id = v_caller);

  -- Role authorization and transition matrix validation
  IF NOT v_is_admin THEN
    IF v_is_mentor THEN
      -- Mentor can accept assigned match -> active
      -- Mentor can decline assigned match -> declined
      -- Mentor can pause active match -> paused
      -- Mentor can complete active match -> completed
      -- Mentor can cancel active/assigned match -> cancelled
      IF v_match.status IN ('assigned', 'pending') AND p_to_status = 'active' THEN
        -- Accept
        NULL;
      ELSIF v_match.status IN ('assigned', 'pending') AND p_to_status = 'declined' THEN
        -- Decline
        NULL;
      ELSIF v_match.status = 'active' AND p_to_status IN ('paused', 'completed', 'cancelled') THEN
        NULL;
      ELSIF v_match.status = 'paused' AND p_to_status = 'active' THEN
        NULL;
      ELSE
        RAISE EXCEPTION 'Unauthorized or invalid status transition for mentor from % to %', v_match.status, p_to_status;
      END IF;
    ELSIF v_is_mentee THEN
      -- Mentee can cancel/terminate their pending/requested, assigned, or active match
      IF p_to_status IN ('cancelled', 'terminated') AND v_match.status IN ('pending', 'requested', 'assigned', 'active') THEN
        NULL;
      ELSE
        RAISE EXCEPTION 'Unauthorized or invalid status transition for mentee from % to %', v_match.status, p_to_status;
      END IF;
    ELSE
      RAISE EXCEPTION 'Not a participant or admin for this match';
    END IF;
  END IF;

  -- Execute state transition updates
  UPDATE public.mentorship_matches
     SET status = p_to_status,
         assigned_at = CASE WHEN p_to_status = 'assigned' THEN COALESCE(assigned_at, NOW()) ELSE assigned_at END,
         assigned_by = CASE WHEN p_to_status = 'assigned' THEN COALESCE(assigned_by, v_caller) ELSE assigned_by END,
         acknowledged_at = CASE WHEN p_to_status = 'active' THEN COALESCE(acknowledged_at, NOW()) ELSE acknowledged_at END,
         started_at = CASE WHEN p_to_status = 'active' THEN COALESCE(started_at, NOW()) ELSE started_at END,
         declined_reason = CASE WHEN p_to_status = 'declined' THEN COALESCE(p_reason, declined_reason) ELSE declined_reason END,
         ended_reason = CASE WHEN p_to_status IN ('cancelled', 'completed', 'terminated') THEN COALESCE(p_reason, ended_reason) ELSE ended_reason END,
         ended_at = CASE WHEN p_to_status IN ('cancelled', 'completed', 'terminated', 'declined') THEN NOW() ELSE ended_at END
   WHERE id = p_match_id;

  -- Log to match_status_history
  INSERT INTO public.match_status_history (
    match_id,
    from_status,
    to_status,
    changed_by,
    reason,
    source
  ) VALUES (
    p_match_id,
    v_match.status,
    p_to_status,
    v_caller,
    p_reason,
    CASE WHEN v_is_admin THEN 'admin' WHEN v_is_mentor THEN 'mentor' ELSE 'mentee' END
  );

  v_mentor_name := COALESCE(v_match.v_mentor_name, 'Expert Mentor');
  v_founder_name := COALESCE(v_match.v_mentee_name, 'Founder');
  v_venture_name := COALESCE(v_match.v_business_name, 'Venture');

  -- Notification Dispatches
  IF p_to_status = 'assigned' THEN
    -- Notify mentee: matched, awaiting mentor confirmation
    PERFORM public.notify(
      v_match.mentee_id,
      'mentorship',
      'Mentor Matched — Awaiting Confirmation',
      'You have been matched with ' || v_mentor_name || '. Your mentor has been notified to confirm acceptance.',
      '/mentorship'
    );
    -- Notify mentor: new assignment
    IF v_match.mentor_id IS NOT NULL THEN
      PERFORM public.notify(
        v_match.mentor_id,
        'mentorship',
        'New Mentee Assigned: Action Required',
        'You have been matched with ' || v_founder_name || ' (' || v_venture_name || '). Please accept or decline this request in your dashboard.',
        '/mentor'
      );
    END IF;
  ELSIF p_to_status = 'active' THEN
    -- Notify mentee: accepted, workspace unlocked
    PERFORM public.notify(
      v_match.mentee_id,
      'mentorship',
      'Mentorship Confirmed!',
      v_mentor_name || ' has accepted to mentor you. Your mentorship workspace is now open.',
      '/mentorship'
    );
    -- Notify mentor
    IF v_match.mentor_id IS NOT NULL THEN
      PERFORM public.notify(
        v_match.mentor_id,
        'mentorship',
        'Mentorship Active',
        'You have accepted mentoring for ' || v_founder_name || ' (' || v_venture_name || ').',
        '/mentor'
      );
    END IF;
  ELSIF p_to_status = 'declined' THEN
    -- Notify mentee: finding another mentor
    PERFORM public.notify(
      v_match.mentee_id,
      'mentorship',
      'Mentorship Update',
      'We are currently finding another expert mentor to guide you on your journey.',
      '/mentorship'
    );
    -- Fan out notification to admins
    PERFORM public.notify(
      ur.user_id,
      'mentorship',
      'Mentor Declined Match',
      v_mentor_name || ' declined matching for ' || v_founder_name || ' (' || v_venture_name || '). Reason: ' || COALESCE(p_reason, 'No reason provided') || '. Reassignment required.',
      '/admin/mentorship'
    )
    FROM public.user_roles ur
    JOIN public.roles r ON r.id = ur.role_id
    WHERE r.name IN ('platform_admin', 'admin');
  END IF;

  RETURN jsonb_build_object(
    'success', true,
    'match_id', p_match_id,
    'from_status', v_match.status,
    'to_status', p_to_status
  );
END;
$$;

REVOKE EXECUTE ON FUNCTION public.transition_match(UUID, TEXT, TEXT) FROM anon;
GRANT EXECUTE ON FUNCTION public.transition_match(UUID, TEXT, TEXT) TO authenticated;

-- ----------------------------------------------------------------------------
-- 5. Backfill existing active matches
-- ----------------------------------------------------------------------------
UPDATE public.mentorship_matches
   SET acknowledged_at = COALESCE(acknowledged_at, created_at),
       started_at = COALESCE(started_at, created_at)
 WHERE status = 'active';

INSERT INTO public.match_status_history (
  match_id,
  from_status,
  to_status,
  changed_by,
  reason,
  source
)
SELECT m.id,
       'pending',
       'active',
       m.mentor_id,
       'Legacy active match backfill',
       'backfill'
  FROM public.mentorship_matches m
 WHERE m.status = 'active'
   AND NOT EXISTS (
     SELECT 1 FROM public.match_status_history h WHERE h.match_id = m.id
   );
