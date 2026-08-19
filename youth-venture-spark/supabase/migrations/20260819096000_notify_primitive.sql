-- ============================================================================
-- 26. NOTIFY PRIMITIVE — make user-triggered notifications possible at all
--
-- `notifications_insert_admin` permits INSERT only when is_admin() is true:
--
--     CREATE POLICY "notifications_insert_admin" ON public.notifications
--       FOR INSERT WITH CHECK (public.is_admin());
--
-- Every writer today is a SECURITY DEFINER function — issue_*_certificate(),
-- admin_decide_role_application(), admin_set_approval(), notify_forum_reply(),
-- notify_event_registration(), notify_new_mentorship_request(),
-- notify_opportunity_status_change() — and SECURITY DEFINER bypasses RLS. So
-- notifications work today purely by accident of architecture, not by design.
--
-- The moment anyone inserts a notification from the client — "mentor books a
-- session, notify the mentee" (YERH-MEN-005) is exactly that shape — it fails
-- at runtime with an RLS violation. Not at compile time, not in review: in
-- production, for a non-admin user, on a path that looked fine in testing
-- because the developer was signed in as an admin.
--
-- Rather than widen the INSERT policy (which would let any authenticated user
-- write a notification addressed to anyone else — a spam and phishing surface),
-- this adds one auditable entry point.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- public.notify() — the only sanctioned way to raise a notification.
--
-- SECURITY DEFINER so it can insert past the admin-only policy, but it is not
-- a blanket bypass: it refuses to notify anyone other than yourself unless you
-- are an admin or hold a permission that legitimately implies acting on other
-- users' behalf. That keeps "mentor notifies their mentee" working while
-- blocking "any user notifies any user".
--
-- Trigger functions and existing SECURITY DEFINER RPCs may keep inserting
-- directly; they already run with elevated rights and their call sites are
-- fixed. New client-reachable code should call this.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.notify(
  p_user_id UUID,
  p_type TEXT,
  p_title TEXT,
  p_body TEXT DEFAULT NULL,
  p_link_path TEXT DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id UUID;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'notify() requires an authenticated caller';
  END IF;

  IF p_user_id IS NULL THEN
    RAISE EXCEPTION 'notify() requires a recipient';
  END IF;

  IF btrim(COALESCE(p_type, '')) = '' OR btrim(COALESCE(p_title, '')) = '' THEN
    RAISE EXCEPTION 'notify() requires a type and a title';
  END IF;

  -- Notifying yourself is always fine. Notifying someone else requires either
  -- admin, or a permission that implies coordinating other people's work.
  IF p_user_id <> auth.uid()
     AND NOT public.is_admin()
     AND NOT public.has_permission('men:session_manage')
     AND NOT public.has_permission('inc:milestone_validate')
     AND NOT public.has_permission('opp:opportunity_create')
     AND NOT public.has_permission('evt:event_manage')
     AND NOT public.has_permission('sys:access_admin_portal')
  THEN
    RAISE EXCEPTION 'not authorized to notify another user';
  END IF;

  INSERT INTO public.notifications (user_id, type, title, body, link_path)
  VALUES (
    p_user_id,
    btrim(p_type),
    btrim(p_title),
    NULLIF(btrim(COALESCE(p_body, '')), ''),
    NULLIF(btrim(COALESCE(p_link_path, '')), '')
  )
  RETURNING id INTO v_id;

  RETURN v_id;
END;
$$;

COMMENT ON FUNCTION public.notify(UUID, TEXT, TEXT, TEXT, TEXT) IS
  'Raise an in-app notification. The only sanctioned client-reachable writer for public.notifications, whose INSERT policy is admin-only. Refuses to notify a third party unless the caller is an admin or holds a coordinating permission.';

-- Anonymous visitors have no inbox and nobody to notify.
REVOKE EXECUTE ON FUNCTION public.notify(UUID, TEXT, TEXT, TEXT, TEXT) FROM anon;

-- ----------------------------------------------------------------------------
-- Make the intent of the INSERT policy explicit, so the next person to read it
-- understands the restriction is deliberate and knows where the door is.
-- ----------------------------------------------------------------------------
COMMENT ON TABLE public.notifications IS
  'In-app notifications. INSERT is admin-only by policy: raise notifications through public.notify(), or from a SECURITY DEFINER trigger/RPC. Never insert directly from client code — it will fail RLS at runtime for non-admins.';
