-- ============================================================================
-- SEC-004 — privacy notices, consent capture and data use controls.
--
-- "The platform shall include privacy notices, consent capture and data use
-- controls for reporting, certificates, mentor matching and success story
-- publication. User consent can be viewed and exported by admin."
--
-- profiles.data_consent / story_consent already existed as booleans captured
-- at registration, but with no record of *when* consent was given — not
-- auditable, and nothing an admin could inspect. This adds timestamps,
-- stamped automatically the first time each flag is set true, and exposes
-- both through admin_list_users() so AdminUsers can show and export them.
-- ============================================================================

ALTER TABLE public.profiles
  ADD COLUMN data_consent_at TIMESTAMPTZ,
  ADD COLUMN story_consent_at TIMESTAMPTZ;

-- Backfill: both flags already existed, so anyone currently consented has no
-- recorded moment of consent. created_at is the closest honest approximation
-- — consent is captured at registration — rather than leaving it null and
-- implying consent was never given.
UPDATE public.profiles SET data_consent_at = created_at WHERE data_consent AND data_consent_at IS NULL;
UPDATE public.profiles SET story_consent_at = created_at WHERE story_consent AND story_consent_at IS NULL;

CREATE OR REPLACE FUNCTION public.stamp_consent_timestamps()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.data_consent AND NOT OLD.data_consent THEN
    NEW.data_consent_at := TIMEZONE('utc'::text, NOW());
  ELSIF NOT NEW.data_consent THEN
    NEW.data_consent_at := NULL;
  END IF;

  IF NEW.story_consent AND NOT OLD.story_consent THEN
    NEW.story_consent_at := TIMEZONE('utc'::text, NOW());
  ELSIF NOT NEW.story_consent THEN
    NEW.story_consent_at := NULL;
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER stamp_consent_timestamps
  BEFORE UPDATE OF data_consent, story_consent ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.stamp_consent_timestamps();

COMMENT ON COLUMN public.profiles.data_consent_at IS
  'When data_consent was last switched on. Cleared on withdrawal so it never misrepresents current consent as historical. Maintained by the stamp_consent_timestamps trigger, not set directly by clients.';
COMMENT ON COLUMN public.profiles.story_consent_at IS
  'When story_consent was last switched on. Cleared on withdrawal. Maintained by the stamp_consent_timestamps trigger, not set directly by clients.';

-- admin_list_users() gains the consent columns admin needs to view and
-- export consent (the SEC-004 acceptance criterion). Signature (return
-- shape) changes, so callers regenerate database.types.ts — this is exactly
-- the "useAdmin.ts is Stephen's, frozen contract" case the delivery plan
-- calls out: the type changes, not the call sites.
--
-- Changing RETURNS TABLE columns requires DROP + CREATE, not CREATE OR
-- REPLACE (Postgres: "cannot change return type of existing function").
DROP FUNCTION IF EXISTS public.admin_list_users();

CREATE FUNCTION public.admin_list_users()
RETURNS TABLE (
  id UUID,
  email TEXT,
  full_name TEXT,
  role_id BIGINT,
  role_name TEXT,
  email_confirmed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ,
  data_consent BOOLEAN,
  data_consent_at TIMESTAMPTZ,
  story_consent BOOLEAN,
  story_consent_at TIMESTAMPTZ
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
    u.created_at,
    p.data_consent,
    p.data_consent_at,
    p.story_consent,
    p.story_consent_at
  FROM auth.users u
  JOIN public.profiles p ON p.id = u.id
  LEFT JOIN public.user_roles ur ON ur.user_id = u.id
  LEFT JOIN public.roles r ON r.id = ur.role_id
  WHERE public.is_admin()
  ORDER BY u.created_at DESC;
$$;
