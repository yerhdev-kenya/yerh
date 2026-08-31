-- ============================================================================
-- 34. REPAIR: re-apply the J5 event migrations that never reached the remote DB
--
-- The live database is missing everything from three migrations:
--   20260824180000_event_metadata.sql     -> events.event_type, summary, venue…
--   20260824181000_event_checkin.sql      -> event_checkin_secrets + RPCs
--   20260824182000_admin_delete_event.sql -> admin_delete_event()
--
-- Symptoms in the app:
--   create event -> "Could not find the 'event_type' column of 'events'"
--   delete event -> "Could not find the function public.admin_delete_event"
--
-- Everything here is idempotent (IF NOT EXISTS / CREATE OR REPLACE), so it is
-- safe to run on a database where some of it already exists.
-- ============================================================================

-- gen_random_bytes() / hmac() live in pgcrypto. Some databases never had the
-- extension installed (the original check-in migration assumed it was).
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ---------------------------------------------------------------- metadata --
ALTER TABLE public.events
  ADD COLUMN IF NOT EXISTS event_type TEXT,
  ADD COLUMN IF NOT EXISTS summary TEXT,
  ADD COLUMN IF NOT EXISTS venue_name TEXT,
  ADD COLUMN IF NOT EXISTS venue_address TEXT,
  ADD COLUMN IF NOT EXISTS facilitator_name TEXT,
  ADD COLUMN IF NOT EXISTS facilitator_title TEXT,
  ADD COLUMN IF NOT EXISTS registration_deadline TIMESTAMP WITH TIME ZONE;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
     WHERE conrelid = 'public.events'::regclass AND conname = 'events_event_type_check'
  ) THEN
    ALTER TABLE public.events
      ADD CONSTRAINT events_event_type_check CHECK (
        event_type IS NULL OR event_type IN
          ('workshop', 'bootcamp', 'webinar', 'masterclass', 'summit', 'exhibition')
      );
  END IF;
END $$;

COMMENT ON COLUMN public.events.event_type IS
  'Convening format. Drives listing copy and, later, the EVT-009 summit/exhibition pages.';
COMMENT ON COLUMN public.events.summary IS
  'One-line blurb for the event card. `description` remains the full prose.';
COMMENT ON COLUMN public.events.venue_name IS
  'Required by the admin form when delivery_mode is in_person or hybrid.';
COMMENT ON COLUMN public.events.registration_deadline IS
  'When registration closes. NULL means it stays open until the event starts.';

UPDATE public.events SET event_type = 'workshop' WHERE event_type IS NULL;

-- ---------------------------------------------------------------- check-in --
CREATE TABLE IF NOT EXISTS public.event_checkin_secrets (
  event_id UUID PRIMARY KEY REFERENCES public.events(id) ON DELETE CASCADE,
  secret TEXT NOT NULL DEFAULT encode(gen_random_bytes(32), 'hex'),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

ALTER TABLE public.event_checkin_secrets ENABLE ROW LEVEL SECURITY;

-- No policies and no grants, by design: reachable only from SECURITY DEFINER.
GRANT ALL ON public.event_checkin_secrets TO service_role;

COMMENT ON TABLE public.event_checkin_secrets IS
  'Per-event HMAC secret behind the rotating check-in code. Intentionally has NO RLS policies: readable only from SECURITY DEFINER functions.';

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

DROP TRIGGER IF EXISTS trg_ensure_event_checkin_secret ON public.events;
CREATE TRIGGER trg_ensure_event_checkin_secret
  AFTER INSERT ON public.events
  FOR EACH ROW EXECUTE FUNCTION public.ensure_event_checkin_secret();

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

DROP POLICY IF EXISTS "event_registrations_update_own_or_organizer_or_admin" ON public.event_registrations;
DROP POLICY IF EXISTS "event_registrations_update_organizer_or_admin" ON public.event_registrations;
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

-- ------------------------------------------------------------ delete event --
CREATE OR REPLACE FUNCTION public.admin_delete_event(p_event_id UUID)
RETURNS TABLE (notified INTEGER)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_event public.events;
  v_certificates INTEGER;
  v_me_records INTEGER;
  v_notified INTEGER := 0;
  v_when TEXT;
BEGIN
  SELECT * INTO v_event FROM public.events WHERE id = p_event_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'event not found';
  END IF;

  IF NOT (public.is_admin() OR v_event.created_by = auth.uid()) THEN
    RAISE EXCEPTION 'not authorized to delete this event';
  END IF;

  SELECT count(*) INTO v_certificates
    FROM public.certificates
   WHERE certificate_type = 'bootcamp' AND reference_id = p_event_id;

  IF v_certificates > 0 THEN
    RAISE EXCEPTION
      'this event has issued % certificate(s) — deleting it would break their public verification. Unpublish it instead.',
      v_certificates;
  END IF;

  SELECT count(*) INTO v_me_records
    FROM public.me_records
   WHERE reference_type = 'event' AND reference_id = p_event_id;

  IF v_me_records > 0 THEN
    RAISE EXCEPTION
      'this event has % M&E survey record(s) attached — deleting it would orphan them in the impact report. Unpublish it instead.',
      v_me_records;
  END IF;

  v_when := to_char(v_event.start_time AT TIME ZONE 'UTC', 'FMDay FMDD FMMonth');

  INSERT INTO public.notifications (user_id, type, title, body, link_path)
  SELECT
    r.user_id,
    'event_cancelled',
    'Event cancelled',
    format('"%s", scheduled for %s, has been cancelled. Sorry for the inconvenience.', v_event.title, v_when),
    '/events'
  FROM public.event_registrations r
  WHERE r.event_id = p_event_id;

  GET DIAGNOSTICS v_notified = ROW_COUNT;

  PERFORM public.log_audit(
    'event_deleted', 'event', p_event_id,
    jsonb_build_object('title', v_event.title, 'start_time', v_event.start_time, 'notified', v_notified)
  );

  DELETE FROM public.events WHERE id = p_event_id;

  RETURN QUERY SELECT v_notified;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.admin_delete_event(UUID) FROM anon;
GRANT EXECUTE ON FUNCTION public.admin_delete_event(UUID) TO authenticated;

COMMENT ON FUNCTION public.admin_delete_event(UUID) IS
  'Deletes an event after notifying every registrant. Refuses when certificates or M&E records reference it.';

-- Make PostgREST pick up the new columns/functions immediately.
NOTIFY pgrst, 'reload schema';
