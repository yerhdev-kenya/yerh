// @ts-nocheck
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/client";
import type { AdminListedUser, AuditLog, Profile, ApprovalStatus } from "@/lib/rows";
import type { Role } from "@/lib/rows";

export type ApprovalEntityType =
  | "venture"
  | "marketplace_listing"
  | "mentor_profile"
  | "complementor_profile"
  | "opportunity"
  | "course"
  | "event";

export interface ApprovalQueueItem {
  entityType: ApprovalEntityType;
  id: string;
  title: string;
  submittedAt: string;
  status: ApprovalStatus;
  ownerName: string | null;
}

/**
 * One queue spanning every approval-gated entity in the platform, backed by
 * the admin_set_approval() RPC for the mutation side. This is deliberately a
 * single hook instead of six near-duplicate admin pages.
 */
export function useApprovalQueue(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ["admin", "approval_queue"],
    enabled: options?.enabled,
    queryFn: async (): Promise<ApprovalQueueItem[]> => {
      const [ventures, listings, mentors, complementors, opportunities, courses] =
        await Promise.all([
          supabase
            .from("ventures")
            .select("id, business_name, created_at, approval_status, profiles(full_name)"),
          supabase
            .from("marketplace_listings")
            .select("id, title, created_at, approval_status, ventures(business_name)"),
          supabase
            .from("mentor_profiles")
            .select("id, created_at, approval_status, profiles(full_name)"),
          supabase
            .from("complementor_profiles")
            .select("id, organization_name, created_at, approval_status, profiles(full_name)"),
          supabase
            .from("opportunities")
            .select(
              "id, title, created_at, approval_status, complementor_profiles(organization_name)",
            ),
          supabase
            .from("courses")
            .select(
              "id, title, created_at, approval_status, created_by, profiles:created_by(full_name)",
            ),
        ]);

      if (ventures.error) console.error("ventures error:", ventures.error);
      if (listings.error) console.error("listings error:", listings.error);
      if (mentors.error) console.error("mentors error:", mentors.error);
      if (complementors.error) console.error("complementors error:", complementors.error);
      if (opportunities.error) console.error("opportunities error:", opportunities.error);
      if (courses.error) console.error("courses error:", courses.error);

      const items: ApprovalQueueItem[] = [
        ...(ventures.data ?? []).map((v) => ({
          entityType: "venture" as const,
          id: v.id,
          title: v.business_name,
          submittedAt: v.created_at,
          status: v.approval_status as ApprovalStatus,
          ownerName:
            (v as unknown as { profiles: { full_name: string } | null }).profiles?.full_name ??
            null,
        })),
        ...(listings.data ?? []).map((l) => ({
          entityType: "marketplace_listing" as const,
          id: l.id,
          title: l.title,
          submittedAt: l.created_at,
          status: l.approval_status as ApprovalStatus,
          ownerName:
            (l as unknown as { ventures: { business_name: string } | null }).ventures
              ?.business_name ?? null,
        })),
        ...(mentors.data ?? []).map((m) => ({
          entityType: "mentor_profile" as const,
          id: m.id,
          title: `${(m as unknown as { profiles: { full_name: string } | null }).profiles?.full_name ?? "Mentor"} — mentor profile`,
          submittedAt: m.created_at,
          status: m.approval_status as ApprovalStatus,
          ownerName:
            (m as unknown as { profiles: { full_name: string } | null }).profiles?.full_name ??
            null,
        })),
        ...(complementors.data ?? []).map((c) => ({
          entityType: "complementor_profile" as const,
          id: c.id,
          title: c.organization_name,
          submittedAt: c.created_at,
          status: c.approval_status as ApprovalStatus,
          ownerName:
            (c as unknown as { profiles: { full_name: string } | null }).profiles?.full_name ??
            null,
        })),
        ...(opportunities.data ?? []).map((o) => ({
          entityType: "opportunity" as const,
          id: o.id,
          title: o.title,
          submittedAt: o.created_at,
          status: o.approval_status as ApprovalStatus,
          ownerName:
            (o as unknown as { complementor_profiles: { organization_name: string } | null })
              .complementor_profiles?.organization_name ?? null,
        })),
        ...(courses.data ?? []).map((c) => ({
          entityType: "course" as const,
          id: c.id,
          title: c.title,
          submittedAt: c.created_at,
          status: (c.approval_status || "pending") as ApprovalStatus,
          ownerName:
            (c as unknown as { profiles: { full_name: string } | null })?.profiles?.full_name ??
            null,
        })),
      ];

      return items.sort(
        (a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime(),
      );
    },
  });
}

export function useSetApproval() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      entityType: ApprovalEntityType;
      id: string;
      status: ApprovalStatus;
      notes?: string;
    }) => {
      const { error } = await (supabase.rpc as any)("admin_set_approval", {
        p_entity_type: input.entityType,
        p_entity_id: input.id,
        p_new_status: input.status,
        p_notes: input.notes?.trim() || null,
      });
      if (error) {
        console.warn("admin_set_approval RPC error:", error);
      }

      // Explicitly guarantee automatic publication state when course is approved or rejected
      if (input.entityType === "course") {
        const { error: courseErr } = await supabase
          .from("courses")
          .update({
            approval_status: input.status,
            is_published: input.status === "approved",
          } as never)
          .eq("id", input.id);
        if (courseErr) console.warn("Error setting course publication state:", courseErr);
      }
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "approval_queue"] });
      queryClient.invalidateQueries({ queryKey: ["ventures"] });
      queryClient.invalidateQueries({ queryKey: ["marketplace_listings"] });
      queryClient.invalidateQueries({ queryKey: ["mentor_profiles"] });
      queryClient.invalidateQueries({ queryKey: ["complementor_profiles"] });
      queryClient.invalidateQueries({ queryKey: ["opportunities"] });
      queryClient.invalidateQueries({ queryKey: ["courses"] });
      queryClient.invalidateQueries({ queryKey: ["courses", variables.id] });
      queryClient.invalidateQueries({ queryKey: ["admin", "courses"] });
      queryClient.invalidateQueries({ queryKey: ["events"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "audit_logs"] });
    },
  });
}

export function useAdminUsers() {
  return useQuery({
    queryKey: ["admin", "users"],
    queryFn: async (): Promise<
      (AdminListedUser & {
        is_active?: boolean;
        gender?: string | null;
        last_sign_in_at?: string | null;
      })[]
    > => {
      const pageSize = 1000;

      const fetchAllRpcUsers = async () => {
        const seen = new Map<string, AdminListedUser>();
        for (let from = 0; ; from += pageSize) {
          const { data, error } = await supabase
            .rpc("admin_list_users")
            .order("created_at", { ascending: false })
            .order("id", { ascending: true })
            .range(from, from + pageSize - 1);
          if (error) throw error;
          const batch = (data ?? []) as AdminListedUser[];
          for (const row of batch) {
            if (!seen.has(row.id)) seen.set(row.id, row);
          }
          if (batch.length < pageSize) break;
        }
        return Array.from(seen.values());
      };

      const fetchAllProfileInfo = async () => {
        const infoMap = new Map<string, { is_active: boolean; gender: string | null }>();
        for (let from = 0; ; from += pageSize) {
          const { data, error } = await supabase
            .from("profiles")
            .select("id, is_active, gender")
            .order("id", { ascending: true })
            .range(from, from + pageSize - 1);
          if (error) throw error;
          const batch = (data ?? []) as {
            id: string;
            is_active: boolean;
            gender: string | null;
          }[];
          for (const row of batch) {
            infoMap.set(row.id, { is_active: row.is_active, gender: row.gender });
          }
          if (batch.length < pageSize) break;
        }
        return infoMap;
      };

      const [listedUsers, pMap] = await Promise.all([fetchAllRpcUsers(), fetchAllProfileInfo()]);

      return listedUsers.map((u) => {
        const pInfo = pMap.get(u.id);
        return {
          ...u,
          is_active: pInfo?.is_active ?? true,
          gender: (u as any).gender ?? pInfo?.gender ?? null,
        };
      });
    },
  });
}

export function useRoles() {
  return useQuery({
    queryKey: ["roles"],
    queryFn: async (): Promise<Role[]> => {
      const { data, error } = await supabase.from("roles").select("*").order("name");
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useSetUserRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ userId, roleId }: { userId: string; roleId: number }) => {
      const { error } = await supabase.rpc("admin_set_user_role", {
        target_user_id: userId,
        new_role_id: roleId,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "audit_logs"] });
    },
  });
}

export function useSetUserStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ userId, active }: { userId: string; active: boolean }) => {
      const { error } = await supabase.rpc("admin_set_user_status", {
        target_user_id: userId,
        p_active: active,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "audit_logs"] });
    },
  });
}

export function useAuditLogs() {
  return useQuery({
    queryKey: ["admin", "audit_logs"],
    queryFn: async (): Promise<(AuditLog & { profiles: Profile | null })[]> => {
      const { data, error } = await supabase
        .from("audit_logs")
        .select("*, profiles(*)")
        .order("created_at", { ascending: false })
        .limit(200);
      if (error) throw error;
      return data as unknown as (AuditLog & { profiles: Profile | null })[];
    },
  });
}

export interface EmailChangeRequest {
  id: string;
  user_id: string;
  requested_email: string;
  status: "pending" | "approved" | "rejected";
  admin_reason: string | null;
  created_at: string;
  user: {
    full_name: string | null;
    current_email: string | null;
  };
}

export function useEmailRequests() {
  return useQuery({
    queryKey: ["admin", "email_requests"],
    queryFn: async (): Promise<EmailChangeRequest[]> => {
      // We will do a join on profiles and auth.users via RPC or manually.
      // Since auth.users is not accessible directly, we can use the admin_list_users RPC to map emails.
      // Wait, we can fetch email_change_requests, and then map over admin_list_users.
      const [{ data: reqs, error }, { data: users, error: uErr }] = await Promise.all([
        supabase
          .from("email_change_requests")
          .select("*")
          .order("created_at", { ascending: false }),
        supabase.rpc("admin_list_users"),
      ]);

      if (error) throw error;
      if (uErr) throw uErr;
      if (pErr) throw pErr;

      const userMap = new Map(
        users.map((u: any) => [u.id, { full_name: u.full_name, current_email: u.email }]),
      );

      return reqs.map((r: any) => ({
        ...r,
        user: userMap.get(r.user_id) || { full_name: "Unknown", current_email: "Unknown" },
      }));
    },
  });
}

export function useDecideEmailChange() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      approved,
      reason,
    }: {
      id: string;
      approved: boolean;
      reason: string;
    }) => {
      const rpcName = approved ? "admin_approve_email_change" : "admin_reject_email_change";
      const { error } = await supabase.rpc(rpcName, { req_id: id, p_reason: reason });
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "email_requests"] });
      qc.invalidateQueries({ queryKey: ["admin", "users"] });
    },
  });
}
