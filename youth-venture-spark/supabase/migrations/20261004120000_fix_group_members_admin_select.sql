-- Fix: Admins could not read all group_members rows because the FOR ALL policy
-- does not apply to SELECT when a separate SELECT policy also exists.
-- PostgreSQL ORs all applicable policies: user_id = auth.uid() blocked cross-user reads.
-- Solution: drop the generic SELECT policy and replace with one that allows both
-- own rows AND admin reads.

DROP POLICY IF EXISTS "Users can read their own memberships" ON group_members;
DROP POLICY IF EXISTS "Admins can do everything on group_members" ON group_members;

-- Users can read their own rows; admins can read all rows.
CREATE POLICY "Select group_members" ON group_members
  FOR SELECT USING (
    user_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM user_roles ur
      JOIN roles r ON ur.role_id = r.id
      WHERE ur.user_id = auth.uid()
        AND r.name IN ('platform_admin', 'content_manager')
    )
  );

-- Admins only for writes (insert/update/delete).
CREATE POLICY "Admins manage group_members" ON group_members
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM user_roles ur
      JOIN roles r ON ur.role_id = r.id
      WHERE ur.user_id = auth.uid()
        AND r.name IN ('platform_admin', 'content_manager')
    )
  );
