-- ============================================================================
-- Expose user gender and last_sign_in_at (latest sign-in or active session
-- refresh) in public.admin_list_users() so admins can see them in Manage User.
-- ============================================================================

DROP FUNCTION IF EXISTS public.admin_list_users();

CREATE OR REPLACE FUNCTION public.admin_list_users()
RETURNS TABLE(
  id uuid,
  email text,
  full_name text,
  role_id bigint,
  role_name text,
  email_confirmed_at timestamp with time zone,
  created_at timestamp with time zone,
  data_consent boolean,
  data_consent_at timestamp with time zone,
  story_consent boolean,
  story_consent_at timestamp with time zone,
  gender text,
  last_sign_in_at timestamp with time zone
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT
    u.id,
    u.email,
    p.full_name,
    r.id AS role_id,
    r.name AS role_name,
    u.email_confirmed_at,
    u.created_at,
    p.data_consent,
    p.data_consent_at,
    p.story_consent,
    p.story_consent_at,
    p.gender,
    GREATEST(
      u.last_sign_in_at,
      (
        SELECT MAX(GREATEST(s.updated_at, s.created_at, s.refreshed_at AT TIME ZONE 'UTC'))
          FROM auth.sessions s
         WHERE s.user_id = u.id
      )
    ) AS last_sign_in_at
  FROM auth.users u
  JOIN public.profiles p ON p.id = u.id
  LEFT JOIN public.user_roles ur ON ur.user_id = u.id
  LEFT JOIN public.roles r ON r.id = ur.role_id
  WHERE public.is_admin()
  ORDER BY u.created_at DESC;
$function$;

REVOKE ALL ON FUNCTION public.admin_list_users() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_list_users() TO authenticated, service_role;
