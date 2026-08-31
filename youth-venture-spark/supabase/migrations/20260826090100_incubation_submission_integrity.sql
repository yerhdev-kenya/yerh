-- ============================================================================
-- FIX: a founder could self-validate their own incubation milestones and
-- self-issue a real incubation certificate, with no mentor or admission
-- ever involved.
--
-- Two gaps, found together:
--
-- 1. incubation_submissions_insert_via_venture_owner (20260725101900) lets
--    any venture owner insert a submission for any program/milestone, with
--    no check that the venture was ever admitted into that program (no
--    active mentorship_matches row with pathway = 'virtual_incubation').
--
-- 2. incubation_submissions_update_owner_mentor_or_admin (20260819095000)
--    grants the venture owner the SAME row-level UPDATE access as the
--    matched mentor or an admin — its WITH CHECK clause never restricts
--    which `status` value the owner is allowed to write. The app's own form
--    always submits status = 'pending', but RLS — not the form — is the
--    real security boundary. Any authenticated request from the owner can
--    set status = 'complete' directly, and issue_incubation_certificate()
--    trusts that column completely.
--
-- Fix: the owner may create/update their own submission, but only while it
-- stays 'pending' (uploading or replacing their file). Only a mentor matched
-- to that venture, or an admin, may move a submission to 'complete' or
-- 'needs_revision'. Insertion additionally requires the venture to hold an
-- active virtual_incubation match — no more submitting into a program a
-- founder was never admitted to.
--
-- issue_incubation_certificate() gets the same admission check added as
-- defense in depth, so a certificate can never be issued for a venture that
-- was never actually admitted, even if some future code path recreates the
-- submission-integrity bug some other way.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Reusable admission check: is this venture actively in the virtual
--    incubation pathway? SECURITY DEFINER so it can read mentorship_matches
--    without granting the caller broader SELECT rights on that table.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_venture_admitted_to_incubation(p_venture_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.mentorship_matches m
    WHERE m.venture_id = p_venture_id
      AND m.pathway = 'virtual_incubation'
      AND m.status IN ('active', 'completed')
  );
$$;

REVOKE EXECUTE ON FUNCTION public.is_venture_admitted_to_incubation(UUID) FROM anon;

-- ----------------------------------------------------------------------------
-- 2. INSERT: owner may only submit for a venture actually admitted to the
--    pathway. Admins keep an unconditional bypass for support/correction.
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "incubation_submissions_insert_via_venture_owner" ON public.incubation_submissions;
CREATE POLICY "incubation_submissions_insert_owner_if_admitted_or_admin" ON public.incubation_submissions
  FOR INSERT WITH CHECK (
    public.is_admin()
    OR (
      EXISTS (
        SELECT 1 FROM public.ventures v
        WHERE v.id = incubation_submissions.venture_id AND v.owner_id = auth.uid()
      )
      AND public.is_venture_admitted_to_incubation(incubation_submissions.venture_id)
    )
  );

-- ----------------------------------------------------------------------------
-- 3. UPDATE: split the owner's access from the mentor/admin's access.
--    - USING stays permissive enough that all three roles can locate their
--      row (needed for the WITH CHECK to even be evaluated on their write).
--    - WITH CHECK is where the real restriction lives: the owner's write is
--      only accepted if the row still reads 'pending' afterwards. Setting
--      'complete' or 'needs_revision' requires being the matched mentor or
--      an admin.
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "incubation_submissions_update_owner_mentor_or_admin" ON public.incubation_submissions;
CREATE POLICY "incubation_submissions_update_owner_mentor_or_admin" ON public.incubation_submissions
  FOR UPDATE USING (
    public.is_admin()
    OR public.is_mentor_for_venture(venture_id)
    OR EXISTS (
      SELECT 1 FROM public.ventures v
      WHERE v.id = incubation_submissions.venture_id AND v.owner_id = auth.uid()
    )
  )
  WITH CHECK (
    public.is_admin()
    OR public.is_mentor_for_venture(venture_id)
    OR (
      EXISTS (
        SELECT 1 FROM public.ventures v
        WHERE v.id = incubation_submissions.venture_id AND v.owner_id = auth.uid()
      )
      AND status = 'pending'
    )
  );

COMMENT ON POLICY "incubation_submissions_update_owner_mentor_or_admin" ON public.incubation_submissions IS
  'The venture owner may update their own submission (e.g. replace the file) but WITH CHECK holds them to status = pending. Only a mentor matched to the venture, or an admin, can write complete/needs_revision — this is the whole enforcement point behind a mentor "signing off" a milestone.';

-- ----------------------------------------------------------------------------
-- 4. Defense in depth: issue_incubation_certificate() also confirms the
--    venture was actually admitted, not just that every milestone row
--    happens to read 'complete'.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.issue_incubation_certificate(p_venture_id UUID, p_program_id UUID)
RETURNS public.certificates
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_owner UUID;
  v_total INTEGER;
  v_complete INTEGER;
  v_program public.incubation_programs;
  v_cert public.certificates;
  v_cert_number TEXT;
BEGIN
  SELECT owner_id INTO v_owner FROM public.ventures WHERE id = p_venture_id;
  IF v_owner IS NULL THEN
    RAISE EXCEPTION 'venture not found';
  END IF;
  IF v_owner IS DISTINCT FROM auth.uid() AND NOT public.is_admin() THEN
    RAISE EXCEPTION 'not authorized for this venture';
  END IF;

  IF NOT public.is_venture_admitted_to_incubation(p_venture_id) THEN
    RAISE EXCEPTION 'this venture was never admitted to the incubation pathway';
  END IF;

  SELECT count(*) INTO v_total FROM public.incubation_milestones WHERE program_id = p_program_id;
  SELECT count(*) INTO v_complete FROM public.incubation_submissions s
    JOIN public.incubation_milestones m ON m.id = s.milestone_id
    WHERE m.program_id = p_program_id AND s.venture_id = p_venture_id AND s.status = 'complete';

  IF v_total = 0 OR v_complete < v_total THEN
    RAISE EXCEPTION 'incubation milestones not yet complete (% of %)', v_complete, v_total;
  END IF;

  SELECT * INTO v_cert FROM public.certificates WHERE user_id = v_owner AND certificate_type = 'incubation' AND reference_id = p_program_id;
  IF FOUND THEN
    RETURN v_cert;
  END IF;

  SELECT * INTO v_program FROM public.incubation_programs WHERE id = p_program_id;
  v_cert_number := 'YERH-INC-' || to_char(TIMEZONE('utc', NOW()), 'YYYYMM') || '-' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 6));

  INSERT INTO public.certificates (certificate_number, user_id, certificate_type, reference_id, verification_url)
  VALUES (v_cert_number, v_owner, 'incubation', p_program_id, '/verify/' || v_cert_number)
  RETURNING * INTO v_cert;

  PERFORM public.log_audit('certificate_issued', 'certificate', v_cert.id, jsonb_build_object('certificate_type', 'incubation', 'venture_id', p_venture_id, 'program_id', p_program_id));

  INSERT INTO public.notifications (user_id, type, title, body, link_path)
  VALUES (v_owner, 'certificate_issued', 'Incubation certificate issued', format('Congratulations - you completed "%s".', v_program.title), '/certificates/' || v_cert.id);

  RETURN v_cert;
END;
$$;
