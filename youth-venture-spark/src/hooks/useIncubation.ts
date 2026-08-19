import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/client";
import { useAuth } from "@/app/auth-context";
import type {
  IncubationProgram,
  IncubationMilestone,
  IncubationSubmission,
  Venture,
} from "@/lib/rows";

export function useIncubationPrograms() {
  return useQuery({
    queryKey: ["incubation_programs"],
    queryFn: async (): Promise<IncubationProgram[]> => {
      const { data, error } = await supabase
        .from("incubation_programs")
        .select("*")
        .order("created_at");
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useIncubationMilestones(programId: string | undefined) {
  return useQuery({
    queryKey: ["incubation_milestones", programId],
    queryFn: async (): Promise<IncubationMilestone[]> => {
      const { data, error } = await supabase
        .from("incubation_milestones")
        .select("*")
        .eq("program_id", programId!)
        .order("stage_number", { ascending: true });
      if (error) throw error;
      return data ?? [];
    },
    enabled: !!programId,
  });
}

export function useIncubationSubmissions(ventureId: string | undefined) {
  return useQuery({
    queryKey: ["incubation_submissions", ventureId],
    queryFn: async (): Promise<IncubationSubmission[]> => {
      const { data, error } = await supabase
        .from("incubation_submissions")
        .select("*")
        .eq("venture_id", ventureId!);
      if (error) throw error;
      return data ?? [];
    },
    enabled: !!ventureId,
  });
}

export function useSubmitMilestone() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      venture_id: string;
      milestone_id: string;
      submission_file_url?: string;
    }) => {
      const { data, error } = await supabase
        .from("incubation_submissions")
        .upsert(
          { ...input, status: "pending" as const, validated_at: null },
          { onConflict: "venture_id,milestone_id" },
        )
        .select("*")
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["incubation_submissions"] }),
  });
}

/** Mentor/admin validates a submitted milestone. */
export function useValidateMilestone() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      submissionId: string;
      status: "complete" | "needs_revision";
      mentorNotes?: string;
    }) => {
      const { error } = await supabase
        .from("incubation_submissions")
        .update({
          status: input.status,
          mentor_notes: input.mentorNotes ?? null,
          validated_at: input.status === "complete" ? new Date().toISOString() : null,
        })
        .eq("id", input.submissionId);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["incubation_submissions"] }),
  });
}

/** Ventures currently in an active virtual_incubation mentorship pathway. */
export function useIncubationCohort() {
  return useQuery({
    queryKey: ["incubation_cohort"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("mentorship_matches")
        .select("*, ventures(*), mentee:profiles!mentorship_matches_mentee_id_fkey(*)")
        .eq("pathway", "virtual_incubation")
        .in("status", ["pending", "active", "completed"]);
      if (error) throw error;
      return data;
    },
  });
}

export function useIssueIncubationCertificate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { ventureId: string; programId: string }) => {
      const { data, error } = await supabase.rpc("issue_incubation_certificate", {
        p_venture_id: input.ventureId,
        p_program_id: input.programId,
      });
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["certificates"] });
      queryClient.invalidateQueries({ queryKey: ["incubation_submissions"] });
    },
  });
}

export function useCreateIncubationProgram() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { title: string; description: string }) => {
      const { data, error } = await supabase
        .from("incubation_programs")
        .insert(input)
        .select("*")
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["incubation_programs"] }),
  });
}

export function useAddMilestone() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      program_id: string;
      stage_number: number;
      stage_name: string;
      required_output_description: string;
    }) => {
      const { data, error } = await supabase
        .from("incubation_milestones")
        .insert(input)
        .select("*")
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["incubation_milestones"] }),
  });
}

/**
 * Milestone submissions awaiting the signed-in mentor's sign-off.
 *
 * This is the one genuine human assessment in the platform — course quizzes are
 * auto-scored against their pass mark, so a mentor validating a milestone is
 * what "grading" actually means here. Reachable since migration 20260819095000
 * added the matched-mentor branch to the incubation_submissions policies; until
 * then `inc:milestone_validate` was granted but the RLS blocked every write.
 */
export function useMentorSubmissionQueue() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["incubation_submissions", "mentor_queue", user?.id],
    queryFn: async (): Promise<
      (IncubationSubmission & {
        ventures: Pick<Venture, "id" | "business_name" | "owner_id"> | null;
        incubation_milestones: Pick<
          IncubationMilestone,
          "id" | "stage_name" | "stage_number"
        > | null;
      })[]
    > => {
      // Which ventures is this mentor actually matched to?
      const { data: matches, error: matchError } = await supabase
        .from("mentorship_matches")
        .select("venture_id")
        .eq("mentor_id", user!.id)
        .in("status", ["active", "completed"]);
      if (matchError) throw matchError;

      const ventureIds = (matches ?? [])
        .map((m) => m.venture_id)
        .filter((id): id is string => !!id);
      if (ventureIds.length === 0) return [];

      const { data, error } = await supabase
        .from("incubation_submissions")
        .select(
          "*, ventures(id, business_name, owner_id), incubation_milestones(id, stage_name, stage_number)",
        )
        .in("venture_id", ventureIds)
        .order("created_at", { ascending: true });
      if (error) throw error;
      return (data ?? []) as unknown as (IncubationSubmission & {
        ventures: Pick<Venture, "id" | "business_name" | "owner_id"> | null;
        incubation_milestones: Pick<
          IncubationMilestone,
          "id" | "stage_name" | "stage_number"
        > | null;
      })[];
    },
    enabled: !!user,
  });
}
