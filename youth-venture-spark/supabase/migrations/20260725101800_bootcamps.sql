-- ============================================================================
-- 4. MODULE 3: VIRTUAL BOOTCAMPS & WORKSHOPS
-- ============================================================================

-- Live events, bootcamps, and workshops
CREATE TABLE public.events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  delivery_mode TEXT CHECK (delivery_mode IN ('virtual', 'hybrid', 'in_person')) NOT NULL,
  meeting_link TEXT,
  start_time TIMESTAMP WITH TIME ZONE NOT NULL,
  end_time TIMESTAMP WITH TIME ZONE NOT NULL,
  capacity INTEGER,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- User registration and attendance logs
CREATE TABLE public.event_registrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID REFERENCES public.events(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  attended BOOLEAN DEFAULT FALSE NOT NULL,
  checkin_time TIMESTAMP WITH TIME ZONE,
  registered_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  UNIQUE (event_id, user_id)
);

-- Post-event user feedback submissions
CREATE TABLE public.event_feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID REFERENCES public.events(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  rating INTEGER CHECK (rating BETWEEN 1 AND 5) NOT NULL,
  feedback_text TEXT,
  submitted_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  UNIQUE (event_id, user_id)
);

CREATE INDEX idx_events_created_by ON public.events(created_by);
CREATE INDEX idx_event_registrations_event_id ON public.event_registrations(event_id);
CREATE INDEX idx_event_registrations_user_id ON public.event_registrations(user_id);
CREATE INDEX idx_event_feedback_event_id ON public.event_feedback(event_id);
CREATE INDEX idx_event_feedback_user_id ON public.event_feedback(user_id);

-- ============================================================================
-- ROW-LEVEL SECURITY
-- ============================================================================

ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_feedback ENABLE ROW LEVEL SECURITY;

-- events: browsable schedule; managed by their organizer or admins
CREATE POLICY "events_select_authenticated" ON public.events
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "events_insert_own" ON public.events
  FOR INSERT WITH CHECK (created_by = auth.uid() OR public.is_admin());

CREATE POLICY "events_update_own_or_admin" ON public.events
  FOR UPDATE USING (created_by = auth.uid() OR public.is_admin())
  WITH CHECK (created_by = auth.uid() OR public.is_admin());

CREATE POLICY "events_delete_own_or_admin" ON public.events
  FOR DELETE USING (created_by = auth.uid() OR public.is_admin());

-- event_registrations: a participant manages their own registration;
-- the event organizer can also see who has registered
CREATE POLICY "event_registrations_select_own_or_organizer_or_admin" ON public.event_registrations
  FOR SELECT USING (
    user_id = auth.uid() OR public.is_admin() OR EXISTS (
      SELECT 1 FROM public.events e
      WHERE e.id = event_registrations.event_id AND e.created_by = auth.uid()
    )
  );

CREATE POLICY "event_registrations_insert_own" ON public.event_registrations
  FOR INSERT WITH CHECK (user_id = auth.uid() OR public.is_admin());

CREATE POLICY "event_registrations_update_own_or_organizer_or_admin" ON public.event_registrations
  FOR UPDATE USING (
    user_id = auth.uid() OR public.is_admin() OR EXISTS (
      SELECT 1 FROM public.events e
      WHERE e.id = event_registrations.event_id AND e.created_by = auth.uid()
    )
  )
  WITH CHECK (
    user_id = auth.uid() OR public.is_admin() OR EXISTS (
      SELECT 1 FROM public.events e
      WHERE e.id = event_registrations.event_id AND e.created_by = auth.uid()
    )
  );

CREATE POLICY "event_registrations_delete_own_or_admin" ON public.event_registrations
  FOR DELETE USING (user_id = auth.uid() OR public.is_admin());

-- event_feedback: a participant manages their own feedback;
-- the event organizer can read submitted feedback
CREATE POLICY "event_feedback_select_own_or_organizer_or_admin" ON public.event_feedback
  FOR SELECT USING (
    user_id = auth.uid() OR public.is_admin() OR EXISTS (
      SELECT 1 FROM public.events e
      WHERE e.id = event_feedback.event_id AND e.created_by = auth.uid()
    )
  );

CREATE POLICY "event_feedback_insert_own" ON public.event_feedback
  FOR INSERT WITH CHECK (user_id = auth.uid() OR public.is_admin());

CREATE POLICY "event_feedback_update_own_or_admin" ON public.event_feedback
  FOR UPDATE USING (user_id = auth.uid() OR public.is_admin())
  WITH CHECK (user_id = auth.uid() OR public.is_admin());

CREATE POLICY "event_feedback_delete_own_or_admin" ON public.event_feedback
  FOR DELETE USING (user_id = auth.uid() OR public.is_admin());
