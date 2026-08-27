import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/client";
import { useAuth } from "@/app/auth-context";
import type { RoleApplication, Profile } from "@/lib/rows";
import type { ApplicationType } from "@/config/roles";
import { APPLICATION_CONFIG } from "@/config/roles";

/** The signed-in user's own applications (any status). */
export function useMyRoleApplications() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["role_applications", "mine", user?.id],
    queryFn: async (): Promise<RoleApplication[]> => {
      const { data, error } = await supabase
        .from("role_applications")
        .select("*")
        .eq("user_id", user!.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
    enabled: !!user,
  });
}

export function useSubmitRoleApplication() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { type: ApplicationType; answers: Record<string, unknown> }) => {
      if (!user) throw new Error("Sign in to apply.");
      const config = APPLICATION_CONFIG[input.type];
      const { data, error } = await (supabase.from("role_applications") as any)
        .insert({
          user_id: user.id,
          applied_role: config.role,
          applicant_subtype: config.subtype,
          answers: input.answers as never,
        })
        .select("*")
        .single();
      if (error) {
        // Surfaced by the partial unique index on (user_id, applied_role) where status = 'pending'.
        if (error.code === "23505") {
          throw new Error("You already have an application pending review for this role.");
        }
        throw error;
      }
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["role_applications"] }),
  });
}

/** Admin/content-manager review queue. */
export function useRoleApplicationQueue(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ["role_applications", "queue"],
    enabled: options?.enabled,
    queryFn: async (): Promise<(RoleApplication & { profiles: Profile | null })[]> => {
      const { data, error } = await (supabase.from("role_applications") as any)
        .select("*, profiles!role_applications_user_id_fkey(*)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as unknown as (RoleApplication & { profiles: Profile | null })[];
    },
  });
}

export function useDecideRoleApplication() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { id: string; decision: "approved" | "rejected" }) => {
      const { error } = await (supabase.rpc as any)("admin_decide_role_application", {
        p_application_id: input.id,
        p_decision: input.decision,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["role_applications"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "audit_logs"] });
    },
  });
}
