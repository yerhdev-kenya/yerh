-- ============================================================================
-- Per-opportunity opt-in toggle for broadcast emails (protecting Brevo free
-- tier quota) while still keeping in-app notifications active.
-- ============================================================================

-- 1. Allow individual notifications to skip email fan-out while still
--    appearing in-app in public.notifications.
ALTER TABLE public.notifications
  ADD COLUMN IF NOT EXISTS send_email BOOLEAN NOT NULL DEFAULT TRUE;

CREATE OR REPLACE FUNCTION public.fanout_notification_email()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_email TEXT;
  v_opted_in BOOLEAN;
BEGIN
  IF NEW.send_email IS FALSE THEN
    RETURN NULL;
  END IF;

  BEGIN
    SELECT email INTO v_email FROM auth.users WHERE id = NEW.user_id;
    IF v_email IS NULL OR btrim(v_email) = '' THEN
      RETURN NULL;
    END IF;

    -- Absent row means "not yet chosen", which defaults to opted in.
    SELECT COALESCE(
      (SELECT email_enabled FROM public.notification_preferences WHERE user_id = NEW.user_id),
      TRUE
    ) INTO v_opted_in;

    IF NOT v_opted_in THEN
      RETURN NULL;
    END IF;

    INSERT INTO public.email_outbox (
      notification_id, user_id, recipient_email, subject, body_text, link_path
    )
    VALUES (
      NEW.id,
      NEW.user_id,
      v_email,
      NEW.title,
      COALESCE(NEW.body, NEW.title),
      NEW.link_path
    );
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'fanout_notification_email failed for notification %: %', NEW.id, SQLERRM;
  END;

  RETURN NULL;
END;
$$;

-- 2. Replace 5-arg broadcast_notification with 6-arg version accepting p_send_email.
DROP FUNCTION IF EXISTS public.broadcast_notification(TEXT, TEXT, TEXT, TEXT, UUID);

CREATE OR REPLACE FUNCTION public.broadcast_notification(
  p_type TEXT,
  p_title TEXT,
  p_body TEXT,
  p_link_path TEXT,
  p_exclude UUID DEFAULT NULL,
  p_send_email BOOLEAN DEFAULT TRUE
) RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_count INTEGER;
BEGIN
  INSERT INTO public.notifications (user_id, type, title, body, link_path, send_email)
  SELECT p.id, p_type, p_title, p_body, p_link_path, COALESCE(p_send_email, TRUE)
    FROM public.profiles p
   WHERE p_exclude IS NULL OR p.id <> p_exclude;

  GET DIAGNOSTICS v_count = ROW_COUNT;
  RETURN v_count;
END;
$$;

REVOKE ALL ON FUNCTION public.broadcast_notification(TEXT, TEXT, TEXT, TEXT, UUID, BOOLEAN)
  FROM PUBLIC, anon, authenticated;

-- 3. Add opt-in broadcast flag + timestamp on public.opportunities (OFF by default).
ALTER TABLE public.opportunities
  ADD COLUMN IF NOT EXISTS send_broadcast_email BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS broadcast_email_sent_at TIMESTAMPTZ;

-- Preserve audit history for opportunities that already queued broadcasts.
UPDATE public.opportunities o
   SET broadcast_email_sent_at = COALESCE(o.published_at, o.updated_at)
 WHERE o.broadcast_email_sent_at IS NULL
   AND EXISTS (
     SELECT 1
       FROM public.email_outbox eo
      WHERE eo.subject = 'New opportunity: ' || o.title
   );

-- 4. Fire email broadcast only when published AND send_broadcast_email is enabled,
--    or when send_broadcast_email is toggled OFF -> ON on an already-published row.
CREATE OR REPLACE FUNCTION public.notify_opportunity_published()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_just_published BOOLEAN;
  v_email_toggled_on BOOLEAN;
BEGIN
  v_just_published := (NEW.status::text = 'published')
    AND (TG_OP = 'INSERT' OR OLD.status::text IS DISTINCT FROM 'published');

  v_email_toggled_on := (TG_OP = 'UPDATE')
    AND (NEW.status::text = 'published')
    AND (OLD.status::text = 'published')
    AND (NEW.send_broadcast_email IS TRUE)
    AND (NOT COALESCE(OLD.send_broadcast_email, FALSE));

  IF v_just_published THEN
    BEGIN
      PERFORM public.broadcast_notification(
        'opportunity_published',
        'New opportunity: ' || NEW.title,
        'A new opportunity "' || NEW.title || '" has been posted on YERH. Check it out before the deadline.',
        '/opportunities',
        NULLIF(to_jsonb(NEW)->>'created_by', '')::uuid,
        COALESCE(NEW.send_broadcast_email, FALSE)
      );
      IF NEW.send_broadcast_email IS TRUE THEN
        UPDATE public.opportunities
           SET broadcast_email_sent_at = TIMEZONE('utc'::text, NOW())
         WHERE id = NEW.id;
      END IF;
    EXCEPTION WHEN OTHERS THEN
      RAISE WARNING 'notify_opportunity_published failed: %', SQLERRM;
    END;
  ELSIF v_email_toggled_on THEN
    BEGIN
      PERFORM public.broadcast_notification(
        'opportunity_published',
        CASE
          WHEN OLD.broadcast_email_sent_at IS NULL THEN 'New opportunity: ' || NEW.title
          ELSE 'Opportunity update: ' || NEW.title
        END,
        'Check out the opportunity "' || NEW.title || '" on YERH before the deadline.',
        '/opportunities',
        NULLIF(to_jsonb(NEW)->>'created_by', '')::uuid,
        TRUE
      );
      UPDATE public.opportunities
         SET broadcast_email_sent_at = TIMEZONE('utc'::text, NOW())
       WHERE id = NEW.id;
    EXCEPTION WHEN OTHERS THEN
      RAISE WARNING 'notify_opportunity_published toggle failed: %', SQLERRM;
    END;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_notify_opportunity_published ON public.opportunities;
CREATE TRIGGER trg_notify_opportunity_published
  AFTER INSERT OR UPDATE OF status, send_broadcast_email ON public.opportunities
  FOR EACH ROW EXECUTE FUNCTION public.notify_opportunity_published();
