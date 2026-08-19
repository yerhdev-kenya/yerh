import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/client";
import { useAuth } from "@/app/auth-context";
import type {
  EventRow,
  EventInsert,
  EventRegistration,
  EventFeedback,
  EventResource,
} from "@/lib/rows";

export function useEvents() {
  return useQuery({
    queryKey: ["events"],
    queryFn: async (): Promise<EventRow[]> => {
      const { data, error } = await supabase
        .from("events")
        .select("*")
        .eq("is_published", true)
        .order("start_time", { ascending: true });
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useEvent(id: string | undefined) {
  return useQuery({
    queryKey: ["events", id],
    queryFn: async (): Promise<(EventRow & { event_resources: EventResource[] }) | null> => {
      if (!id) return null;
      const { data, error } = await supabase
        .from("events")
        .select("*, event_resources(*)")
        .eq("id", id)
        .single();
      if (error) throw error;
      return data as unknown as EventRow & { event_resources: EventResource[] };
    },
    enabled: !!id,
  });
}

/**
 * Registered-seat count per event, keyed by event id.
 *
 * One flat `event_id` select grouped client-side — cheap at this scale and it
 * avoids maintaining a database view just for a badge.
 */
export function useEventCapacities() {
  return useQuery({
    queryKey: ["event_registrations", "counts"],
    queryFn: async (): Promise<Record<string, number>> => {
      const { data, error } = await supabase.from("event_registrations").select("event_id");
      if (error) throw error;
      const counts: Record<string, number> = {};
      for (const row of data ?? []) {
        counts[row.event_id] = (counts[row.event_id] ?? 0) + 1;
      }
      return counts;
    },
    staleTime: 30_000,
  });
}

export function useMyEventRegistrations() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["event_registrations", "mine", user?.id],
    queryFn: async (): Promise<(EventRegistration & { events: EventRow })[]> => {
      const { data, error } = await supabase
        .from("event_registrations")
        .select("*, events(*)")
        .order("registered_at", { ascending: false });
      if (error) throw error;
      return data as unknown as (EventRegistration & { events: EventRow })[];
    },
    enabled: !!user,
  });
}

export function useEventRegistration(eventId: string | undefined) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["event_registrations", user?.id, eventId],
    queryFn: async (): Promise<EventRegistration | null> => {
      if (!user || !eventId) return null;
      const { data, error } = await supabase
        .from("event_registrations")
        .select("*")
        .eq("event_id", eventId)
        .eq("user_id", user.id)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!user && !!eventId,
  });
}

export function useRegisterForEvent() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (eventId: string) => {
      if (!user) throw new Error("Sign in to register.");
      const { data, error } = await supabase
        .from("event_registrations")
        .insert({ event_id: eventId, user_id: user.id })
        .select("*")
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["event_registrations"] }),
  });
}

/** Self check-in for a registered participant during a live session. */
export function useCheckInToEvent() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (eventId: string) => {
      if (!user) throw new Error("Sign in required.");
      const { error } = await supabase
        .from("event_registrations")
        .update({ attended: true, checkin_time: new Date().toISOString() })
        .eq("event_id", eventId)
        .eq("user_id", user.id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["event_registrations"] }),
  });
}

export function useSubmitEventFeedback() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { event_id: string; rating: number; feedback_text?: string }) => {
      if (!user) throw new Error("Sign in required.");
      const { error } = await supabase
        .from("event_feedback")
        .insert({ ...input, user_id: user.id });
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["event_feedback"] }),
  });
}

export function useMyEventFeedback(eventId: string | undefined) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["event_feedback", user?.id, eventId],
    queryFn: async (): Promise<EventFeedback | null> => {
      if (!user || !eventId) return null;
      const { data, error } = await supabase
        .from("event_feedback")
        .select("*")
        .eq("event_id", eventId)
        .eq("user_id", user.id)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!user && !!eventId,
  });
}

// -----------------------------------------------------------------------
// Admin / organizer
// -----------------------------------------------------------------------

export function useAdminEvents() {
  return useQuery({
    queryKey: ["admin", "events"],
    queryFn: async (): Promise<EventRow[]> => {
      const { data, error } = await supabase
        .from("events")
        .select("*")
        .order("start_time", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useCreateEvent() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: Omit<EventInsert, "created_by">) => {
      const { data, error } = await supabase
        .from("events")
        .insert({ ...input, created_by: user?.id })
        .select("*")
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["events"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "events"] });
    },
  });
}

export function useUpdateEvent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...patch }: Partial<EventRow> & { id: string }) => {
      const { data, error } = await supabase
        .from("events")
        .update(patch)
        .eq("id", id)
        .select("*")
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["events"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "events"] });
    },
  });
}

export function useEventRoster(eventId: string | undefined) {
  return useQuery({
    queryKey: ["event_registrations", "roster", eventId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("event_registrations")
        .select("*, profiles(full_name)")
        .eq("event_id", eventId!)
        .order("registered_at", { ascending: true });
      if (error) throw error;
      return data;
    },
    enabled: !!eventId,
  });
}

export function useMarkAttendance() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      registrationId,
      attended,
    }: {
      registrationId: string;
      attended: boolean;
    }) => {
      const { error } = await supabase
        .from("event_registrations")
        .update({ attended, checkin_time: attended ? new Date().toISOString() : null })
        .eq("id", registrationId);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["event_registrations"] }),
  });
}

export function useUploadEventResource() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { event_id: string; title: string; file_url: string }) => {
      const { error } = await supabase
        .from("event_resources")
        .insert({ ...input, uploaded_by: user?.id });
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["events"] }),
  });
}

/** How recently an event must have been posted to still count as "new". */
export const NEW_EVENT_WINDOW_DAYS = 3;

/**
 * Whether the "New!" badge on the Events nav item should show.
 *
 * An event is "new" for this purpose when all three hold:
 *   1. it was published within the last NEW_EVENT_WINDOW_DAYS days,
 *   2. it has not already finished (end_time is still ahead), and
 *   3. the viewer has not already attended it.
 *
 * Guests only get 1 + 2 — they have no attendance to check, and the badge is
 * still honest for them. Signed-in users additionally stop seeing it once they
 * have actually shown up, so the badge tracks "something here for you" rather
 * than "this site posted something".
 *
 * Both queries are already cached elsewhere in the app under the same keys, so
 * this adds no extra round-trip on pages that render events.
 */
export function useHasNewEvents(): boolean {
  const { user } = useAuth();
  const { data: events = [] } = useEvents();
  const { data: registrations = [] } = useMyEventRegistrations();

  const now = Date.now();
  const cutoff = now - NEW_EVENT_WINDOW_DAYS * 24 * 60 * 60 * 1000;

  const attendedEventIds = new Set(registrations.filter((r) => r.attended).map((r) => r.event_id));

  return events.some((e) => {
    const postedAt = new Date(e.created_at).getTime();
    if (Number.isNaN(postedAt) || postedAt < cutoff) return false;
    const endsAt = new Date(e.end_time).getTime();
    if (!Number.isNaN(endsAt) && endsAt <= now) return false;
    return !(user && attendedEventIds.has(e.id));
  });
}
