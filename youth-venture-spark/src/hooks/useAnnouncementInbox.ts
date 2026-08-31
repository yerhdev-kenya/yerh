import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/app/auth-context";
import { useAnnouncements } from "@/hooks/useCms";
import type { Announcement } from "@/lib/rows";

/**
 * Announcements are broadcast content — one row is shown to a whole audience,
 * so unlike `notifications` there is no per-user `read_at` column to hang an
 * unread state off.
 *
 * Rather than add a per-user `announcement_reads` table (a migration, for a
 * badge), we remember the newest announcement each user has already seen in
 * localStorage. The timestamp is mirrored into the React Query cache so the
 * sidebar badge and the inbox both react the moment it changes — localStorage
 * on its own is not reactive.
 *
 * The trade-off worth knowing: "seen" is per-browser, not per-account. Signing
 * in elsewhere shows the announcements as new again. For a dismissable
 * broadcast banner that is the right cost; if it ever needs to follow the user
 * across devices, that is when the table earns its place.
 */
const STORAGE_PREFIX = "yerh:announcements-seen:";

function storageKey(userId: string | undefined) {
  return `${STORAGE_PREFIX}${userId ?? "anon"}`;
}

function readSeenAt(userId: string | undefined): string | null {
  try {
    return window.localStorage.getItem(storageKey(userId));
  } catch {
    // Private browsing / storage disabled — treat everything as already seen
    // rather than nagging with a badge that can never be cleared.
    return new Date().toISOString();
  }
}

export function useAnnouncementInbox() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { data: announcements = [], isLoading } = useAnnouncements();

  const seenKey = ["announcements", "seen", user?.id] as const;
  const { data: seenAt = null, isPending: seenPending } = useQuery({
    queryKey: seenKey,
    queryFn: () => readSeenAt(user?.id),
    staleTime: Infinity,
  });

  const isUnseen = (a: Announcement) => !seenAt || new Date(a.created_at) > new Date(seenAt);
  const unseen = announcements.filter(isUnseen);

  const markAllSeen = () => {
    if (announcements.length === 0) return;
    // Newest announcement wins; comparing against "now" would also swallow an
    // announcement posted a second later while the page was open.
    const newest = announcements.reduce(
      (max, a) => (new Date(a.created_at) > new Date(max) ? a.created_at : max),
      announcements[0].created_at,
    );
    try {
      window.localStorage.setItem(storageKey(user?.id), newest);
    } catch {
      /* storage unavailable — the cache update below still settles this session */
    }
    queryClient.setQueryData(seenKey, newest);
  };

  // Both queries must settle before "unseen" means anything: the seen
  // timestamp resolves on a microtask while announcements take a round trip,
  // so reading them independently would briefly mark everything as new.
  const settling = isLoading || seenPending;

  return {
    announcements,
    unseen: settling ? [] : unseen,
    unseenCount: settling ? 0 : unseen.length,
    isUnseen,
    isLoading: settling,
    markAllSeen,
  };
}
