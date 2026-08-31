-- ============================================================================
-- FIX: notify_inquiry() reintroduced the exact bug notify_primitive.sql
-- (20260819096000) exists to prevent.
--
-- notifications_insert_admin only allows INSERT when is_admin() is true.
-- notify_inquiry() was created WITHOUT SECURITY DEFINER, so it runs with the
-- privileges of whoever fired the INSERT on public.inquiries — the sender of
-- the inquiry, not an admin. The first non-admin founder or investor to send
-- an inquiry hits an RLS violation on the notification insert: the inquiry
-- row saves, but the recipient is never told.
--
-- Fix: mark the trigger function SECURITY DEFINER + SET search_path, matching
-- every other notify_*() trigger in this codebase (notify_new_mentorship_
-- request, notify_event_registration, etc). This is a like-for-like reissue
-- of the same function body — no behavioural change beyond making it work
-- for non-admin senders.
-- ============================================================================

CREATE OR REPLACE FUNCTION public.notify_inquiry()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.notifications (user_id, type, title, body, link_path)
  VALUES (
    NEW.recipient_id,
    'inquiry',
    'New Inquiry Received',
    'An investor/customer has expressed interest in your venture or listing.',
    '/dashboard/inquiries'
  );
  RETURN NEW;
END;
$$;
