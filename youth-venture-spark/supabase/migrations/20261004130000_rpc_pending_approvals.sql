CREATE OR REPLACE FUNCTION get_pending_group_approvals()
RETURNS TABLE (
  id UUID,
  group_id UUID,
  user_id UUID,
  role TEXT,
  status TEXT,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ,
  group_name TEXT,
  applicant_name TEXT,
  applicant_email TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Only allow platform_admin or content_manager to run this
  IF NOT EXISTS (
    SELECT 1 FROM user_roles ur
    JOIN roles r ON ur.role_id = r.id
    WHERE ur.user_id = auth.uid() AND r.name IN ('platform_admin', 'content_manager')
  ) THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;

  RETURN QUERY
  SELECT 
    gm.id,
    gm.group_id,
    gm.user_id,
    gm.role,
    gm.status,
    gm.created_at,
    gm.updated_at,
    g.name AS group_name,
    p.full_name AS applicant_name,
    p.email AS applicant_email
  FROM group_members gm
  JOIN groups g ON gm.group_id = g.id
  JOIN profiles p ON gm.user_id = p.id
  WHERE gm.status = 'pending'
  ORDER BY gm.created_at DESC;
END;
$$;
