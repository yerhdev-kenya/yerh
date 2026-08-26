-- ============================================================================
-- 32. EVENT CHECK-IN (EVT-004) + ATTENDANCE INTEGRITY (J5)
--
-- Attendance had the same defect the course quiz had until 20260824165545:
-- the participant's own client wrote it.
--
--     supabase.from('event_registrations')
--       .update({ attended: true, checkin_time: ... })
--       .eq('event_id', id).eq('user_id', me)
--
-- `event_registrations_update_own_or_organizer_or_admin` allowed it, and
-- issue_event_certificate() checked only that flag plus certificate_eligible.
-- So a registered no-show could mint a real, QR-verifiable bootcamp
-- certificate from the browser console without attending anything.
--
-- This makes check-in a server-verified act. The organiser displays a code
-- that changes every minute; the participant submits it; the database decides.
--
-- WHY A DERIVED CODE RATHER THAN A TOKEN TABLE: the code is an HMAC of the
-- 60-second window under a per-event secret, so rotation needs no writes, no
-- cleanup job and no polling contention — the organiser screen simply asks for
-- the current one. pgcrypto is already installed (hmac, gen_random_bytes).
--
-- WHY THE SECRET LIVES IN ITS OWN TABLE: `events` is world-readable
-- (events_select_published_or_own_or_admin covers anon), so a secret column
-- would be handed out by every existing `select('*')`. Revoking the column
-- instead makes those selects fail outright. A separate table with no policies
-- at all is reachable only from SECURITY DEFINER functions — the same
-- deliberate absence used for quiz_attempts' write policies.
-- ============================================================================

CREATE TABLE public.event_checkin_secrets (
  event_id UUID PRIMARY KEY REFERENCES public.events(id) ON DELETE CASCADE,
  secret TEXT NOT NULL DEFAULT encode(gen_random_bytes(32), 'hex'),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

ALTER TABLE public.event_checkin_secrets ENABLE ROW LEVEL SECURITY;

-- No policies, by design. Nothing client-side may read this, ever.
COMMENT ON TABLE public.event_checkin_secrets IS
  'Per-event HMAC secret behind the rotating check-in code. Intentionally has NO RLS policies: readable only from SECURITY DEFINER functions. Never expose it through the API.';

-- Every event needs one; give the existing rows theirs.
INSERT INTO public.event_checkin_secrets (event_id)
SELECT id FROM public.events
ON CONFLICT (event_id) DO NOTHING;

CREATE OR REPLACE FUNCTION public.ensure_event_checkin_secret()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.event_checkin_secrets (event_id)
  VALUES (NEW.id)
  ON CONFLICT (event_id) DO NOTHING;
  RETURN NULL;
END;
$$;

CREATE TRIGGER trg_ensure_event_checkin_secret
  AFTER INSERT ON public.events
  FOR EACH ROW EXECUTE FUNCTION public.ensure_event_checkin_secret();

-- ----------------------------------------------------------------------------
-- Code derivation.
--
-- Six digits from an HMAC of the window number. The parenthesisation is
-- load-bearing: `&` binds looser than `%` in Postgres, so without the explicit
-- brackets around the mask this returns a different number than intended.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.event_checkin_code_for_window(p_event_id UUID, p_window BIGINT)
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT lpad(
    (
      (
        (
          ('x' || substr(encode(hmac(p_window::text, s.secret, 'sha256'), 'hex'), 1, 8))::bit(32)::bigint
        ) & 2147483647
      ) % 1000000
    )::text, 6, '0')
  FROM public.event_checkin_secrets s
  WHERE s.event_id = p_event_id;
$$;

REVOKE EXECUTE ON FUNCTION public.event_checkin_code_for_window(UUID, BIGINT) FROM anon, authenticated;

-- ----------------------------------------------------------------------------
-- Organiser-facing: what code is on screen right now, and for how much longer.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.event_checkin_code(p_event_id UUID)
RETURNS TABLE (code TEXT, expires_in_seconds INTEGER)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_window BIGINT;
BEGIN
  IF NOT (
    public.is_admin()
    OR public.has_permission('evt:attendance_track')
    OR EXISTS (SELECT 1 FROM public.events e WHERE e.id = p_event_id AND e.created_by = auth.uid())
  ) THEN
    RAISE EXCEPTION 'not authorized to run check-in for this event';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.events WHERE id = p_event_id) THEN
    RAISE EXCEPTION 'event not found';
  END IF;

  v_window := floor(extract(epoch FROM NOW()) / 60)::BIGINT;

  RETURN QUERY
  SELECT
    public.event_checkin_code_for_window(p_event_id, v_window),
    (60 - (floor(extract(epoch FROM NOW()))::BIGINT % 60))::INTEGER;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.event_checkin_code(UUID) FROM anon;

-- ----------------------------------------------------------------------------
-- Participant-facing: the only way attendance gets recorded by a participant.
--
-- Accepts the current or previous window, so a code read aloud or scanned on
-- the boundary still works (~2 minutes of validity) without widening the
-- window itself.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.check_in_with_token(p_event_id UUID, p_code TEXT)
RETURNS TABLE (checked_in_at TIMESTAMP WITH TIME ZONE, event_title TEXT)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_event public.events;
  v_reg public.event_registrations;
  v_window BIGINT;
  v_code TEXT;
  v_now TIMESTAMP WITH TIME ZONE := TIMEZONE('utc'::text, NOW());
BEGIN
  v_code := regexp_replace(COALESCE(p_code, ''), '\s', '', 'g');
  IF v_code !~ '^[0-9]{6}$' THEN
    RAISE EXCEPTION 'that check-in code is not valid';
  END IF;

  SELECT * INTO v_event FROM public.events WHERE id = p_event_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'event not found';
  END IF;

  SELECT * INTO v_reg FROM public.event_registrations
   WHERE event_id = p_event_id AND user_id = auth.uid();
  IF NOT FOUND THEN
    RAISE EXCEPTION 'register for this event before checking in';
  END IF;

  IF v_reg.checkin_time IS NOT NULL THEN
    RAISE EXCEPTION 'you are already checked in';
  END IF;

  -- Doors open half an hour early and close two hours after the end, so late
  -- arrivals and overrunning sessions still work.
  IF v_now < v_event.start_time - INTERVAL '30 minutes' THEN
    RAISE EXCEPTION 'check-in has not opened yet';
  END IF;
  IF v_now > v_event.end_time + INTERVAL '2 hours' THEN
    RAISE EXCEPTION 'check-in for this event has closed';
  END IF;

  v_window := floor(extract(epoch FROM NOW()) / 60)::BIGINT;

  IF v_code <> public.event_checkin_code_for_window(p_event_id, v_window)
     AND v_code <> public.event_checkin_code_for_window(p_event_id, v_window - 1)
  THEN
    RAISE EXCEPTION 'that code has expired — ask for the current one';
  END IF;

  UPDATE public.event_registrations
     SET attended = TRUE, checkin_time = v_now
   WHERE id = v_reg.id;

  RETURN QUERY SELECT v_now, v_event.title;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.check_in_with_token(UUID, TEXT) FROM anon;

COMMENT ON FUNCTION public.check_in_with_token(UUID, TEXT) IS
  'Records a participant''s attendance against a rotating per-event code. The only path by which a participant can set event_registrations.attended.';

-- ----------------------------------------------------------------------------
-- Take attendance out of the participant's hands.
--
-- Organisers and admins keep the manual roster toggle on
-- /admin/events/:id/attendance — indispensable for anyone without a phone.
-- Participants keep INSERT (registering) and DELETE (cancelling) on their own
-- row; only UPDATE moves.
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "event_registrations_update_own_or_organizer_or_admin" ON public.event_registrations;
CREATE POLICY "event_registrations_update_organizer_or_admin" ON public.event_registrations
  FOR UPDATE USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.events e
      WHERE e.id = event_registrations.event_id AND e.created_by = auth.uid()
    )
  )
  WITH CHECK (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.events e
      WHERE e.id = event_registrations.event_id AND e.created_by = auth.uid()
    )
  );

-- ----------------------------------------------------------------------------
-- Defence in depth on issuance: require an actual check-in record, not just
-- the boolean. Mirrors what issue_course_certificate() now does.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.issue_event_certificate(p_event_id UUID)
RETURNS public.certificates
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_reg public.event_registrations;
  v_event public.events;
  v_cert public.certificates;
  v_cert_number TEXT;
BEGIN
  SELECT * INTO v_reg FROM public.event_registrations
   WHERE event_id = p_event_id AND user_id = auth.uid();
  IF NOT FOUND OR NOT v_reg.attended THEN
    RAISE EXCEPTION 'attendance not confirmed for this event';
  END IF;

  IF v_reg.checkin_time IS NULL THEN
    RAISE EXCEPTION 'attendance not confirmed for this event';
  END IF;

  SELECT * INTO v_event FROM public.events WHERE id = p_event_id;
  IF NOT v_event.certificate_eligible THEN
    RAISE EXCEPTION 'this event does not issue certificates';
  END IF;

  SELECT * INTO v_cert FROM public.certificates
   WHERE user_id = auth.uid() AND certificate_type = 'bootcamp' AND reference_id = p_event_id;
  IF FOUND THEN
    RETURN v_cert;
  END IF;

  v_cert_number := 'YERH-EVT-' || to_char(TIMEZONE('utc', NOW()), 'YYYYMM') || '-' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 6));

  INSERT INTO public.certificates (certificate_number, user_id, certificate_type, reference_id, verification_url)
  VALUES (v_cert_number, auth.uid(), 'bootcamp', p_event_id, '/verify/' || v_cert_number)
  RETURNING * INTO v_cert;

  PERFORM public.log_audit('certificate_issued', 'certificate', v_cert.id, jsonb_build_object('certificate_type', 'bootcamp', 'reference_id', p_event_id));

  INSERT INTO public.notifications (user_id, type, title, body, link_path)
  VALUES (auth.uid(), 'certificate_issued', 'Certificate issued', format('Your certificate for "%s" is ready to download.', v_event.title), '/certificates/' || v_cert.id);

  RETURN v_cert;
END;
$$;
