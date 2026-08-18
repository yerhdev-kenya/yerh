import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/client";
import { useAuth } from "@/app/auth-context";
import type {
  MentorProfile,
  MentorProfileInsert,
  MentorshipMatch,
  MentorshipSession,
  Profile,
} from "@/lib/rows";

export function useMentors() {
  return useQuery({
    queryKey: ["mentor_profiles"],
    queryFn: async (): Promise<(MentorProfile & { profiles: Profile })[]> => {
      const { data, error } = await supabase
        .from("mentor_profiles")
        .select("*, profiles(*)")
        .eq("approval_status", "approved")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as unknown as (MentorProfile & { profiles: Profile })[];
    },
  });
}

export function useMyMentorProfile() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["mentor_profiles", "mine", user?.id],
    queryFn: async (): Promise<MentorProfile | null> => {
      const { data, error } = await supabase
        .from("mentor_profiles")
        .select("*")
        .eq("user_id", user!.id)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });
}

export function useCreateMentorProfile() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: Omit<MentorProfileInsert, "user_id">) => {
      if (!user) throw new Error("Sign in required.");
      const { data, error } = await supabase
        .from("mentor_profiles")
        .insert({ ...input, user_id: user.id })
        .select("*")
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["mentor_profiles"] }),
  });
}

export function useUpdateMentorProfile() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (patch: Partial<MentorProfile>) => {
      if (!user) throw new Error("Sign in required.");
      const { data, error } = await supabase
        .from("mentor_profiles")
        .update(patch)
        .eq("user_id", user.id)
        .select("*")
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["mentor_profiles"] }),
  });
}

/** Matches where the current user is either the mentor or the mentee. */
export function useMyMentorshipMatches() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["mentorship_matches", "mine", user?.id],
    queryFn: async (): Promise<
      (MentorshipMatch & { mentor: Profile | null; mentee: Profile | null })[]
    > => {
      const { data, error } = await supabase
        .from("mentorship_matches")
        .select(
          "*, mentor:profiles!mentorship_matches_mentor_id_fkey(*), mentee:profiles!mentorship_matches_mentee_id_fkey(*)",
        )
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as unknown as (MentorshipMatch & {
        mentor: Profile | null;
        mentee: Profile | null;
      })[];
    },
    enabled: !!user,
  });
}

export function useRequestMentor() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      mentorId: string;
      ventureId?: string;
      pathway: "career_growth" | "virtual_incubation";
    }) => {
      if (!user) throw new Error("Sign in required.");
      const { data, error } = await supabase
        .from("mentorship_matches")
        .insert({
          mentor_id: input.mentorId,
          mentee_id: user.id,
          venture_id: input.ventureId ?? null,
          pathway: input.pathway,
          status: "pending",
        })
        .select("*")
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["mentorship_matches"] }),
  });
}

export function useUpdateMatchStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      matchId,
      status,
    }: {
      matchId: string;
      status: MentorshipMatch["status"];
    }) => {
      const { error } = await supabase
        .from("mentorship_matches")
        .update({ status })
        .eq("id", matchId);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["mentorship_matches"] }),
  });
}

export function useMentorshipSessions(matchId: string | undefined) {
  return useQuery({
    queryKey: ["mentorship_sessions", matchId],
    queryFn: async (): Promise<MentorshipSession[]> => {
      const { data, error } = await supabase
        .from("mentorship_sessions")
        .select("*")
        .eq("match_id", matchId!)
        .order("scheduled_at", { ascending: true });
      if (error) throw error;
      return data ?? [];
    },
    enabled: !!matchId,
  });
}

export function useScheduleSession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { match_id: string; scheduled_at: string }) => {
      const { data, error } = await supabase
        .from("mentorship_sessions")
        .insert(input)
        .select("*")
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["mentorship_sessions"] }),
  });
}

export function useUpdateSession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...patch }: Partial<MentorshipSession> & { id: string }) => {
      const { data, error } = await supabase
        .from("mentorship_sessions")
        .update(patch)
        .eq("id", id)
        .select("*")
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["mentorship_sessions"] }),
  });
}

// -----------------------------------------------------------------------
// Admin
// -----------------------------------------------------------------------

export function useAdminMentorProfiles() {
  return useQuery({
    queryKey: ["admin", "mentor_profiles"],
    queryFn: async (): Promise<(MentorProfile & { profiles: Profile })[]> => {
      const { data, error } = await supabase
        .from("mentor_profiles")
        .select("*, profiles(*)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as unknown as (MentorProfile & { profiles: Profile })[];
    },
  });
}
