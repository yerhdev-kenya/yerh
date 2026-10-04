CREATE OR REPLACE FUNCTION public.get_event_capacities()
RETURNS TABLE(event_id UUID, registered_count BIGINT)
LANGUAGE sql
SECURITY DEFINER
AS $$
  SELECT event_id, COUNT(*) as registered_count
  FROM public.event_registrations
  GROUP BY event_id;
$$;
