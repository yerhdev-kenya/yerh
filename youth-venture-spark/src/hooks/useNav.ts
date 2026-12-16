import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { SupabaseClient } from "@supabase/supabase-js";
import { supabase } from "@/lib/client";
import { useAuth } from "@/app/auth-context";
import type { NavItemRow, NavGroup } from "@/lib/rows";
import { resolveNavIcon } from "@/components/layout/nav-icons";

// nav_items isn't in the generated Database type yet ?" see
// database.types.interim.ts. This is the one isolated boundary cast;
// every call site below is still checked against NavItemRow/Insert/Update.
// Once database.types.ts is regenerated, delete this and call
// supabase.from("nav_items") directly like every other table.
const navItems = () => (supabase as unknown as SupabaseClient).from("nav_items");

export interface NavItem {
  to: string;
  label: string;
  icon: ReturnType<typeof resolveNavIcon>;
  permission?: string;
}

function mapLabels(row: NavItemRow): NavItemRow {
  const newRow = { ...row };
  if (newRow.label.toLowerCase() === "dashboard") newRow.label = "Home";
  if (newRow.label.toLowerCase() === "mentor hub") newRow.label = "Hub";
  if (newRow.nav_group === "entrepreneur" && newRow.label.toLowerCase().includes("venture"))
    newRow.label = "Venture";
  if (
    newRow.nav_group === "entrepreneur" &&
    (newRow.path === "/events" || newRow.path === "/dashboard/events")
  )
    newRow.label = "Events";
  if (newRow.path === "/certificates" || newRow.label.toLowerCase() === "certificates")
    newRow.label = "My Certificates";
  if (newRow.path === "/marketplace") newRow.label = "Marketplace";
  if (newRow.path === "/courses") newRow.label = "Courses";

  return newRow;
}

function toNavItem(row: NavItemRow): NavItem {
  let path = row.path;
  // HOTFIX: The database seeded the entrepreneur's marketplace link to the public /marketplace
  // This patches it on the frontend to point to their internal dashboard instead.
  if (row.nav_group === "entrepreneur" && path === "/marketplace") {
    path = "/marketplace";
  }
  if (path === "/dashboard/events") {
    path = "/events";
  }
  // Route entrepreneurs to the internal dashboard opportunities page rather
  // than the public-facing /opportunities page or legacy /hub-opportunities.
  if (
    row.nav_group === "entrepreneur" &&
    (path === "/opportunities" ||
      path === "/hub-opportunities" ||
      path === "/directory/opportunities")
  ) {
    path = "/dashboard/opportunities";
  }

  return {
    to: path,
    label: row.label,
    icon: resolveNavIcon(row.icon),
    permission: row.permission ?? undefined,
  };
}

/** Active nav items for one sidebar, in display order — what AppSidebar renders. */
export function useNavItems(navGroup: NavGroup | null) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["nav_items", navGroup, user?.id],
    enabled: !!navGroup,
    queryFn: async (): Promise<NavItem[]> => {
      const { data, error } = await navItems()
        .select("*")
        .eq("nav_group", navGroup as NavGroup)
        .eq("is_active", true)
        .order("order_index");
      let rows = (data ?? []) as NavItemRow[];

      if (navGroup === "entrepreneur" && !rows.some((r) => r.path === "/courses")) {
        rows = [
          ...rows,
          {
            id: "courses-fallback",
            nav_group: "entrepreneur",
            path: "/courses",
            label: "Courses",
            icon: "graduation-cap",
            permission: null,
            order_index: 3,
            is_active: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            updated_by: null,
          },
        ];
      }

      if (navGroup === "entrepreneur" && !rows.some((r) => r.path === "/marketplace")) {
        rows = [
          ...rows,
          {
            id: "marketplace-fallback",
            nav_group: "entrepreneur",
            path: "/marketplace",
            label: "Marketplace",
            icon: "shopping-bag",
            permission: null,
            order_index: 5,
            is_active: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            updated_by: null,
          },
        ];
      }

      if (navGroup === "entrepreneur" && !rows.some((r) => r.path === "/certificates")) {
        rows = [
          ...rows,
          {
            id: "certificates-fallback",
            nav_group: "entrepreneur",
            path: "/certificates",
            label: "My Certificates",
            icon: "award",
            permission: null,
            order_index: 13,
            is_active: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            updated_by: null,
          },
        ];
      }

      // Ensure entrepreneurs always have an Opportunities link pointing inward
      const hasOpportunitiesLink = rows.some(
        (r) =>
          r.path === "/dashboard/opportunities" ||
          r.path === "/opportunities" ||
          r.path === "/hub-opportunities" ||
          r.path === "/directory/opportunities",
      );
      if (navGroup === "entrepreneur" && !hasOpportunitiesLink) {
        rows = [
          ...rows,
          {
            id: "opportunities-fallback",
            nav_group: "entrepreneur",
            path: "/dashboard/opportunities",
            label: "Opportunities",
            icon: "briefcase",
            permission: null,
            order_index: 7,
            is_active: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            updated_by: null,
          },
        ];
      }

      if (navGroup === "entrepreneur" && !rows.some((r) => r.path === "/dashboard/inquiries")) {
        rows = [
          ...rows,
          {
            id: "inquiries-fallback",
            nav_group: "entrepreneur",
            path: "/dashboard/inquiries",
            label: "Inquiries",
            icon: "inbox",
            permission: null,
            order_index: 15,
            is_active: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            updated_by: null,
          },
        ];
      }
      if (navGroup === "admin" && !rows.some((r) => r.path === "/admin/network")) {
        rows = [
          ...rows,
          {
            id: "admin-network-fallback",
            nav_group: "admin",
            path: "/network",
            label: "Network & Chats",
            icon: "messages-square",
            permission: null,
            order_index: 25,
            is_active: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            updated_by: null,
          },
        ];
      }

      if (
        (navGroup === "admin" || navGroup === "content_manager") &&
        !rows.some((r) => r.path === "/admin/opportunities")
      ) {
        rows = [
          ...rows,
          {
            id: "admin-opportunities-fallback",
            nav_group: navGroup,
            path: "/admin/opportunities",
            label: "Opportunities",
            icon: "briefcase",
            permission: "opportunities.manage",
            order_index: 5,
            is_active: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            updated_by: null,
          },
        ];
      }

      if (navGroup === "admin" && !rows.some((r) => r.path === "/admin/payments")) {
        rows = [
          ...rows,
          {
            id: "admin-payments-fallback",
            nav_group: "admin",
            path: "/admin/payments",
            label: "Payments",
            icon: "credit-card",
            permission: "cms:manage",
            order_index: 26,
            is_active: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            updated_by: null,
          },
        ];
      }

      if (
        navGroup === "entrepreneur" &&
        !rows.some((r) => r.path === "/events" || r.path === "/dashboard/events")
      ) {
        rows = [
          ...rows,
          {
            id: "events-fallback",
            nav_group: "entrepreneur",
            path: "/events",
            label: "Events",
            icon: "calendar-days",
            permission: null,
            order_index: 6,
            is_active: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            updated_by: null,
          },
        ];
      }

      if (navGroup === "entrepreneur" && !rows.some((r) => r.path === "/events/mine")) {
        rows = [
          ...rows,
          {
            id: "events-mine-fallback",
            nav_group: "entrepreneur",
            path: "/events/mine",
            label: "My Events",
            icon: "calendar-check",
            permission: null,
            order_index: 12,
            is_active: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            updated_by: null,
          },
        ];
      }

      // Normalize path aliases like /dashboard/events to /events
      rows = rows.map((r) => {
        if (r.path === "/dashboard/events") {
          return { ...r, path: "/events" };
        }
        return r;
      });

      // Deduplicate by path so duplicate items in DB or fallback don't produce duplicate React keys
      const seenPaths = new Set<string>();
      rows = rows.filter((r) => {
        if (seenPaths.has(r.path)) return false;
        seenPaths.add(r.path);
        return true;
      });

      return rows
        .filter((row) => {
          if (row.nav_group === "admin" && row.path === "/admin/site-content") return false;

          if (user?.role === "guest_public") {
            const guestAllowed = [
              "/dashboard",
              "/courses",
              "/events",
              "/events/mine",
              "/marketplace",
              "/certificates",
            ];
            if (!guestAllowed.includes(row.path)) return false;
          }

          return true;
        })
        .map((row) => {
          if (user?.role === "guest_public") {
            // Guests must not be blocked by administrative permissions on learner/public nav items
            return { ...row, permission: null };
          }
          return row;
        })
        .map(mapLabels)
        .map(toNavItem);
    },
  });
}

/** Every nav item across every group, active or not ?" the admin editor's source of truth. */
export function useAllNavItems() {
  return useQuery({
    queryKey: ["admin", "nav_items"],
    queryFn: async (): Promise<NavItemRow[]> => {
      const { data, error } = await navItems().select("*").order("nav_group").order("order_index");
      if (error) throw error;
      return ((data ?? []) as NavItemRow[]).map(mapLabels);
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
      const { error } = await navItems().insert({ ...input, updated_by: user?.id });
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
      const { error } = await navItems()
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
      const { error } = await navItems().delete().eq("id", id);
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
        navItems()
          .update({ order_index: b.order_index, updated_by: user?.id, updated_at: now })
          .eq("id", a.id),
        navItems()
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
