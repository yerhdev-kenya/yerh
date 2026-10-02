-- Migration: 20261001100000_dynamic_user_groups.sql

CREATE TABLE groups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  description TEXT,
  is_open_for_applications BOOLEAN DEFAULT false,
  parent_group_id UUID REFERENCES groups(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE group_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID REFERENCES groups(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT DEFAULT 'member',
  status TEXT DEFAULT 'active',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(group_id, user_id)
);

CREATE TABLE event_groups (
  event_id UUID NOT NULL, -- references events(id) but may need to exist first or no fkey if events is complex. Assuming events exists.
  group_id UUID REFERENCES groups(id) ON DELETE CASCADE,
  PRIMARY KEY (event_id, group_id)
);

CREATE TABLE course_groups (
  course_id UUID NOT NULL, -- references courses(id)
  group_id UUID REFERENCES groups(id) ON DELETE CASCADE,
  PRIMARY KEY (course_id, group_id)
);

-- Note: In a full schema, event_id would REFERENCES events(id) and course_id REFERENCES courses(id).
-- Adding those constraints assuming events and courses exist:
ALTER TABLE event_groups ADD CONSTRAINT fk_event_groups_event FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE;
ALTER TABLE course_groups ADD CONSTRAINT fk_course_groups_course FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE;

-- Enable RLS
ALTER TABLE groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE group_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE event_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE course_groups ENABLE ROW LEVEL SECURITY;

-- Admins can do everything. For this simple schema, assuming a role or checking `profiles.role = 'admin'`
-- Let's create an admin function to check if the user is admin
-- Or simply allow read for all authenticated users, and insert/update for admins.
-- Actually, the prompt says "users can read groups they are in, public can read groups that are open for applications"

CREATE POLICY "Public can read open groups" ON groups
  FOR SELECT USING (is_open_for_applications = true);

CREATE POLICY "Users can read groups they are in" ON groups
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM group_members
      WHERE group_members.group_id = groups.id
      AND group_members.user_id = auth.uid()
      AND group_members.status = 'active'
    )
  );

-- Assuming we have a way to identify admins, for now we will just use a simplistic admin check based on profiles.
-- Assuming profiles exist with role 'admin'
CREATE POLICY "Admins can do everything on groups" ON groups
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM user_roles ur 
      JOIN roles r ON ur.role_id = r.id 
      WHERE ur.user_id = auth.uid() AND r.name IN ('platform_admin', 'content_manager')
    )
  );

CREATE POLICY "Users can read their own memberships" ON group_members
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can insert their own memberships as pending" ON group_members
  FOR INSERT WITH CHECK (
    user_id = auth.uid() AND status = 'pending'
  );

CREATE POLICY "Admins can do everything on group_members" ON group_members
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM user_roles ur 
      JOIN roles r ON ur.role_id = r.id 
      WHERE ur.user_id = auth.uid() AND r.name IN ('platform_admin', 'content_manager')
    )
  );

CREATE POLICY "Public read event_groups" ON event_groups
  FOR SELECT USING (true);

CREATE POLICY "Admins can do everything on event_groups" ON event_groups
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM user_roles ur 
      JOIN roles r ON ur.role_id = r.id 
      WHERE ur.user_id = auth.uid() AND r.name IN ('platform_admin', 'content_manager')
    )
  );

CREATE POLICY "Public read course_groups" ON course_groups
  FOR SELECT USING (true);

CREATE POLICY "Admins can do everything on course_groups" ON course_groups
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM user_roles ur 
      JOIN roles r ON ur.role_id = r.id 
      WHERE ur.user_id = auth.uid() AND r.name = 'admin'
    )
  );

-- NOTE: events and courses RLS policies should ideally be updated to allow access
-- if the user is a member of an associated group.
-- E.g.:
-- CREATE POLICY "Users can read events via groups" ON events
--   FOR SELECT USING (
--     EXISTS (
--       SELECT 1 FROM event_groups eg
--       JOIN group_members gm ON gm.group_id = eg.group_id
--       WHERE eg.event_id = events.id AND gm.user_id = auth.uid() AND gm.status = 'active'
--     )
--   );
