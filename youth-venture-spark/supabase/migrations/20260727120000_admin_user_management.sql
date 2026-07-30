-- Admin user directory + role assignment. Both functions are SECURITY DEFINER (needed to read
-- auth.users, which isn't reachable via the Data API otherwise) and therefore bypass RLS — each
-- one re-checks public.is_admin() internally as the real authorization guard.

CREATE OR REPLACE FUNCTION public.admin_list_users()
RETURNS TABLE (
  id UUID,
  email TEXT,
  full_name TEXT,
  role_id BIGINT,
  role_name TEXT,
  email_confirmed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ
)
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT
    u.id,
    u.email,
    p.full_name,
    r.id AS role_id,
    r.name AS role_name,
    u.email_confirmed_at,
    u.created_at
  FROM auth.users u
  JOIN public.profiles p ON p.id = u.id
  LEFT JOIN public.user_roles ur ON ur.user_id = u.id
  LEFT JOIN public.roles r ON r.id = ur.role_id
  WHERE public.is_admin()
  ORDER BY u.created_at DESC;
$$;

CREATE OR REPLACE FUNCTION public.admin_set_user_role(target_user_id UUID, new_role_id BIGINT)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'not authorized';
  END IF;

  DELETE FROM public.user_roles WHERE user_id = target_user_id;
  INSERT INTO public.user_roles (user_id, role_id) VALUES (target_user_id, new_role_id);
END;
$$;
