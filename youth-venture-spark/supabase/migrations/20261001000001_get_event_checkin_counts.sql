CREATE OR REPLACE FUNCTION public.get_event_checkin_counts()
RETURNS TABLE(event_id UUID, checkin_count BIGINT)
LANGUAGE sql
SECURITY DEFINER
AS $$
  SELECT event_id, COUNT(*) as checkin_count
  FROM public.event_registrations
  WHERE attended = TRUE OR checkin_time IS NOT NULL
  GROUP BY event_id;
$$;
