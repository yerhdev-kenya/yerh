-- ============================================================================
-- Migration: Reset Incubation Progress & Stephen Macharia Clean Slate
--
-- 1. Provides a callable RPC `reset_incubation_progress(p_venture_id UUID)`
--    callable by venture owners and admins to clear milestone submissions and
--    goals so an incubation journey can start afresh from Stage 1.
-- 2. Directly resets the incubation progress for Stephen Macharia:
--    User ID: 73d77d84-4b52-450b-b95f-0e629e5c9c1e
--    Venture ID: ce888bc3-a407-4f73-a9a5-7177bec20235 ('Tailor center')
-- ============================================================================

-- 1. RPC to cleanly reset incubation progress
CREATE OR REPLACE FUNCTION public.reset_incubation_progress(p_venture_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_owner_id UUID;
BEGIN
  -- Verify venture exists and caller has authority (owner or admin)
  SELECT owner_id INTO v_owner_id FROM public.ventures WHERE id = p_venture_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Venture not found: %', p_venture_id;
  END IF;

  IF auth.uid() <> v_owner_id AND NOT public.is_admin() THEN
    RAISE EXCEPTION 'Not authorized to reset incubation progress for this venture';
  END IF;

  -- Remove all incubation milestone submissions for this venture
  DELETE FROM public.incubation_submissions
   WHERE venture_id = p_venture_id;

  -- Clear serialized incubation goals and submissions from mentorship_matches
  UPDATE public.mentorship_matches
     SET goals = NULL
   WHERE (venture_id = p_venture_id OR mentee_id = v_owner_id)
     AND pathway = 'virtual_incubation';

END;
$$;

REVOKE EXECUTE ON FUNCTION public.reset_incubation_progress(UUID) FROM anon;
GRANT EXECUTE ON FUNCTION public.reset_incubation_progress(UUID) TO authenticated;

COMMENT ON FUNCTION public.reset_incubation_progress(UUID) IS
  'Resets all incubation submissions and match goals for a venture so the entrepreneur can restart from Stage 1. Callable by the venture owner or an admin.';

-- 2. Direct reset for Stephen Macharia
DELETE FROM public.incubation_submissions
 WHERE venture_id = 'ce888bc3-a407-4f73-a9a5-7177bec20235';

UPDATE public.mentorship_matches
   SET goals = NULL
 WHERE (venture_id = 'ce888bc3-a407-4f73-a9a5-7177bec20235' OR mentee_id = '73d77d84-4b52-450b-b95f-0e629e5c9c1e')
   AND pathway = 'virtual_incubation';
