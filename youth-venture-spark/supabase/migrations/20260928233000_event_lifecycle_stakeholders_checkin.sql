-- ============================================================================
-- EVENT LIFECYCLE, STAKEHOLDERS, UNIQUE CHECK-IN & REMINDERS
--
-- Adds:
--   1. events.status ('upcoming', 'completed', 'postponed'), check_in_code, rescheduled_date
--   2. event_stakeholders (partners, sponsors, stakeholders)
--   3. event_reminders_sent (idempotent reminder dispatch tracking)
--   4. check_in_with_token update to support permanent unique check_in_code
--   5. get_admin_events_overview() aggregation function
--   6. process_event_reminders() automated email reminder processor
-- ============================================================================

-- 1. Events lifecycle & check-in columns
ALTER TABLE public.events
  ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'upcoming',
  ADD COLUMN IF NOT EXISTS check_in_code TEXT,
  ADD COLUMN IF NOT EXISTS rescheduled_date TIMESTAMP WITH TIME ZONE;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
     WHERE conrelid = 'public.events'::regclass AND conname = 'events_status_check'
  ) THEN
    ALTER TABLE public.events
      ADD CONSTRAINT events_status_check CHECK (
        status IN ('upcoming', 'completed', 'postponed')
      );
  END IF;
END $$;

-- Backfill completed events
UPDATE public.events
   SET status = 'completed'
 WHERE status = 'upcoming'
   AND end_time < TIMEZONE('utc'::text, NOW());

-- Backfill existing events with a unique alphanumeric code if missing
UPDATE public.events
   SET check_in_code = UPPER(SUBSTRING(REPLACE(id::text, '-', ''), 1, 8))
 WHERE check_in_code IS NULL;

-- Ensure check_in_code is UNIQUE
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
     WHERE conrelid = 'public.events'::regclass AND conname = 'events_check_in_code_unique'
  ) THEN
    ALTER TABLE public.events
      ADD CONSTRAINT events_check_in_code_unique UNIQUE (check_in_code);
  END IF;
END $$;

-- 2. Stakeholders & Partners
CREATE TABLE IF NOT EXISTS public.event_stakeholders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  logo_url TEXT,
  website_url TEXT,
  type TEXT NOT NULL DEFAULT 'partner' CHECK (type IN ('partner', 'sponsor', 'stakeholder')),
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_event_stakeholders_event_id ON public.event_stakeholders(event_id, sort_order);

ALTER TABLE public.event_stakeholders ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "event_stakeholders_select" ON public.event_stakeholders;
CREATE POLICY "event_stakeholders_select" ON public.event_stakeholders
  FOR SELECT TO anon, authenticated USING (
    EXISTS (
      SELECT 1 FROM public.events e
       WHERE e.id = event_stakeholders.event_id
         AND (e.is_published OR e.created_by = auth.uid() OR public.is_admin())
    )
  );

DROP POLICY IF EXISTS "event_stakeholders_insert" ON public.event_stakeholders;
CREATE POLICY "event_stakeholders_insert" ON public.event_stakeholders
  FOR INSERT WITH CHECK (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.events e
       WHERE e.id = event_stakeholders.event_id AND e.created_by = auth.uid()
    )
  );

DROP POLICY IF EXISTS "event_stakeholders_update" ON public.event_stakeholders;
CREATE POLICY "event_stakeholders_update" ON public.event_stakeholders
  FOR UPDATE USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.events e
       WHERE e.id = event_stakeholders.event_id AND e.created_by = auth.uid()
    )
  );

DROP POLICY IF EXISTS "event_stakeholders_delete" ON public.event_stakeholders;
CREATE POLICY "event_stakeholders_delete" ON public.event_stakeholders
  FOR DELETE USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.events e
       WHERE e.id = event_stakeholders.event_id AND e.created_by = auth.uid()
    )
  );

-- 3. Unique check-in RPC supporting constant event code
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
  v_code := upper(regexp_replace(COALESCE(p_code, ''), '\s', '', 'g'));
  IF length(v_code) < 4 OR length(v_code) > 16 THEN
    RAISE EXCEPTION 'That check-in code is not valid (must be 4-12 characters)';
  END IF;

  SELECT * INTO v_event FROM public.events WHERE id = p_event_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Event not found';
  END IF;

  SELECT * INTO v_reg FROM public.event_registrations
   WHERE event_id = p_event_id AND user_id = auth.uid();
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Register for this event before checking in';
  END IF;

  IF v_reg.checkin_time IS NOT NULL OR v_reg.attended = TRUE THEN
    RAISE EXCEPTION 'You are already checked in for this event';
  END IF;

  -- Validate against event permanent check_in_code
  IF v_event.check_in_code IS NOT NULL AND upper(trim(v_event.check_in_code)) = v_code THEN
    -- Match
    NULL;
  ELSE
    -- Fallback: check 60-second window code
    v_window := floor(extract(epoch FROM NOW()) / 60)::BIGINT;
    IF v_code <> public.event_checkin_code_for_window(p_event_id, v_window)
       AND v_code <> public.event_checkin_code_for_window(p_event_id, v_window - 1)
    THEN
      RAISE EXCEPTION 'Invalid check-in code. Please verify the code and try again.';
    END IF;
  END IF;

  UPDATE public.event_registrations
     SET attended = TRUE, checkin_time = v_now
   WHERE id = v_reg.id;

  RETURN QUERY SELECT v_now, v_event.title;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.check_in_with_token(UUID, TEXT) FROM anon;

-- 4. Event Reminders Sent table
CREATE TABLE IF NOT EXISTS public.event_reminders_sent (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  reminder_type TEXT NOT NULL CHECK (reminder_type IN ('24h', '1h', 'postponed')),
  sent_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  UNIQUE (event_id, user_id, reminder_type)
);

CREATE INDEX IF NOT EXISTS idx_event_reminders_sent_lookup
  ON public.event_reminders_sent(event_id, user_id, reminder_type);

ALTER TABLE public.event_reminders_sent ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "event_reminders_sent_admin" ON public.event_reminders_sent;
CREATE POLICY "event_reminders_sent_admin" ON public.event_reminders_sent
  FOR SELECT USING (public.is_admin());

-- 5. Admin Overview Metrics RPC
CREATE OR REPLACE FUNCTION public.get_admin_events_overview()
RETURNS TABLE (
  total_events BIGINT,
  upcoming_count BIGINT,
  completed_count BIGINT,
  postponed_count BIGINT,
  total_registrations BIGINT,
  total_checkins BIGINT,
  checkin_rate_pct NUMERIC
)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  WITH stats AS (
    SELECT
      COUNT(DISTINCT e.id) AS total_events,
      COUNT(DISTINCT e.id) FILTER (WHERE e.status = 'upcoming' AND e.end_time >= NOW()) AS upcoming_count,
      COUNT(DISTINCT e.id) FILTER (WHERE e.status = 'completed' OR e.end_time < NOW()) AS completed_count,
      COUNT(DISTINCT e.id) FILTER (WHERE e.status = 'postponed') AS postponed_count,
      COUNT(r.id) AS total_registrations,
      COUNT(r.id) FILTER (WHERE r.attended = TRUE OR r.checkin_time IS NOT NULL) AS total_checkins
    FROM public.events e
    LEFT JOIN public.event_registrations r ON r.event_id = e.id
  )
  SELECT
    total_events,
    upcoming_count,
    completed_count,
    postponed_count,
    total_registrations,
    total_checkins,
    CASE
      WHEN total_registrations > 0
      THEN ROUND((total_checkins::NUMERIC / total_registrations::NUMERIC) * 100, 1)
      ELSE 0.0
    END AS checkin_rate_pct
  FROM stats;
$$;

-- 6. Automated email reminder dispatch procedure (GDG Builder Groups tone)
CREATE OR REPLACE FUNCTION public.process_event_reminders()
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_rec RECORD;
  v_count INTEGER := 0;
  v_now TIMESTAMP WITH TIME ZONE := TIMEZONE('utc'::text, NOW());
  v_subject TEXT;
  v_body TEXT;
  v_link TEXT;
  v_user_email TEXT;
BEGIN
  -- Process 24-hour reminders for upcoming events
  FOR v_rec IN
    SELECT
      e.id AS event_id,
      e.title,
      e.start_time,
      e.delivery_mode,
      e.meeting_link,
      e.venue_name,
      r.user_id,
      p.full_name
    FROM public.events e
    JOIN public.event_registrations r ON r.event_id = e.id
    JOIN public.profiles p ON p.id = r.user_id
    WHERE e.status = 'upcoming'
      AND e.is_published = TRUE
      AND e.start_time > v_now
      AND e.start_time <= v_now + INTERVAL '24 hours'
      AND NOT EXISTS (
        SELECT 1 FROM public.event_reminders_sent s
         WHERE s.event_id = e.id AND s.user_id = r.user_id AND s.reminder_type = '24h'
      )
  LOOP
    SELECT email INTO v_user_email FROM auth.users WHERE id = v_rec.user_id;
    IF v_user_email IS NOT NULL THEN
      v_subject := 'Reminder: ' || v_rec.title || ' is happening tomorrow!';
      v_body := 'Hi ' || COALESCE(v_rec.full_name, 'there') || E',\n\n' ||
                'Just a friendly reminder that you are registered for "' || v_rec.title || '".\n\n' ||
                'Date & Time: ' || to_char(v_rec.start_time, 'FMDay, FMMonth FMDD, YYYY at HH12:MI AM') || ' (EAT)\n' ||
                'Location: ' || CASE WHEN v_rec.delivery_mode = 'virtual' THEN 'Online Session' ELSE COALESCE(v_rec.venue_name, 'In-person') END || E'\n\n' ||
                'We look forward to seeing you there! Click the link below to view details or manage your booking.';
      v_link := '/events/mine';

      INSERT INTO public.email_outbox (user_id, recipient_email, subject, body_text, link_path, status, scheduled_for)
      VALUES (v_rec.user_id, v_user_email, v_subject, v_body, v_link, 'pending', v_now);

      INSERT INTO public.event_reminders_sent (event_id, user_id, reminder_type, sent_at)
      VALUES (v_rec.event_id, v_rec.user_id, '24h', v_now)
      ON CONFLICT DO NOTHING;

      v_count := v_count + 1;
    END IF;
  END LOOP;

  -- Process 1-hour reminders for upcoming events
  FOR v_rec IN
    SELECT
      e.id AS event_id,
      e.title,
      e.start_time,
      e.delivery_mode,
      e.meeting_link,
      e.venue_name,
      r.user_id,
      p.full_name
    FROM public.events e
    JOIN public.event_registrations r ON r.event_id = e.id
    JOIN public.profiles p ON p.id = r.user_id
    WHERE e.status = 'upcoming'
      AND e.is_published = TRUE
      AND e.start_time > v_now
      AND e.start_time <= v_now + INTERVAL '1 hour'
      AND NOT EXISTS (
        SELECT 1 FROM public.event_reminders_sent s
         WHERE s.event_id = e.id AND s.user_id = r.user_id AND s.reminder_type = '1h'
      )
  LOOP
    SELECT email INTO v_user_email FROM auth.users WHERE id = v_rec.user_id;
    IF v_user_email IS NOT NULL THEN
      v_subject := 'Starting in 1 hour: ' || v_rec.title;
      v_body := 'Hi ' || COALESCE(v_rec.full_name, 'there') || E',\n\n' ||
                'Get ready! "' || v_rec.title || '" starts in just one hour.\n\n' ||
                'Date & Time: ' || to_char(v_rec.start_time, 'FMDay, FMMonth FMDD, YYYY at HH12:MI AM') || ' (EAT)\n' ||
                'Location: ' || CASE WHEN v_rec.delivery_mode = 'virtual' THEN 'Online Session' ELSE COALESCE(v_rec.venue_name, 'In-person') END || E'\n\n' ||
                CASE WHEN v_rec.meeting_link IS NOT NULL THEN 'Direct meeting link: ' || v_rec.meeting_link || E'\n\n' ELSE '' END ||
                'See you shortly!';
      v_link := '/events/mine';

      INSERT INTO public.email_outbox (user_id, recipient_email, subject, body_text, link_path, status, scheduled_for)
      VALUES (v_rec.user_id, v_user_email, v_subject, v_body, v_link, 'pending', v_now);

      INSERT INTO public.event_reminders_sent (event_id, user_id, reminder_type, sent_at)
      VALUES (v_rec.event_id, v_rec.user_id, '1h', v_now)
      ON CONFLICT DO NOTHING;

      v_count := v_count + 1;
    END IF;
  END LOOP;

  RETURN v_count;
END;
$$;
