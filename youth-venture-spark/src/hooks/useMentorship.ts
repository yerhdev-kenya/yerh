import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { SupabaseClient } from "@supabase/supabase-js";
import { supabase } from "@/lib/client";
import { useAuth } from "@/app/auth-context";
import { useUpload } from "@/hooks/useUpload";
import type {
  MentorProfile,
  MentorProfileInsert,
  MentorshipMatch,
  MentorshipSession,
  MentorshipDocument,
  MentorshipEscalation,
  MentorshipEscalationUpdate,
  Profile,
} from "@/lib/rows";
import type { MatchStatus } from "@/lib/database.types.interim";

// mentorship_documents / mentorship_escalations aren't in the generated
// Database type yet — see database.types.interim.ts. Isolated boundary
// cast, same pattern as useNav.ts's navItems(); every call site below is
// still checked against the interim Row/Insert/Update aliases.
const documentsTable = () => (supabase as unknown as SupabaseClient).from("mentorship_documents");
const escalationsTable = () =>
  (supabase as unknown as SupabaseClient).from("mentorship_escalations");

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

/**
 * How many active mentees each mentor currently has, keyed by mentor_id.
 * Backs the "X of Y spots filled" indicator on the public directory and the
 * accept-request flow — see 20260828081500_mentor_active_load.sql. A missing
 * key means zero (the view only has rows for mentors with at least one
 * active match).
 */
export function useMentorActiveLoad() {
  return useQuery({
    queryKey: ["mentor_active_load"],
    queryFn: async (): Promise<Record<string, number>> => {
      const { data, error } = await (supabase as unknown as SupabaseClient)
        .from("mentor_active_load")
        .select("mentor_id, active_count");
      if (error) throw error;
      return Object.fromEntries(
        ((data ?? []) as { mentor_id: string; active_count: number }[]).map((r) => [
          r.mentor_id,
          Number(r.active_count),
        ]),
      );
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

export type MentorshipMatchWithProfiles = MentorshipMatch & {
  mentor: Profile | null;
  mentee: Profile | null;
  ventures?: { id?: string; business_name?: string } | null;
};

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

/** Fetches a single mentorship match with mentor, mentee, and venture profiles by ID. */
export function useMentorshipMatch(matchId: string | undefined) {
  return useQuery({
    queryKey: ["mentorship_matches", matchId],
    queryFn: async () => {
      if (!matchId) return null;
      const { data, error } = await supabase
        .from("mentorship_matches")
        .select(
          "*, mentor:profiles!mentorship_matches_mentor_id_fkey(*), mentee:profiles!mentorship_matches_mentee_id_fkey(*), ventures(*)",
        )
        .eq("id", matchId)
        .maybeSingle();
      if (error) throw error;
      return data as MentorshipMatchWithProfiles | null;
    },
    enabled: !!matchId,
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

      // Check if user already has an active or assigned mentor
      const { data: existingActive } = await supabase
        .from("mentorship_matches")
        .select(
          "id, status, mentor_id, mentor:profiles!mentorship_matches_mentor_id_fkey(full_name)",
        )
        .eq("mentee_id", user.id)
        .in("status", ["active", "assigned"])
        .maybeSingle();

      if (existingActive) {
        const mentorName = (existingActive as any)?.mentor?.full_name ?? "your assigned mentor";
        throw new Error(
          `You already have an assigned mentor (${mentorName}). You cannot request another mentor until you request to drop your current mentor.`,
        );
      }

      const isDirectIncubation = input.pathway === "virtual_incubation";
      const { data, error } = await supabase
        .from("mentorship_matches")
        .insert({
          mentor_id: input.mentorId,
          mentee_id: user.id,
          venture_id: input.ventureId ?? null,
          pathway: input.pathway,
          status: "pending",
          source: isDirectIncubation ? "direct_incubation" : "entrepreneur_request",
          requested_by: user.id,
        } as any)
        .select("*")
        .single();
      if (error) throw error;

      // If direct incubation request, notify admins immediately for programme review
      if (isDirectIncubation) {
        try {
          const { data: adminRoles } = await supabase
            .from("user_roles")
            .select("user_id, roles!inner(name)")
            .in("roles.name", ["admin", "super_admin", "platform_admin"]);

          for (const adm of adminRoles ?? []) {
            await supabase.from("notifications").insert({
              user_id: adm.user_id,
              type: "mentorship",
              title: "Direct Incubation Request — Review Needed",
              body: `A founder has requested a direct mentor match for the Virtual Incubation pathway. Please review and decide in the matchmaking queue.`,
              link_path: "/admin/mentorship",
            } as any);
          }
        } catch (notifErr) {
          console.warn("Could not notify admin about direct incubation request:", notifErr);
        }
      }

      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["mentorship_matches"] }),
  });
}

/** INC-003: mentee resubmits after being asked for more information.
 *  Calls the resubmit_incubation_application RPC which archives the current
 *  admin_notes to admin_note_history before resetting status to pending.
 */
export function useResubmitIncubationApplication() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (matchId: string) => {
      const { error } = await (supabase as unknown as SupabaseClient).rpc(
        "resubmit_incubation_application",
        { p_match_id: matchId },
      );
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["mentorship_matches"] });
      queryClient.invalidateQueries({ queryKey: ["admin_note_history"] });
    },
  });
}

/** Fetches the archived admin feedback history for a match.
 *  Visible to the mentee (so they can reference past feedback) and admins.
 *  Ordered newest-first so the most recently superseded note appears first.
 */
export function useAdminNoteHistory(matchId: string | undefined) {
  return useQuery({
    queryKey: ["admin_note_history", matchId],
    queryFn: async () => {
      if (!matchId) return [];
      const { data, error } = await (supabase as unknown as SupabaseClient)
        .from("admin_note_history")
        .select("id, note, superseded_at, created_at")
        .eq("match_id", matchId)
        .order("superseded_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as {
        id: string;
        note: string;
        superseded_at: string;
        created_at: string;
      }[];
    },
    enabled: !!matchId,
  });
}

export function useTransitionMatch() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      matchId,
      toStatus,
      reason,
    }: {
      matchId: string;
      toStatus: MatchStatus;
      reason?: string;
    }) => {
      // 1. First attempt: call server-side transition_match RPC
      const { data, error } = await (supabase as unknown as SupabaseClient).rpc(
        "transition_match",
        {
          p_match_id: matchId,
          p_to_status: toStatus,
          p_reason: reason ?? null,
        },
      );
      if (!error) return data;

      console.warn(
        "transition_match RPC not available, using robust client fallback:",
        error.message,
      );

      // 2. Safe mapping for pre-migration schemas where 'declined'/'assigned' may not be in CHECK constraint
      let targetStatus: string = toStatus;
      if (toStatus === "declined") targetStatus = "terminated";

      // 3. Try update with extended fields
      const extendedPayload: Record<string, any> = { status: targetStatus };
      if (toStatus === "declined" && reason) {
        extendedPayload.admin_notes = `Mentor declined: ${reason}`;
      }

      const { error: extendedErr } = await (supabase as unknown as SupabaseClient)
        .from("mentorship_matches")
        .update(extendedPayload)
        .eq("id", matchId);

      // 4. If extended update failed (e.g. unknown column), fallback to bare status update
      if (extendedErr) {
        console.warn(
          "Extended fallback update failed, falling back to minimal status update:",
          extendedErr.message,
        );
        const { error: minimalErr } = await (supabase as unknown as SupabaseClient)
          .from("mentorship_matches")
          .update({ status: targetStatus })
          .eq("id", matchId);
        if (minimalErr) throw minimalErr;
      }

      return { success: true, match_id: matchId, status: targetStatus };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["mentorship_matches"] });
      queryClient.invalidateQueries({ queryKey: ["incubation_cohort"] });
      queryClient.invalidateQueries({ queryKey: ["match_status_history"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
}

export function useUpdateMatchStatus() {
  const transition = useTransitionMatch();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      matchId,
      status,
      reason,
    }: {
      matchId: string;
      status: MatchStatus;
      reason?: string;
    }) => {
      return transition.mutateAsync({ matchId, toStatus: status, reason });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["mentorship_matches"] });
      queryClient.invalidateQueries({ queryKey: ["incubation_cohort"] });
    },
  });
}

export function useMatchStatusHistory(matchId: string | undefined) {
  return useQuery({
    queryKey: ["match_status_history", matchId],
    queryFn: async () => {
      if (!matchId) return [];
      const { data, error } = await (supabase as unknown as SupabaseClient)
        .from("match_status_history")
        .select("*, changed_by_profile:profiles!match_status_history_changed_by_fkey(*)")
        .eq("match_id", matchId)
        .order("created_at", { ascending: false });
      if (error) {
        // Non-blocking fallback if table not yet created
        return [];
      }
      return (data ?? []) as any[];
    },
    enabled: !!matchId,
  });
}

/**
 * INC-003: admit, waitlist, or ask an incubation applicant for more info.
 * .admin_notes is interim (see database.types.interim.ts) — same isolated
 * cast as the other new mentorship_matches columns.
 */
export function useDecideIncubationAdmission() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      matchId,
      status,
      adminNotes,
      mentorId,
    }: {
      matchId: string;
      status: "active" | "waitlisted" | "needs_more_info" | "terminated";
      adminNotes?: string;
      mentorId?: string;
    }) => {
      const updateData: any = { status, admin_notes: adminNotes ?? null };
      if (mentorId) {
        updateData.mentor_id = mentorId;
        try {
          const { data: matchRow } = await (supabase as unknown as SupabaseClient)
            .from("mentorship_matches")
            .select("mentee_id, venture_id")
            .eq("id", matchId)
            .maybeSingle();
          if (matchRow && !matchRow.venture_id && matchRow.mentee_id) {
            const { data: vRow } = await (supabase as unknown as SupabaseClient)
              .from("ventures")
              .select("id")
              .eq("owner_id", matchRow.mentee_id)
              .limit(1)
              .maybeSingle();
            if (vRow) updateData.venture_id = vRow.id;
          }
        } catch (vErr) {
          console.warn("Could not lookup venture for match:", vErr);
        }
      }

      const { error } = await (supabase as unknown as SupabaseClient)
        .from("mentorship_matches")
        .update(updateData)
        .eq("id", matchId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["mentorship_matches"] });
      queryClient.invalidateQueries({ queryKey: ["incubation_cohort"] });
      queryClient.invalidateQueries({ queryKey: ["incubation_submissions"] });
    },
  });
}

/** INC-009: toggle a venture's selection for demo day. */
export function useSetDemoDaySelection() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      matchId,
      selected,
      adminNotes,
    }: {
      matchId: string;
      selected: boolean;
      adminNotes?: string;
    }) => {
      const patch: { selected_for_demo_day: boolean; admin_notes?: string | null } = {
        selected_for_demo_day: selected,
      };
      if (adminNotes !== undefined) patch.admin_notes = adminNotes || null;
      const { error } = await (supabase as unknown as SupabaseClient)
        .from("mentorship_matches")
        .update(patch)
        .eq("id", matchId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["mentorship_matches"] });
      queryClient.invalidateQueries({ queryKey: ["incubation_cohort"] });
    },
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
      return (data ?? []) as MentorshipSession[];
    },
    enabled: !!matchId,
  });
}

export function useScheduleSession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      match_id: string;
      scheduled_at: string;
      meeting_link?: string;
    }) => {
      // meeting_link is interim (see database.types.interim.ts) — isolated cast.
      const { data, error } = await (supabase as unknown as SupabaseClient)
        .from("mentorship_sessions")
        .insert(input)
        .select("*")
        .single();
      if (error) throw error;
      return data as MentorshipSession;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["mentorship_sessions"] }),
  });
}

export function useUpdateSession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...patch }: Partial<MentorshipSession> & { id: string }) => {
      const { data, error } = await (supabase as unknown as SupabaseClient)
        .from("mentorship_sessions")
        .update(patch)
        .eq("id", id)
        .select("*")
        .single();
      if (error) throw error;
      return data as MentorshipSession;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["mentorship_sessions"] }),
  });
}

// -----------------------------------------------------------------------
// Shared workspace: goals, documents, escalation (MEN-004, MEN-008)
// -----------------------------------------------------------------------

export function useUpdateMatchGoals() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ matchId, goals }: { matchId: string; goals: string }) => {
      // .goals is interim (see database.types.interim.ts) — same isolated
      // cast as documentsTable()/escalationsTable() above.
      const { error } = await (supabase as unknown as SupabaseClient)
        .from("mentorship_matches")
        .update({ goals })
        .eq("id", matchId);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["mentorship_matches"] }),
  });
}

export function useMentorshipDocuments(matchId: string | undefined) {
  return useQuery({
    queryKey: ["mentorship_documents", matchId],
    queryFn: async (): Promise<MentorshipDocument[]> => {
      const { data, error } = await documentsTable()
        .select("*")
        .eq("match_id", matchId!)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as MentorshipDocument[];
    },
    enabled: !!matchId,
  });
}

export function useUploadMentorshipDocument() {
  const { user } = useAuth();
  const { upload } = useUpload({ bucket: "documents", scope: "own" });
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ matchId, file }: { matchId: string; file: File }) => {
      if (!user) throw new Error("Sign in required.");
      const path = await upload(file);
      if (!path) throw new Error("Upload failed. Please try again.");
      const { error } = await documentsTable().insert({
        match_id: matchId,
        uploaded_by: user.id,
        file_path: path,
        file_name: file.name,
      });
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["mentorship_documents"] }),
  });
}

export function useDeleteMentorshipDocument() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await documentsTable().delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["mentorship_documents"] }),
  });
}

export function useMentorshipEscalations(matchId: string | undefined) {
  return useQuery({
    queryKey: ["mentorship_escalations", matchId],
    queryFn: async (): Promise<MentorshipEscalation[]> => {
      const { data, error } = await escalationsTable()
        .select("*")
        .eq("match_id", matchId!)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as MentorshipEscalation[];
    },
    enabled: !!matchId,
  });
}

export function useRaiseEscalation() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ matchId, reason }: { matchId: string; reason: string }) => {
      if (!user) throw new Error("Sign in required.");
      const { error } = await escalationsTable().insert({
        match_id: matchId,
        raised_by: user.id,
        reason,
      });
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["mentorship_escalations"] }),
  });
}

// -----------------------------------------------------------------------
// Admin
// -----------------------------------------------------------------------

/** Every escalation, open first — the admin tracking view MEN-008 requires. */
export function useAdminEscalations() {
  return useQuery({
    queryKey: ["admin", "mentorship_escalations"],
    queryFn: async (): Promise<
      (MentorshipEscalation & {
        mentorship_matches: {
          mentor: Pick<Profile, "id" | "full_name"> | null;
          mentee: Pick<Profile, "id" | "full_name"> | null;
        } | null;
      })[]
    > => {
      const { data, error } = await escalationsTable()
        .select(
          "*, mentorship_matches(mentor:profiles!mentorship_matches_mentor_id_fkey(id,full_name), mentee:profiles!mentorship_matches_mentee_id_fkey(id,full_name))",
        )
        .order("status", { ascending: true })
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as unknown as (MentorshipEscalation & {
        mentorship_matches: {
          mentor: Pick<Profile, "id" | "full_name"> | null;
          mentee: Pick<Profile, "id" | "full_name"> | null;
        } | null;
      })[];
    },
  });
}

export function useResolveEscalation() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, adminNotes }: { id: string; adminNotes?: string }) => {
      const patch: MentorshipEscalationUpdate = {
        status: "resolved",
        resolved_at: new Date().toISOString(),
        resolved_by: user?.id,
        admin_notes: adminNotes,
      };
      const { error } = await escalationsTable().update(patch).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["mentorship_escalations"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "mentorship_escalations"] });
    },
  });
}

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

// Demo Days

export function useCreateDemoDay() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      mentor_id: string;
      mentee_id: string;
      course_id: string;
      event_id: string;
    }) => {
      const { data, error } = await supabase.from("demo_days").insert(input).select("*").single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["demo_days"] });
    },
  });
}

export function useMyDemoDays() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["demo_days", user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from("demo_days")
        .select("*, events(*)")
        .or(`mentor_id.eq.${user.id},mentee_id.eq.${user.id}`);
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });
}

export function useMarkDemoDayComplete() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { data, error } = await supabase
        .from("demo_days")
        .update({ status: "completed" })
        .eq("id", id)
        .select("*")
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["demo_days"] });
    },
  });
}
