-- ============================================================================
-- Fix can_manage_opportunities() to use the actual RBAC system
-- ============================================================================
-- The original function referenced profiles.app_role which does not exist.
-- This fix uses the established user_roles + roles join pattern used by
-- is_admin(), has_role(), and other working RLS helpers.

CREATE OR REPLACE FUNCTION public.can_manage_opportunities()
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1
    FROM public.user_roles ur
    JOIN public.roles r ON r.id = ur.role_id
    WHERE ur.user_id = auth.uid()
      AND r.name IN ('platform_admin', 'content_manager', 'super_admin')
  );
END;
$$;
