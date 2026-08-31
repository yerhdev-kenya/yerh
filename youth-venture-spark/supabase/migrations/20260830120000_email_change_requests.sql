CREATE TABLE public.email_change_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  requested_email TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  admin_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.email_change_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own requests" ON public.email_change_requests
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own requests" ON public.email_change_requests
  FOR INSERT WITH CHECK (auth.uid() = user_id AND status = 'pending');

CREATE POLICY "Admins can view all requests" ON public.email_change_requests
  FOR SELECT USING (public.is_admin());

-- RPC for admin to approve email change (needs SECURITY DEFINER to update auth.users)
CREATE OR REPLACE FUNCTION public.admin_approve_email_change(req_id UUID, p_reason TEXT)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_user_id UUID;
  v_new_email TEXT;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'not authorized';
  END IF;

  SELECT user_id, requested_email INTO v_user_id, v_new_email
  FROM public.email_change_requests
  WHERE id = req_id AND status = 'pending';

  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Request not found or already processed';
  END IF;

  -- Update auth.users directly
  UPDATE auth.users SET email = v_new_email WHERE id = v_user_id;

  -- Mark request as approved
  UPDATE public.email_change_requests
  SET status = 'approved',
      admin_reason = p_reason,
      updated_at = now()
  WHERE id = req_id;
  
  -- Send a notification to the user
  PERFORM public.notify(
    v_user_id,
    'Email change approved',
    'Your request to change your email to ' || v_new_email || ' has been approved. Reason: ' || p_reason,
    '/profile'
  );
END;
$$;

-- RPC for admin to reject email change
CREATE OR REPLACE FUNCTION public.admin_reject_email_change(req_id UUID, p_reason TEXT)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'not authorized';
  END IF;

  SELECT user_id INTO v_user_id
  FROM public.email_change_requests
  WHERE id = req_id AND status = 'pending';

  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Request not found or already processed';
  END IF;

  UPDATE public.email_change_requests
  SET status = 'rejected',
      admin_reason = p_reason,
      updated_at = now()
  WHERE id = req_id;
  
  PERFORM public.notify(
    v_user_id,
    'Email change rejected',
    'Your request to change your email has been rejected. Reason: ' || p_reason,
    '/profile'
  );
END;
$$;
