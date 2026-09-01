-- ============================================================================
-- EMAIL OUTBOX DRAIN SCHEDULE
--
-- The outbox (20260824190000_email_outbox.sql) records the intent to send;
-- the `send-emails` Edge Function delivers over SMTP. Nothing was invoking it,
-- so queued rows sat as 'pending' forever. This migration wires pg_cron +
-- pg_net so the database calls the function every minute.
--
-- Configuration lives in Supabase Vault (never in migration text):
--   select vault.create_secret('https://<ref>.supabase.co', 'project_url');
--   select vault.create_secret('<service-role-key>', 'service_role_key');
-- Re-run those with vault.update_secret(...) if the key is rotated.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;
CREATE EXTENSION IF NOT EXISTS pg_cron;

-- ----------------------------------------------------------------------------
-- 1. Recover rows abandoned mid-flight.
--
-- The Edge Function flips a row to 'sending' before handing it to SMTP. If the
-- function is killed (timeout, redeploy) the row would stay 'sending' forever
-- and never be picked up again. Anything stuck for >10 minutes goes back to
-- 'pending' so the next drain retries it (attempts still caps at 5).
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.requeue_stalled_emails()
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_count INTEGER;
BEGIN
  UPDATE public.email_outbox
     SET status = CASE WHEN attempts >= 5 THEN 'failed' ELSE 'pending' END,
         last_error = COALESCE(last_error, 'requeued after stalled send')
   WHERE status = 'sending'
     AND created_at < TIMEZONE('utc'::text, NOW()) - INTERVAL '10 minutes';
  GET DIAGNOSTICS v_count = ROW_COUNT;
  RETURN v_count;
END;
$$;

REVOKE ALL ON FUNCTION public.requeue_stalled_emails() FROM PUBLIC;

-- ----------------------------------------------------------------------------
-- 2. Fire the Edge Function.
--
-- Skips the HTTP call entirely when nothing is due, so an idle project makes no
-- requests. Vault lookups happen at call time so a rotated key is picked up
-- without touching the schedule.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.drain_email_outbox()
RETURNS BIGINT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_url TEXT;
  v_key TEXT;
  v_due INTEGER;
  v_request_id BIGINT;
BEGIN
  PERFORM public.requeue_stalled_emails();

  SELECT COUNT(*) INTO v_due
    FROM public.email_outbox
   WHERE status = 'pending'
     AND scheduled_for <= TIMEZONE('utc'::text, NOW())
     AND attempts < 5;

  IF v_due = 0 THEN
    RETURN NULL;
  END IF;

  SELECT decrypted_secret INTO v_url
    FROM vault.decrypted_secrets WHERE name = 'project_url' LIMIT 1;
  SELECT decrypted_secret INTO v_key
    FROM vault.decrypted_secrets WHERE name = 'service_role_key' LIMIT 1;

  IF v_url IS NULL OR v_key IS NULL THEN
    RAISE WARNING 'drain_email_outbox: vault secrets project_url / service_role_key are not set';
    RETURN NULL;
  END IF;

  SELECT net.http_post(
    url     := rtrim(v_url, '/') || '/functions/v1/send-emails',
    headers := jsonb_build_object(
                 'Content-Type', 'application/json',
                 'Authorization', 'Bearer ' || v_key
               ),
    body    := jsonb_build_object('source', 'pg_cron'),
    timeout_milliseconds := 55000
  ) INTO v_request_id;

  RETURN v_request_id;
END;
$$;

REVOKE ALL ON FUNCTION public.drain_email_outbox() FROM PUBLIC;

-- ----------------------------------------------------------------------------
-- 3. Schedule it every minute (idempotent).
-- ----------------------------------------------------------------------------
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'drain-email-outbox') THEN
    PERFORM cron.unschedule('drain-email-outbox');
  END IF;
  PERFORM cron.schedule(
    'drain-email-outbox',
    '* * * * *',
    $cron$SELECT public.drain_email_outbox();$cron$
  );
END;
$$;

-- Test