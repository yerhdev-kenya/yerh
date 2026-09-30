import { useEffect } from "react";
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
import { dbUntyped } from "@/lib/types/events";
import type { EventWithMeta, EventCheckinCode, CheckInResult } from "@/lib/types/events";

export function useEvents() {
  return useQuery({
    queryKey: ["events"],
    queryFn: async (): Promise<EventWithMeta[]> => {
      const { data, error } = await supabase
        .from("events")
        .select("*")
        .eq("is_published", true)
        .order("start_time", { ascending: true });
      if (error) throw error;
      return (data ?? []) as unknown as EventWithMeta[];
    },
  });
}

export function useEvent(id: string | undefined) {
  return useQuery({
    queryKey: ["events", id],
    queryFn: async (): Promise<(EventWithMeta & { event_resources: EventResource[] }) | null> => {
      if (!id) return null;
      const { data, error } = await supabase
        .from("events")
        .select("*, event_resources(*)")
        .eq("id", id)
        .single();
      if (error) throw error;
      return data as unknown as EventWithMeta & { event_resources: EventResource[] };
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
  const { user } = useAuth();
  const queryClient = useQueryClient();


  useEffect(() => {
    if (!user) return;
    const channel = supabase
      .channel("public:event_registrations")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "event_registrations" },
        () => {
          queryClient.invalidateQueries({ queryKey: ["event_registrations", "counts", user.id] });
        }
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, queryClient]);

  return useQuery({
    queryKey: ["event_registrations", "counts", user?.id],
    queryFn: async (): Promise<Record<string, number>> => {
      if (!user) return {};
      try {
        const { data, error } = await dbUntyped.rpc("get_event_capacities");
        if (error) return {};
        const counts: Record<string, number> = {};
        for (const row of (data as { event_id: string; registered_count: number }[]) ?? []) {
          counts[row.event_id] = Number(row.registered_count);
        }
        return counts;
      } catch {
        return {};
      }
    },
    staleTime: 30_000,
    retry: false,
  });
}

export function useEventCheckinCounts() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["event_registrations", "checkin_counts", user?.id],
    queryFn: async (): Promise<Record<string, number>> => {
      if (!user) return {};
      try {
        const { data, error } = await dbUntyped.rpc("get_event_checkin_counts");
        if (error) return {};
        const counts: Record<string, number> = {};
        for (const row of (data as { event_id: string; checkin_count: number }[]) ?? []) {
          counts[row.event_id] = Number(row.checkin_count);
        }
        return counts;
      } catch {
        return {};
      }
    },
    staleTime: 30_000,
    retry: false,
  });
}

export function useMyEventRegistrations() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["event_registrations", "mine", user?.id],
    queryFn: async (): Promise<(EventRegistration & { events: EventRow })[]> => {
      if (!user) return [];
      try {
        const { data, error } = await supabase
          .from("event_registrations")
          .select("*, events(*)")
          .order("registered_at", { ascending: false });
        if (error) return [];
        return (data ?? []) as unknown as (EventRegistration & { events: EventRow })[];
      } catch {
        return [];
      }
    },
    enabled: !!user,
    retry: false,
  });
}

export function useEventRegistration(eventId: string | undefined) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["event_registrations", user?.id, eventId],
    queryFn: async (): Promise<EventRegistration | null> => {
      if (!user || !eventId) return null;
      try {
        const { data, error } = await supabase
          .from("event_registrations")
          .select("*")
          .eq("event_id", eventId)
          .eq("user_id", user.id)
          .maybeSingle();
        if (error) return null;
        return data;
      } catch {
        return null;
      }
    },
    enabled: !!user && !!eventId,
    retry: false,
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

/*
 * There is deliberately no self check-in mutation any more.
 *
 * `useCheckInToEvent` used to have the participant's own client write
 * `attended: true` straight onto their registration row, and
 * issue_event_certificate() trusted that flag — so a registered no-show could
 * mint a real certificate from the console. Attendance now moves only through
 * check_in_with_token() below, and participants no longer hold UPDATE on
 * event_registrations at all (20260824181000).
 */

/**
 * Submit the organiser's rotating code to record attendance.
 *
 * The score of this exchange is settled in the database: the code is an HMAC
 * of the current 60-second window, and the RPC also re-checks registration,
 * duplicate check-in and the event's time window.
 */
export function useCheckInWithToken() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      eventId,
      code,
    }: {
      eventId: string;
      code: string;
    }): Promise<CheckInResult> => {
      const { data, error } = await dbUntyped.rpc("check_in_with_token", {
        p_event_id: eventId,
        p_code: code,
      });
      if (error) throw error;
      const row = (Array.isArray(data) ? data[0] : data) as CheckInResult | undefined;
      if (!row) throw new Error("Check-in could not be confirmed. Please try again.");
      return row;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["event_registrations"] });
      queryClient.invalidateQueries({ queryKey: ["certificates"] });
    },
  });
}

/**
 * The code currently on the organiser's screen, plus its countdown.
 *
 * Refetched a little under the 60-second window so the displayed code is never
 * stale for long. Organiser/admin only — the RPC refuses anyone else.
 */
export function useEventCheckinCode(eventId: string | undefined, enabled: boolean) {
  return useQuery({
    queryKey: ["event_checkin_code", eventId],
    queryFn: async (): Promise<EventCheckinCode | null> => {
      if (!eventId) return null;
      const { data, error } = await dbUntyped.rpc("event_checkin_code", {
        p_event_id: eventId,
      });
      if (error) throw error;
      return ((Array.isArray(data) ? data[0] : data) as EventCheckinCode | undefined) ?? null;
    },
    enabled: !!eventId && enabled,
    refetchInterval: 20_000,
    gcTime: 0,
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
    queryFn: async (): Promise<EventWithMeta[]> => {
      const { data, error } = await supabase
        .from("events")
        .select("*")
        .order("start_time", { ascending: false });
      if (error) throw error;
      return (data ?? []) as unknown as EventWithMeta[];
    },
  });
}

export function useCreateEvent() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    // `as never` on the payload until database.types.ts is regenerated with
    // the J5 metadata columns — same interim cast used on the courses side.
    mutationFn: async (input: Omit<EventInsert, "created_by"> & Partial<EventWithMeta>) => {
      const { data, error } = await supabase
        .from("events")
        .insert({ ...input, created_by: user?.id } as never)
        .select("*")
        .single();
      if (error) throw error;
      return data as unknown as EventWithMeta;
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
    mutationFn: async ({ id, ...patch }: Partial<EventWithMeta> & { id: string }) => {
      const { data, error } = await supabase
        .from("events")
        .update(patch as never)
        .eq("id", id)
        .select("*")
        .single();
      if (error) throw error;
      return data as unknown as EventWithMeta;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["events"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "events"] });
    },
  });
}

/**
 * Delete an event, notifying everyone registered for it first.
 *
 * Goes through `admin_delete_event()` rather than a plain
 * `.delete().eq('id', …)` for two reasons: the registrant list cascades away
 * with the event, so the notifications have to be written server-side in the
 * same transaction; and the RPC refuses when certificates or M&E records point
 * at the event, neither of which cascades and neither of which can be repaired
 * afterwards.
 *
 * Resolves with how many people were notified so the UI can say so.
 */
export function useDeleteEvent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (eventId: string): Promise<number> => {
      const { data, error } = await dbUntyped.rpc("admin_delete_event", {
        p_event_id: eventId,
      });
      if (error) throw error;
      const row = (Array.isArray(data) ? data[0] : data) as { notified?: number } | undefined;
      return row?.notified ?? 0;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["events"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "events"] });
      queryClient.invalidateQueries({ queryKey: ["event_registrations"] });
      // The people we just notified should see it without a reload.
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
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
      return (data ?? []) as (EventRegistration & { profiles: { full_name: string } | null })[];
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

