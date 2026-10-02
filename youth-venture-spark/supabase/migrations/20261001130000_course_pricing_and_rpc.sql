-- Migration: 20261001130000_course_pricing_and_rpc.sql

-- 1. Create course_pricing_rules table
CREATE TABLE public.course_pricing_rules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    course_id UUID REFERENCES public.courses(id) ON DELETE CASCADE NOT NULL,
    group_id UUID REFERENCES public.groups(id) ON DELETE CASCADE NOT NULL,
    discount_percentage NUMERIC DEFAULT 0 CHECK (discount_percentage >= 0 AND discount_percentage <= 100),
    override_price NUMERIC,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(course_id, group_id)
);

ALTER TABLE public.course_pricing_rules ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read course_pricing_rules" ON public.course_pricing_rules
  FOR SELECT USING (true);

CREATE POLICY "Admins can manage course_pricing_rules" ON public.course_pricing_rules
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.user_roles ur 
      JOIN public.roles r ON ur.role_id = r.id 
      WHERE ur.user_id = auth.uid() AND r.name IN ('platform_admin', 'content_manager')
    )
  );

-- 2. Create RPC function for effective groups
-- This recursive CTE finds all groups a user belongs to, AND all parent groups they inherit from.
CREATE OR REPLACE FUNCTION get_user_effective_groups(p_user_id UUID)
RETURNS SETOF UUID AS 
BEGIN
  RETURN QUERY
  WITH RECURSIVE group_hierarchy AS (
      -- Base case: Groups the user is directly a member of (active)
      SELECT g.id, g.parent_group_id
      FROM public.groups g
      JOIN public.group_members gm ON gm.group_id = g.id
      WHERE gm.user_id = p_user_id AND gm.status = 'active'
      
      UNION
      
      -- Recursive step: Inherit parent groups
      SELECT parent.id, parent.parent_group_id
      FROM public.groups parent
      JOIN group_hierarchy child ON parent.id = child.parent_group_id
  )
  SELECT DISTINCT id FROM group_hierarchy;
END;
 LANGUAGE plpgsql SECURITY DEFINER;
