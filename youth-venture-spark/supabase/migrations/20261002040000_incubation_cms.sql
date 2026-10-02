-- ============================================================================
-- Incubation Pathway CMS: Dynamic Stages, Templates & Deliverable Checklists
--
-- Tables:
--   1. incubation_programs: Extended with track_code, is_active, updated_at.
--   2. incubation_milestones: Extended with order_index, estimated_weeks, is_active.
--   3. incubation_milestone_resources: Attaches library resources/templates to stages.
--   4. incubation_milestone_checklist_items: Discrete deliverable requirements per stage.
--
-- Rollback notes:
--   DROP TABLE IF EXISTS public.incubation_milestone_checklist_items CASCADE;
--   DROP TABLE IF EXISTS public.incubation_milestone_resources CASCADE;
--   ALTER TABLE public.incubation_milestones DROP COLUMN IF EXISTS order_index, DROP COLUMN IF EXISTS estimated_weeks, DROP COLUMN IF EXISTS is_active;
--   ALTER TABLE public.incubation_programs DROP COLUMN IF EXISTS track_code, DROP COLUMN IF EXISTS is_active;
-- ============================================================================

-- 1. Extend incubation_programs if needed
ALTER TABLE IF EXISTS public.incubation_programs
  ADD COLUMN IF NOT EXISTS track_code TEXT DEFAULT 'core',
  ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true;

-- 2. Extend incubation_milestones if needed
ALTER TABLE IF EXISTS public.incubation_milestones
  ADD COLUMN IF NOT EXISTS order_index INTEGER DEFAULT 1,
  ADD COLUMN IF NOT EXISTS estimated_weeks INTEGER DEFAULT 2,
  ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true;

-- 3. Milestone Resources (Junction to resource library)
CREATE TABLE IF NOT EXISTS public.incubation_milestone_resources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  milestone_id UUID REFERENCES public.incubation_milestones(id) ON DELETE CASCADE NOT NULL,
  resource_id UUID REFERENCES public.resources(id) ON DELETE CASCADE NOT NULL,
  is_required_template BOOLEAN DEFAULT false,
  instructions TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  UNIQUE(milestone_id, resource_id)
);

CREATE INDEX IF NOT EXISTS idx_milestone_resources_milestone ON public.incubation_milestone_resources(milestone_id);

ALTER TABLE public.incubation_milestone_resources ENABLE ROW LEVEL SECURITY;

CREATE POLICY "milestone_resources_select_all" ON public.incubation_milestone_resources
  FOR SELECT USING (true);

CREATE POLICY "milestone_resources_admin_all" ON public.incubation_milestone_resources
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- 4. Milestone Deliverable Checklist Items
CREATE TABLE IF NOT EXISTS public.incubation_milestone_checklist_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  milestone_id UUID REFERENCES public.incubation_milestones(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  is_required BOOLEAN DEFAULT true,
  order_index INTEGER DEFAULT 1,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_milestone_checklist_milestone ON public.incubation_milestone_checklist_items(milestone_id);

ALTER TABLE public.incubation_milestone_checklist_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "milestone_checklist_select_all" ON public.incubation_milestone_checklist_items
  FOR SELECT USING (true);

CREATE POLICY "milestone_checklist_admin_all" ON public.incubation_milestone_checklist_items
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Comments
COMMENT ON TABLE public.incubation_milestone_resources IS 'Templates and guide documents attached to specific incubation milestones.';
COMMENT ON TABLE public.incubation_milestone_checklist_items IS 'Actionable checklist items and deliverable requirements for an incubation stage.';
