import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/client";
import { useAuth } from "@/app/auth-context";
import type { NavItemRow, NavGroup } from "@/lib/rows";
import { resolveNavIcon } from "@/components/layout/nav-icons";

export interface NavItem {
  to: string;
  label: string;
  icon: ReturnType<typeof resolveNavIcon>;
  permission?: string;
}

function toNavItem(row: NavItemRow): NavItem {
  return {
    to: row.path,
    label: row.label,
    icon: resolveNavIcon(row.icon),
    permission: row.permission ?? undefined,
  };
}

/** Active nav items for one sidebar, in display order — what AppSidebar renders. */
export function useNavItems(navGroup: NavGroup | null) {
  return useQuery({
    queryKey: ["nav_items", navGroup],
    enabled: !!navGroup,
    queryFn: async (): Promise<NavItem[]> => {
      const { data, error } = await supabase
        .from("nav_items")
        .select("*")
        .eq("nav_group", navGroup as NavGroup)
        .eq("is_active", true)
        .order("order_index");
      if (error) throw error;
      return ((data ?? []) as NavItemRow[]).map(toNavItem);
    },
  });
}

/** Every nav item across every group, active or not — the admin editor's source of truth. */
export function useAllNavItems() {
  return useQuery({
    queryKey: ["admin", "nav_items"],
    queryFn: async (): Promise<NavItemRow[]> => {
      const { data, error } = await supabase
        .from("nav_items")
        .select("*")
        .order("nav_group")
        .order("order_index");
      if (error) throw error;
      return (data ?? []) as NavItemRow[];
    },
  });
}

function useInvalidateNav() {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: ["nav_items"] });
    queryClient.invalidateQueries({ queryKey: ["admin", "nav_items"] });
  };
}

export function useCreateNavItem() {
  const { user } = useAuth();
  const invalidate = useInvalidateNav();
  return useMutation({
    mutationFn: async (input: {
      nav_group: NavGroup;
      path: string;
      label: string;
      icon: string;
      permission: string | null;
      order_index: number;
    }) => {
      const { error } = await supabase.from("nav_items").insert({ ...input, updated_by: user?.id });
      if (error) throw error;
    },
    onSuccess: invalidate,
  });
}

export function useUpdateNavItem() {
  const { user } = useAuth();
  const invalidate = useInvalidateNav();
  return useMutation({
    mutationFn: async ({
      id,
      ...patch
    }: {
      id: string;
      nav_group?: NavGroup;
      path?: string;
      label?: string;
      icon?: string;
      permission?: string | null;
      order_index?: number;
      is_active?: boolean;
    }) => {
      const { error } = await supabase
        .from("nav_items")
        .update({ ...patch, updated_by: user?.id, updated_at: new Date().toISOString() })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: invalidate,
  });
}

export function useDeleteNavItem() {
  const invalidate = useInvalidateNav();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("nav_items").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: invalidate,
  });
}

/** Swaps order_index with the item immediately before/after it in the same group. */
export function useReorderNavItem() {
  const { user } = useAuth();
  const invalidate = useInvalidateNav();
  return useMutation({
    mutationFn: async ({ a, b }: { a: NavItemRow; b: NavItemRow }) => {
      const now = new Date().toISOString();
      const [{ error: e1 }, { error: e2 }] = await Promise.all([
        supabase
          .from("nav_items")
          .update({ order_index: b.order_index, updated_by: user?.id, updated_at: now })
          .eq("id", a.id),
        supabase
          .from("nav_items")
          .update({ order_index: a.order_index, updated_by: user?.id, updated_at: now })
          .eq("id", b.id),
      ]);
      if (e1) throw e1;
      if (e2) throw e2;
    },
    onSuccess: invalidate,
  });
}

/** All permission names, for the admin editor's permission picker. */
export function usePermissionNames() {
  return useQuery({
    queryKey: ["permissions", "names"],
    queryFn: async (): Promise<string[]> => {
      const { data, error } = await supabase.from("permissions").select("name").order("name");
      if (error) throw error;
      return (data ?? []).map((p) => p.name);
    },
  });
}
