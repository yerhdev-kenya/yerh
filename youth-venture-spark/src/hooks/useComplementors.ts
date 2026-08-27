import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { SupabaseClient } from "@supabase/supabase-js";
import { supabase } from "@/lib/client";
import { useAuth } from "@/app/auth-context";
import type {
  ComplementorProfile,
  ComplementorProfileInsert,
  Opportunity,
  OpportunityInsert,
  OpportunityApplication,
  Venture,
  Profile,
} from "@/lib/rows";

export function useMyComplementorProfile() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["complementor_profiles", "mine", user?.id],
    queryFn: async (): Promise<ComplementorProfile | null> => {
      const { data, error } = await supabase
        .from("complementor_profiles")
        .select("*")
        .eq("user_id", user!.id)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });
}

export function useCreateComplementorProfile() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: Omit<ComplementorProfileInsert, "user_id">) => {
      if (!user) throw new Error("Sign in required.");
      const { data, error } = await supabase
        .from("complementor_profiles")
        .insert({ ...input, user_id: user.id })
        .select("*")
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["complementor_profiles"] }),
  });
}

export function useOpportunities(filters: { type?: string; search?: string } = {}) {
  return useQuery({
    queryKey: ["opportunities", filters],
    queryFn: async (): Promise<
      (Opportunity & { complementor_profiles: ComplementorProfile })[]
    > => {
      let query = supabase
        .from("opportunities")
        .select("*, complementor_profiles(*)")
        .eq("approval_status", "approved")
        .gte("deadline", new Date().toISOString());
      if (filters.type) query = query.eq("opportunity_type", filters.type);
      if (filters.search) query = query.ilike("title", `%${filters.search}%`);
      // COM-007: featured opportunities surface first, then soonest deadline.
      const { data, error } = await query
        .order("is_featured", { ascending: false })
        .order("deadline", { ascending: true });
      if (error) throw error;
      return data as unknown as (Opportunity & { complementor_profiles: ComplementorProfile })[];
    },
  });
}

/** COM-007: admin-curated spotlight — mirrors success_stories' is_showcase pattern. */
export function useToggleOpportunityFeatured() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, featured }: { id: string; featured: boolean }) => {
      const { error } = await supabase
        .from("opportunities")
        .update({ is_featured: featured })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["opportunities"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "opportunities"] });
    },
  });
}

export function useMyOpportunities() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["opportunities", "mine", user?.id],
    queryFn: async (): Promise<Opportunity[]> => {
      const { data: cp } = await supabase
        .from("complementor_profiles")
        .select("id")
        .eq("user_id", user!.id)
        .maybeSingle();
      if (!cp) return [];
      const { data, error } = await supabase
        .from("opportunities")
        .select("*")
        .eq("complementor_id", cp.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
    enabled: !!user,
  });
}

export function useCreateOpportunity() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: OpportunityInsert) => {
      const { data, error } = await supabase
        .from("opportunities")
        .insert(input)
        .select("*")
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["opportunities"] }),
  });
}

export function useApplyToOpportunity() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { opportunityId: string; ventureId: string }) => {
      if (!user) throw new Error("Sign in required.");
      const { error } = await supabase.from("opportunity_applications").insert({
        opportunity_id: input.opportunityId,
        venture_id: input.ventureId,
        applicant_id: user.id,
      });
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["opportunity_applications"] }),
  });
}

export function useMyApplications() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["opportunity_applications", "mine", user?.id],
    queryFn: async (): Promise<(OpportunityApplication & { opportunities: Opportunity })[]> => {
      const { data, error } = await supabase
        .from("opportunity_applications")
        .select("*, opportunities(*)")
        .order("applied_at", { ascending: false });
      if (error) throw error;
      return data as unknown as (OpportunityApplication & { opportunities: Opportunity })[];
    },
    enabled: !!user,
  });
}

export type OpportunityApplicationWithParties = OpportunityApplication & {
  ventures: Venture | null;
  applicant: Pick<Profile, "id" | "full_name" | "profile_photo_url" | "county_location"> | null;
};

export function useOpportunityApplications(opportunityId: string | undefined) {
  return useQuery({
    queryKey: ["opportunity_applications", "for_opportunity", opportunityId],
    queryFn: async (): Promise<OpportunityApplicationWithParties[]> => {
      // .contact_shared_at is interim (see database.types.interim.ts) —
      // isolated boundary cast. Deliberately not selecting the applicant's
      // phone here — it stays behind get_applicant_contact() until shared.
      const { data, error } = await (supabase as unknown as SupabaseClient)
        .from("opportunity_applications")
        .select(
          "*, ventures(*), applicant:profiles(id, full_name, profile_photo_url, county_location)",
        )
        .eq("opportunity_id", opportunityId!);
      if (error) throw error;
      return (data ?? []) as OpportunityApplicationWithParties[];
    },
    enabled: !!opportunityId,
  });
}

export function useUpdateApplicationStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      status,
    }: {
      id: string;
      status: OpportunityApplication["status"];
    }) => {
      const { error } = await supabase
        .from("opportunity_applications")
        .update({ status })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["opportunity_applications"] }),
  });
}

/** COM-005: applicant explicitly agrees to share their contact details with the complementor. */
export function useShareApplicationContact() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (applicationId: string) => {
      const { error } = await (supabase as unknown as SupabaseClient).rpc(
        "share_application_contact",
        { p_application_id: applicationId },
      );
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["opportunity_applications"] });
    },
  });
}

/**
 * COM-005: complementor-side reveal, gated server-side by
 * get_applicant_contact() on contact_shared_at — a mutation (not a query) so
 * the phone number is fetched only on an explicit click, never prefetched or
 * cached in the background.
 */
export function useRevealApplicantContact() {
  return useMutation({
    mutationFn: async (applicationId: string): Promise<string> => {
      const { data, error } = await (supabase as unknown as SupabaseClient).rpc(
        "get_applicant_contact",
        { p_application_id: applicationId },
      );
      if (error) throw error;
      return data as string;
    },
  });
}

/** Ventures a complementor can browse to proactively identify promising ones. */
export function useVentureDiscovery(filters: { sector?: string; stage?: string } = {}) {
  return useQuery({
    queryKey: ["venture_discovery", filters],
    queryFn: async (): Promise<Venture[]> => {
      let query = supabase.from("ventures").select("*").eq("approval_status", "approved");
      if (filters.sector) query = query.eq("sector", filters.sector);
      if (filters.stage) query = query.eq("stage", filters.stage);
      const { data, error } = await query.order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });
}
