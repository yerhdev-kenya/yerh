import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/client";

export type StakeholderType = "partner" | "sponsor" | "stakeholder";

export interface EventStakeholder {
  id: string;
  event_id: string;
  name: string;
  logo_url: string | null;
  website_url: string | null;
  type: StakeholderType;
  sort_order: number;
  created_at?: string;
}

export function useEventStakeholders(eventId: string | undefined) {
  return useQuery({
    queryKey: ["event_stakeholders", eventId],
    queryFn: async (): Promise<EventStakeholder[]> => {
      if (!eventId) return [];
      const { data, error } = await supabase
        .from("event_stakeholders")
        .select("*")
        .eq("event_id", eventId)
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: true });
      if (error) {
        // Table might be in the process of applying migration; gracefully fallback
        console.warn("Could not load stakeholders:", error.message);
        return [];
      }
      return (data ?? []) as EventStakeholder[];
    },
    enabled: !!eventId,
  });
}

export function useSaveEventStakeholders() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      eventId,
      stakeholders,
    }: {
      eventId: string;
      stakeholders: Omit<EventStakeholder, "id" | "event_id">[];
    }) => {
      // Replace stakeholders for this event
      const { error: deleteError } = await supabase
        .from("event_stakeholders")
        .delete()
        .eq("event_id", eventId);
      if (deleteError) throw deleteError;

      if (stakeholders.length === 0) return [];

      const rows = stakeholders.map((s, index) => ({
        event_id: eventId,
        name: s.name.trim(),
        logo_url: s.logo_url?.trim() || null,
        website_url: s.website_url?.trim() || null,
        type: s.type,
        sort_order: index,
      }));

      const { data, error: insertError } = await supabase
        .from("event_stakeholders")
        .insert(rows as never)
        .select("*");
      if (insertError) throw insertError;
      return (data ?? []) as EventStakeholder[];
    },
    onSuccess: (_, { eventId }) => {
      queryClient.invalidateQueries({ queryKey: ["event_stakeholders", eventId] });
    },
  });
}
