-- ============================================================================
-- Onboarding Persistence & User Guidance State
--
-- Adds:
--   - interests: Array of sectors/areas the user wants to explore.
--   - goals: Array of milestones the user aims to achieve in 6 months.
--   - onboarding_completed_at: Timestamp when the user finished the wizard.
--   - user_guidance_state: JSONB map for tracking dismissed cards, checklist
--     progress, and interactive feature tours.
--
-- Rollback notes:
--   ALTER TABLE public.profiles
--     DROP COLUMN IF EXISTS interests,
--     DROP COLUMN IF EXISTS goals,
--     DROP COLUMN IF EXISTS onboarding_completed_at,
--     DROP COLUMN IF EXISTS user_guidance_state;
-- ============================================================================

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS interests TEXT[],
  ADD COLUMN IF NOT EXISTS goals TEXT[],
  ADD COLUMN IF NOT EXISTS onboarding_completed_at TIMESTAMP WITH TIME ZONE,
  ADD COLUMN IF NOT EXISTS user_guidance_state JSONB DEFAULT '{}'::jsonb;

COMMENT ON COLUMN public.profiles.interests IS 'Selected industry/technology interests picked during onboarding.';
COMMENT ON COLUMN public.profiles.goals IS '6-month objectives selected during founder/user onboarding.';
COMMENT ON COLUMN public.profiles.onboarding_completed_at IS 'When the user completed the onboarding wizard.';
COMMENT ON COLUMN public.profiles.user_guidance_state IS 'Tracks dismissal of guidance widgets, checklist item completions, and UI tours.';
