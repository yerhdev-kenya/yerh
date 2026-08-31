-- ============================================================================
-- 34. EMAIL OUTBOX — fan notifications out to email (GEN-004)
--
-- The platform has a complete in-app notification system and no email at all.
-- Twelve different SECURITY DEFINER functions already write to
-- public.notifications — certificate issuance, approvals, role-application
-- decisions, forum replies, event registration and cancellation, mentorship
-- requests, opportunity responses. Because every one of them funnels through
-- the same table, fanning out *there* rather than at each call site gives all
-- twelve email at once, and any future producer gets it for free.
--
-- WHY AN OUTBOX RATHER THAN SENDING DIRECTLY: Postgres cannot send mail, and
-- this project has neither pg_net nor pg_cron installed (checked: only
-- pg_stat_statements, pgcrypto, plpgsql, supabase_vault, uuid-ossp). So the
-- database records the *intent* to send, durably, and an Edge Function drains
-- it. That also means a delivery failure is a retryable row rather than a lost
-- message, and queueing ahead of time (EVT-002 event reminders) is just a
-- future `scheduled_for`.
--
-- NOTE ON AUTH EMAILS: password resets, email confirmations and magic links
-- are sent by GoTrue and never touch this table. Those need SMTP credentials
-- configured in the dashboard, which is a separate and much simpler job.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Per-user channel preferences.
--
-- Its own table rather than a column on `profiles`: it keeps a shared table out
-- of this track's way, and it is where sms_enabled / whatsapp_enabled will go
-- when those channels land.
--
-- Kenya's Data Protection Act expects a working opt-out, so this exists from
-- the start rather than being retrofitted once mail is already going out.
-- ----------------------------------------------------------------------------
CREATE TABLE public.notification_preferences (
  user_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  email_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

ALTER TABLE public.notification_preferences ENABLE ROW LEVEL SECURITY;

CREATE POLICY "notification_preferences_select_own_or_admin" ON public.notification_preferences
  FOR SELECT USING (user_id = auth.uid() OR public.is_admin());

CREATE POLICY "notification_preferences_insert_own" ON public.notification_preferences
  FOR INSERT WITH CHECK (user_id = auth.uid() OR public.is_admin());

CREATE POLICY "notification_preferences_update_own_or_admin" ON public.notification_preferences
  FOR UPDATE USING (user_id = auth.uid() OR public.is_admin())
  WITH CHECK (user_id = auth.uid() OR public.is_admin());

-- ----------------------------------------------------------------------------
-- 2. The outbox.
--
-- No client write policies: the trigger below writes it, and the Edge Function
-- reads it with the service-role key, which bypasses RLS entirely. Admins get
-- SELECT so a delivery log can be built on it later (ADM-006). Same deliberate
-- absence as quiz_attempts and event_checkin_secrets.
-- ----------------------------------------------------------------------------
CREATE TABLE public.email_outbox (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notification_id UUID REFERENCES public.notifications(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  recipient_email TEXT NOT NULL,
  subject TEXT NOT NULL,
  body_text TEXT NOT NULL,
  link_path TEXT,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'sending', 'sent', 'failed')),
  attempts INTEGER NOT NULL DEFAULT 0,
  last_error TEXT,
  -- Lets a message be queued ahead of time. Event reminders (EVT-002) become
  -- an insert with this set, rather than a new mechanism.
  scheduled_for TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  sent_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- The drain's hot path: pending rows whose time has come, oldest first.
CREATE INDEX idx_email_outbox_claimable
  ON public.email_outbox (scheduled_for, created_at)
  WHERE status = 'pending';

CREATE INDEX idx_email_outbox_user_id ON public.email_outbox(user_id);

ALTER TABLE public.email_outbox ENABLE ROW LEVEL SECURITY;

CREATE POLICY "email_outbox_select_admin" ON public.email_outbox
  FOR SELECT USING (public.is_admin());

COMMENT ON TABLE public.email_outbox IS
  'Durable queue of outbound notification emails. Written by the fan-out trigger on public.notifications; drained by the send-emails Edge Function using the service-role key. Has no client write policies by design.';

-- ----------------------------------------------------------------------------
-- 3. Fan-out.
--
-- SECURITY DEFINER because the recipient address lives in auth.users.email,
-- which is not reachable from profiles and not exposed through the API.
--
-- The whole body is wrapped in an exception handler on purpose. This trigger
-- runs inside issue_course_certificate(), admin_set_approval(),
-- admin_delete_event() and nine others — if queueing an email ever raised,
-- it would roll back the *notification and the business action that caused
-- it*. A certificate must not fail to issue because the mail queue hiccuped.
-- ----------------------------------------------------------------------------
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
    -- Never let mail queuing break the action that raised the notification.
    RAISE WARNING 'fanout_notification_email failed for notification %: %', NEW.id, SQLERRM;
  END;

  RETURN NULL;
END;
$$;

CREATE TRIGGER trg_fanout_notification_email
  AFTER INSERT ON public.notifications
  FOR EACH ROW EXECUTE FUNCTION public.fanout_notification_email();

REVOKE EXECUTE ON FUNCTION public.fanout_notification_email() FROM anon, authenticated;
