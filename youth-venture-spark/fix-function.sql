CREATE OR REPLACE FUNCTION public.can_manage_opportunities()
RETURNS boolean AS $$
BEGIN
    RETURN public.has_role('platform_admin') OR public.has_role('content_manager') OR public.has_role('super_admin');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
