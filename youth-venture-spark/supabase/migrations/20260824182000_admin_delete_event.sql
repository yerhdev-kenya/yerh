-- ============================================================================
-- 33. DELETE EVENT, WITH REGISTRANTS NOTIFIED (J5)
--
-- There was no way to remove an event at all: the RLS policy
-- events_delete_own_or_admin has existed since 20260725101800, but no hook and
-- no button ever reached it.
--
-- Deleting is not just a row disappearing. `events` is the parent of four
-- cascading children — event_registrations (which carries the attendance
-- record), event_feedback, event_resources and event_checkin_secrets — all of
-- which go with it.
--
-- Two other tables reference events by plain UUID with NO foreign key, so they
-- do NOT cascade; they survive pointing at nothing:
--
--   certificates.reference_id  (certificate_type = 'bootcamp')
--   me_records.reference_id    (reference_type = 'event')
--
-- The consequences are quiet ones. certificate_verifications resolves a
-- bootcamp certificate's title with
--     WHEN 'bootcamp' THEN (SELECT title FROM events WHERE id = c.reference_id)
-- so deleting the event turns a learner's public verification page into a
-- blank credential — with no error anywhere. And an event's pre/post survey
-- rows would linger in the M&E data with nothing to attribute them to, which
-- is the measurement the grant is reported on.
--
-- Neither is repairable after the fact, so this function refuses rather than
-- warns. An organiser who needs to call off an event that has already issued
-- certificates can unpublish it instead: is_published = false removes it from
-- every listing while leaving the evidence intact.
-- ============================================================================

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

  IF NOT (
    public.is_admin()
    OR v_event.created_by = auth.uid()
  ) THEN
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

  -- Notify BEFORE the delete: event_registrations cascades away with the
  -- event, so after this point there is no list of who to tell.
  v_when := to_char(v_event.start_time AT TIME ZONE 'UTC', 'FMDay FMDD FMMonth');

  INSERT INTO public.notifications (user_id, type, title, body, link_path)
  SELECT
    r.user_id,
    'event_cancelled',
    'Event cancelled',
    format('"%s", scheduled for %s, has been cancelled. Sorry for the inconvenience.', v_event.title, v_when),
    -- Deliberately the listing, not the event: its page is about to 404.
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

COMMENT ON FUNCTION public.admin_delete_event(UUID) IS
  'Deletes an event after notifying every registrant. Refuses when certificates or M&E records reference it, because those do not cascade and cannot be repaired. Use is_published = false to call off such an event instead.';
