import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/client";
import { useAuth } from "@/app/auth-context";
import { useAnnouncementInbox } from "@/hooks/useAnnouncementInbox";
import type { Notification } from "@/lib/rows";
import { useApprovalQueue } from "@/hooks/useAdmin";
import { useRoleApplicationQueue } from "@/hooks/useRoleApplications";
import { useGroups } from "@/hooks/useGroups";

export function useNotifications() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["notifications", user?.id],
    queryFn: async (): Promise<Notification[]> => {
      const { data, error } = await supabase
        .from("notifications")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(50);
      if (error) throw error;
      return data ?? [];
    },
    enabled: !!user,
    refetchInterval: 60_000,
  });
}

export function useUnreadNotificationCount() {
  const { data } = useNotifications();
  return data?.filter((n) => !n.read_at).length ?? 0;
}

export function useMarkNotificationRead() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("notifications")
        .update({ read_at: new Date().toISOString() } as any)
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notifications", user?.id] }),
  });
}

export function useAutoClearNotifications() {
  const { data: notifications = [] } = useNotifications();
  const markRead = useMarkNotificationRead();
  const location = useLocation();
  const markedRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const unread = notifications.filter((n) => !n.read_at && n.link_path);
    if (unread.length === 0) return;

    const currentPathExact = location.pathname + location.search;
    const currentPathBase = location.pathname;

    for (const n of unread) {
      if (!n.link_path) continue;

      const matchExact = n.link_path === currentPathExact;
      const matchBase = n.link_path === currentPathBase;

      // Some link_paths might be '/network?post=123', others just '/events'
      if ((matchExact || matchBase) && !markedRef.current.has(n.id)) {
        markedRef.current.add(n.id);
        markRead.mutate(n.id);
      }
    }
  }, [notifications, location.pathname, location.search, markRead]);
}

export function useMarkAllNotificationsRead() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (!user) return;
      const { error } = await supabase
        .from("notifications")
        .update({ read_at: new Date().toISOString() } as any)
        .eq("user_id", user.id)
        .is("read_at", null);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notifications", user?.id] }),
  });
}

/**
 * Unread counts keyed by sidebar nav path, for the "something new here" dots.
 *
 * Every notification already carries the `link_path` it navigates to, so the
 * sidebar can be driven off that rather than each feature maintaining its own
 * unread flag. A notification is attributed to the *most specific* nav path it
 * matches - `/events/123` counts against "Bootcamps & Events", not
 * "Dashboard" - so a single notification never lights up two items.
 *
 * `/inbox` is special-cased to the total unread count: the inbox lists every
 * notification regardless of where it points, so its dot should reflect all of
 * them.
 */
export function useNavUnreadCounts(navPaths: string[]): Record<string, number> {
  const { user } = useAuth();
  const { data: notifications = [] } = useNotifications();
  const { unseenCount: unseenAnnouncements } = useAnnouncementInbox();

  // Conditionally fetch queues for admin badge
  const isAdmin = !!user?.canAccessAdminPortal;
  const { data: approvalItems = [] } = useApprovalQueue({ enabled: isAdmin });
  const { data: roleApps = [] } = useRoleApplicationQueue({ enabled: isAdmin });
  const { getPendingApprovals } = useGroups();
  const { data: groupApps = [] } = getPendingApprovals;

  const counts: Record<string, number> = {};
  const unread = notifications.filter((n) => !n.read_at);

  // Longest first so the most specific nav path claims the notification.
  const ranked = [...navPaths].sort((a, b) => b.length - a.length);

  for (const n of unread) {
    const path = n.link_path;
    if (!path) continue;
    const match = ranked.find((p) => p !== "/inbox" && (path === p || path.startsWith(p + "/")));
    if (match) counts[match] = (counts[match] ?? 0) + 1;
  }

  // The inbox carries both personal notifications and broadcast announcements.
  const inboxTotal = unread.length + unseenAnnouncements;
  if (navPaths.includes("/inbox") && inboxTotal > 0) counts["/inbox"] = inboxTotal;

  // Separate the counts for Users vs Global Approvals
  if (isAdmin && navPaths.includes("/admin/users")) {
    if (groupApps.length > 0) {
      counts["/admin/users"] = (counts["/admin/users"] ?? 0) + groupApps.length;
    }
  }

  if (isAdmin && navPaths.includes("/admin/approvals")) {
    const genericApprovals =
      approvalItems.filter((i) => i.status === "pending").length +
      roleApps.filter((a) => a.status === "pending").length;
    if (genericApprovals > 0) {
      counts["/admin/approvals"] = (counts["/admin/approvals"] ?? 0) + genericApprovals;
    }
  }

  // Add pending incubation matchmaking count to the admin mentorship nav item
  const { data: pendingMatches = [] } = useQuery({
    queryKey: ["pending_mentorship_matches_count"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("mentorship_matches")
        .select("id")
        .eq("pathway", "virtual_incubation")
        .eq("status", "pending");
      if (error) return [];
      return data ?? [];
    },
    enabled: isAdmin && navPaths.includes("/admin/mentorship"),
    refetchInterval: 60_000,
  });

  if (isAdmin && navPaths.includes("/admin/mentorship") && pendingMatches.length > 0) {
    counts["/admin/mentorship"] = (counts["/admin/mentorship"] ?? 0) + pendingMatches.length;
  }

  return counts;
}
