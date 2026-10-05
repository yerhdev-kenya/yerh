-- ============================================================================
-- Email + in-app notifications for:
--   1. Opportunity published  -> every user (broadcast)
--   2. Interest in venture/product -> owner + sender confirmation
--   3. Event RSVP -> event organiser (registrant already notified by
--      trg_notify_event_registration)
--   4. Event published -> every user (broadcast)
-- All go through public.notifications, so trg_fanout_notification_email queues
-- the emails in email_outbox (respecting opt-outs) and the cron drain sends them.
-- Fully idempotent: safe to re-run.
-- ============================================================================

-- Helper: notify every profile except one (the author).
CREATE OR REPLACE FUNCTION public.broadcast_notification(
  p_type TEXT, p_title TEXT, p_body TEXT, p_link_path TEXT, p_exclude UUID DEFAULT NULL
) RETURNS INTEGER
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_count INTEGER;
BEGIN
  INSERT INTO public.notifications (user_id, type, title, body, link_path)
  SELECT p.id, p_type, p_title, p_body, p_link_path
    FROM public.profiles p
   WHERE p_exclude IS NULL OR p.id <> p_exclude;
  GET DIAGNOSTICS v_count = ROW_COUNT;
  RETURN v_count;
END; $$;
REVOKE ALL ON FUNCTION public.broadcast_notification(TEXT, TEXT, TEXT, TEXT, UUID) FROM PUBLIC, anon, authenticated;

-- 1. Opportunities: fire once, on transition into 'published'.
CREATE OR REPLACE FUNCTION public.notify_opportunity_published()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.status::text = 'published'
     AND (TG_OP = 'INSERT' OR OLD.status::text IS DISTINCT FROM 'published') THEN
    BEGIN
      PERFORM public.broadcast_notification(
        'opportunity_published',
        'New opportunity: ' || NEW.title,
        'A new opportunity "' || NEW.title || '" has been posted on YERH. Check it out before the deadline.',
        '/opportunities',
        NULLIF(to_jsonb(NEW)->>'created_by', '')::uuid
      );
    EXCEPTION WHEN OTHERS THEN
      RAISE WARNING 'notify_opportunity_published failed: %', SQLERRM;
    END;
  END IF;
  RETURN NEW;
END; $$;
DROP TRIGGER IF EXISTS trg_notify_opportunity_published ON public.opportunities;
CREATE TRIGGER trg_notify_opportunity_published
  AFTER INSERT OR UPDATE OF status ON public.opportunities
  FOR EACH ROW EXECUTE FUNCTION public.notify_opportunity_published();

-- 4. Events: fire once, on transition into is_published = true.
CREATE OR REPLACE FUNCTION public.notify_event_published()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.is_published AND (TG_OP = 'INSERT' OR NOT COALESCE(OLD.is_published, FALSE)) THEN
    BEGIN
      PERFORM public.broadcast_notification(
        'event_published',
        'New event: ' || NEW.title,
        NEW.title || ' — ' || to_char(NEW.start_time AT TIME ZONE 'Africa/Nairobi', 'Dy DD Mon YYYY, HH24:MI') ||
          ' (EAT), ' || replace(NEW.delivery_mode, '_', ' ') || '. Reserve your spot now.',
        '/events',
        NEW.created_by
      );
    EXCEPTION WHEN OTHERS THEN
      RAISE WARNING 'notify_event_published failed: %', SQLERRM;
    END;
  END IF;
  RETURN NEW;
END; $$;
DROP TRIGGER IF EXISTS trg_notify_event_published ON public.events;
CREATE TRIGGER trg_notify_event_published
  AFTER INSERT OR UPDATE OF is_published ON public.events
  FOR EACH ROW EXECUTE FUNCTION public.notify_event_published();

-- 3. RSVP: tell the organiser too.
CREATE OR REPLACE FUNCTION public.notify_event_organizer_rsvp()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_event RECORD; v_name TEXT;
BEGIN
  BEGIN
    SELECT id, title, created_by INTO v_event FROM public.events WHERE id = NEW.event_id;
    IF v_event.created_by IS NOT NULL AND v_event.created_by <> NEW.user_id THEN
      SELECT full_name INTO v_name FROM public.profiles WHERE id = NEW.user_id;
      INSERT INTO public.notifications (user_id, type, title, body, link_path)
      VALUES (v_event.created_by, 'event_rsvp',
        'New RSVP: ' || v_event.title,
        COALESCE(v_name, 'A user') || ' has registered for ' || v_event.title || '.',
        '/admin/events');
    END IF;
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'notify_event_organizer_rsvp failed: %', SQLERRM;
  END;
  RETURN NEW;
END; $$;
DROP TRIGGER IF EXISTS trg_notify_event_organizer_rsvp ON public.event_registrations;
CREATE TRIGGER trg_notify_event_organizer_rsvp
  AFTER INSERT ON public.event_registrations
  FOR EACH ROW EXECUTE FUNCTION public.notify_event_organizer_rsvp();

-- 2. Interest: richer message to owner + confirmation to sender.
CREATE OR REPLACE FUNCTION public.notify_inquiry()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_sender TEXT; v_target TEXT;
BEGIN
  SELECT full_name INTO v_sender FROM public.profiles WHERE id = NEW.sender_id;
  IF NEW.listing_id IS NOT NULL THEN
    SELECT title INTO v_target FROM public.marketplace_listings WHERE id = NEW.listing_id;
  ELSIF NEW.venture_id IS NOT NULL THEN
    SELECT business_name INTO v_target FROM public.ventures WHERE id = NEW.venture_id;
  END IF;
  v_target := COALESCE(v_target, 'your venture');

  INSERT INTO public.notifications (user_id, type, title, body, link_path)
  VALUES (NEW.recipient_id, 'inquiry',
    'New interest in ' || v_target,
    COALESCE(v_sender, 'Someone') || ' expressed interest in ' || v_target || E'.\n\n"' ||
      left(NEW.message, 500) || '"' ||
      COALESCE(E'\n\nContact: ' || NULLIF(btrim(NEW.contact_details), ''), ''),
    '/dashboard/inquiries');

  IF NEW.sender_id <> NEW.recipient_id THEN
    INSERT INTO public.notifications (user_id, type, title, body, link_path)
    VALUES (NEW.sender_id, 'inquiry_sent',
      'Your interest in ' || v_target || ' was sent',
      'We have notified the owner of ' || v_target || '. They will get back to you using the contact details you shared.',
      NULL);
  END IF;
  RETURN NEW;
END; $$;
DROP TRIGGER IF EXISTS on_inquiry_created ON public.inquiries;
CREATE TRIGGER on_inquiry_created
  AFTER INSERT ON public.inquiries
  FOR EACH ROW EXECUTE FUNCTION public.notify_inquiry();
