-- ============================================================================
-- Mentorship package — MEN-004, MEN-005, MEN-006, MEN-008.
--
-- MEN-004 (Must): "Mentors and mentees shall have a shared mentorship
-- workspace with goals, agreed schedule, session notes, action items and
-- document uploads." Sessions/notes/action_items/feedback already existed
-- (mentorship_sessions), but only reachable from the mentor's dashboard —
-- mentees had no workspace view at all, and there was no "goals" field and
-- no document uploads. This adds both.
--
-- MEN-005 (Should): "meeting scheduling ... with notifications" — scheduling
-- already worked (mentorship_sessions insert); this adds a meeting_link
-- column and a trigger notifying both participants when a session is
-- scheduled, matching the existing notify_event_registration() pattern.
--
-- MEN-006 (Must): "capture mentor and mentee feedback after sessions ...
-- visible to admin." mentor_feedback/mentee_feedback columns already
-- existed; the gap was purely that mentees had no UI to write theirs
-- (frontend-only fix, no schema change needed for that half).
--
-- MEN-008 (Should): "allow mentors to flag issues or request intervention
-- ... Admin receives and tracks." New mentorship_escalations table plus a
-- fan-out trigger to every platform_admin, mirroring the "trigger fans
-- notifications out" pattern the delivery plan describes for the messaging
-- platform, at admin-count scale rather than user-count scale.
-- ============================================================================

ALTER TABLE public.mentorship_matches
  ADD COLUMN goals TEXT;

ALTER TABLE public.mentorship_sessions
  ADD COLUMN meeting_link TEXT;

-- ----------------------------------------------------------------------------
-- Documents — reuses the existing `documents` storage bucket and its
-- {uid}/... ownership policy (20260819090600_storage_buckets.sql); this
-- table just tracks which match an uploaded file belongs to.
-- ----------------------------------------------------------------------------
CREATE TABLE public.mentorship_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id UUID REFERENCES public.mentorship_matches(id) ON DELETE CASCADE NOT NULL,
  uploaded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  file_path TEXT NOT NULL,
  file_name TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

CREATE INDEX idx_mentorship_documents_match ON public.mentorship_documents(match_id);

ALTER TABLE public.mentorship_documents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "mentorship_documents_select_via_match" ON public.mentorship_documents
  FOR SELECT USING (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.mentorship_matches m
      WHERE m.id = match_id AND (m.mentor_id = auth.uid() OR m.mentee_id = auth.uid())
    )
  );

CREATE POLICY "mentorship_documents_insert_via_match" ON public.mentorship_documents
  FOR INSERT WITH CHECK (
    uploaded_by = auth.uid() AND EXISTS (
      SELECT 1 FROM public.mentorship_matches m
      WHERE m.id = match_id AND (m.mentor_id = auth.uid() OR m.mentee_id = auth.uid())
    )
  );

CREATE POLICY "mentorship_documents_delete_own_or_admin" ON public.mentorship_documents
  FOR DELETE USING (uploaded_by = auth.uid() OR public.is_admin());

-- ----------------------------------------------------------------------------
-- Escalations (MEN-008) — mentor-raised only, per the spec wording ("allow
-- mentors to flag issues"). Admin resolves; both participants can see the
-- thread on their own match so a mentee understands why the incubation team
-- got involved.
-- ----------------------------------------------------------------------------
CREATE TABLE public.mentorship_escalations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id UUID REFERENCES public.mentorship_matches(id) ON DELETE CASCADE NOT NULL,
  raised_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL NOT NULL,
  reason TEXT NOT NULL,
  status TEXT CHECK (status IN ('open', 'resolved')) DEFAULT 'open' NOT NULL,
  admin_notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  resolved_at TIMESTAMP WITH TIME ZONE,
  resolved_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL
);

CREATE INDEX idx_mentorship_escalations_match ON public.mentorship_escalations(match_id);
CREATE INDEX idx_mentorship_escalations_status ON public.mentorship_escalations(status);

ALTER TABLE public.mentorship_escalations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "mentorship_escalations_select_participant_or_admin" ON public.mentorship_escalations
  FOR SELECT USING (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.mentorship_matches m
      WHERE m.id = match_id AND (m.mentor_id = auth.uid() OR m.mentee_id = auth.uid())
    )
  );

CREATE POLICY "mentorship_escalations_insert_mentor" ON public.mentorship_escalations
  FOR INSERT WITH CHECK (
    raised_by = auth.uid() AND EXISTS (
      SELECT 1 FROM public.mentorship_matches m
      WHERE m.id = match_id AND m.mentor_id = auth.uid()
    )
  );

CREATE POLICY "mentorship_escalations_update_admin" ON public.mentorship_escalations
  FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());

-- ----------------------------------------------------------------------------
-- Notifications
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.notify_session_scheduled()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_match public.mentorship_matches;
BEGIN
  SELECT * INTO v_match FROM public.mentorship_matches WHERE id = NEW.match_id;
  INSERT INTO public.notifications (user_id, type, title, body, link_path) VALUES
    (v_match.mentor_id, 'session_scheduled', 'Mentorship session scheduled',
     format('A session is scheduled for %s.', to_char(NEW.scheduled_at, 'DD Mon YYYY, HH24:MI')),
     '/mentor'),
    (v_match.mentee_id, 'session_scheduled', 'Mentorship session scheduled',
     format('A session is scheduled for %s.', to_char(NEW.scheduled_at, 'DD Mon YYYY, HH24:MI')),
     '/mentorship');
  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.notify_session_scheduled() FROM PUBLIC;

DROP TRIGGER IF EXISTS trg_notify_session_scheduled ON public.mentorship_sessions;
CREATE TRIGGER trg_notify_session_scheduled
  AFTER INSERT ON public.mentorship_sessions
  FOR EACH ROW EXECUTE FUNCTION public.notify_session_scheduled();

CREATE OR REPLACE FUNCTION public.notify_mentorship_escalation()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_admin RECORD;
BEGIN
  FOR v_admin IN
    SELECT ur.user_id FROM public.user_roles ur
    JOIN public.roles r ON r.id = ur.role_id
    WHERE r.name = 'platform_admin'
  LOOP
    INSERT INTO public.notifications (user_id, type, title, body, link_path)
    VALUES (
      v_admin.user_id, 'mentorship_escalation', 'Mentor escalation raised',
      NEW.reason, '/admin/mentorship'
    );
  END LOOP;
  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.notify_mentorship_escalation() FROM PUBLIC;

DROP TRIGGER IF EXISTS trg_notify_mentorship_escalation ON public.mentorship_escalations;
CREATE TRIGGER trg_notify_mentorship_escalation
  AFTER INSERT ON public.mentorship_escalations
  FOR EACH ROW EXECUTE FUNCTION public.notify_mentorship_escalation();
