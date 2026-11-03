
-- Fix: "Internal server error" when registering interest in an opportunity


-- Normalise any existing rows so the new constraint can be added.
UPDATE public.contacts
   SET email = lower(btrim(email))
 WHERE email <> lower(btrim(email));

-- Keep emails normalised for every future writer, not just the edge function.
CREATE OR REPLACE FUNCTION public.normalise_contact_email()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.email := lower(btrim(NEW.email));
  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.normalise_contact_email() FROM PUBLIC;

DROP TRIGGER IF EXISTS trg_normalise_contact_email ON public.contacts;
CREATE TRIGGER trg_normalise_contact_email
  BEFORE INSERT OR UPDATE OF email ON public.contacts
  FOR EACH ROW EXECUTE FUNCTION public.normalise_contact_email();

-- The constraint ON CONFLICT (email) needs.
ALTER TABLE public.contacts
  ADD CONSTRAINT contacts_email_key UNIQUE (email);
