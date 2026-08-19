import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { formatDistanceToNow, format } from "date-fns";
import { AppShell } from "@/components/layout/AppShell";
import { EmptyHint, Pill } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useNotifications,
  useMarkNotificationRead,
  useMarkAllNotificationsRead,
} from "@/hooks/useNotifications";
import { useAnnouncementInbox } from "@/hooks/useAnnouncementInbox";
import type { Announcement, Notification } from "@/lib/rows";
import {
  Award,
  BellRing,
  CheckCheck,
  ChevronRight,
  FileCheck2,
  Inbox as InboxIcon,
  Megaphone,
  MessageSquare,
  UserPlus,
  type LucideIcon,
} from "lucide-react";

interface TypeConfig {
  icon: LucideIcon;
  label: string;
  tone: "gold" | "navy" | "success" | "default";
}

const TYPE_CONFIG: Record<string, TypeConfig> = {
  certificate_issued: { icon: Award, label: "Certificate", tone: "gold" },
  match_request: { icon: UserPlus, label: "Mentorship", tone: "navy" },
  forum_reply: { icon: MessageSquare, label: "Community", tone: "navy" },
  approval: { icon: FileCheck2, label: "Approval", tone: "success" },
  role_application: { icon: FileCheck2, label: "Application", tone: "success" },
};

function configFor(type: string): TypeConfig {
  return TYPE_CONFIG[type] ?? { icon: BellRing, label: "Update", tone: "default" };
}

function NotificationRow({
  notification,
  onOpen,
}: {
  notification: Notification;
  onOpen: (n: Notification) => void;
}) {
  const { icon: Icon, label, tone } = configFor(notification.type);
  const unread = !notification.read_at;
  const created = new Date(notification.created_at);

  return (
    <button
      type="button"
      onClick={() => onOpen(notification)}
      className={`group flex w-full items-start gap-4 rounded-xl border p-4 text-left transition hover:shadow-elevated ${
        unread ? "border-gold/30 bg-gold/5" : "border-border bg-white"
      }`}
    >
      <span
        className={`mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full ${
          unread ? "bg-gold/20 text-gold-foreground" : "bg-muted text-muted-foreground"
        }`}
      >
        <Icon className="size-4" />
      </span>

      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-2">
          <Pill tone={tone}>{label}</Pill>
          {unread && (
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-widest text-gold-foreground">
              <span className="size-1.5 rounded-full bg-gold" /> New
            </span>
          )}
        </span>
        <span className="mt-1.5 block font-display text-base font-semibold text-navy">
          {notification.title}
        </span>
        {notification.body && (
          <span className="mt-0.5 block text-sm text-muted-foreground">{notification.body}</span>
        )}
        <span
          className="mt-2 block text-xs text-muted-foreground/70"
          title={format(created, "PPpp")}
        >
          {formatDistanceToNow(created, { addSuffix: true })}
        </span>
      </span>

      {notification.link_path && (
        <ChevronRight className="mt-1 size-4 shrink-0 text-muted-foreground opacity-0 transition group-hover:opacity-100" />
      )}
    </button>
  );
}

/**
 * A broadcast announcement. Visually distinct from a personal notification —
 * it is addressed to an audience, not to you, and it has no destination to
 * navigate to, so it renders as a card rather than a button.
 */
function AnnouncementRow({ announcement, isNew }: { announcement: Announcement; isNew: boolean }) {
  const created = new Date(announcement.created_at);

  return (
    <article
      className={`flex items-start gap-4 rounded-xl border p-4 ${
        isNew ? "border-gold/40 bg-gold/5" : "border-border bg-white"
      }`}
    >
      <span
        className={`mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full ${
          isNew ? "bg-gold/20 text-gold-foreground" : "bg-muted text-muted-foreground"
        }`}
      >
        <Megaphone className="size-4" />
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <Pill tone="gold">Announcement</Pill>
          {announcement.audience !== "all" && (
            <Pill>{announcement.audience.replace(/_/g, " ")}</Pill>
          )}
          {isNew && (
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-widest text-gold-foreground">
              <span className="size-1.5 rounded-full bg-gold" /> New
            </span>
          )}
        </div>

        <h3 className="mt-1.5 font-display text-base font-semibold text-navy">
          {announcement.title}
        </h3>
        <p className="mt-0.5 whitespace-pre-line text-sm text-muted-foreground">
          {announcement.body}
        </p>
        <p className="mt-2 text-xs text-muted-foreground/70" title={format(created, "PPpp")}>
          {formatDistanceToNow(created, { addSuffix: true })}
        </p>
      </div>
    </article>
  );
}

export default function Inbox() {
  const { data: notifications = [], isLoading } = useNotifications();
  const {
    announcements,
    unseenCount: unseenAnnouncements,
    isUnseen,
    isLoading: announcementsLoading,
    markAllSeen,
  } = useAnnouncementInbox();
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();
  const navigate = useNavigate();

  // Freeze which announcements were new *on arrival*, then mark them seen.
  // Without the snapshot, marking them seen would clear the "New" pills in the
  // same render and the visitor would never learn what had changed.
  const newOnArrival = useRef<Set<string> | null>(null);
  if (newOnArrival.current === null && !announcementsLoading) {
    newOnArrival.current = new Set(announcements.filter(isUnseen).map((a) => a.id));
  }

  useEffect(() => {
    if (!announcementsLoading) markAllSeen();
    // Runs once the announcements land; markAllSeen is idempotent per timestamp.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [announcementsLoading]);

  const unread = notifications.filter((n) => !n.read_at);
  const read = notifications.filter((n) => n.read_at);

  const handleOpen = (n: Notification) => {
    if (!n.read_at) markRead.mutate(n.id);
    if (n.link_path) navigate(n.link_path);
  };

  const nothingAtAll = notifications.length === 0 && announcements.length === 0;

  return (
    <AppShell
      title="Inbox"
      subtitle="Announcements from YERH and everything flagged for you, newest first."
      actions={
        unread.length > 0 ? (
          <Button
            size="sm"
            variant="outline"
            onClick={() => markAllRead.mutate()}
            disabled={markAllRead.isPending}
          >
            <CheckCheck className="size-4" /> Mark all read
          </Button>
        ) : undefined
      }
    >
      {isLoading && (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-xl" />
          ))}
        </div>
      )}

      {!isLoading && !announcementsLoading && nothingAtAll && (
        <div className="card-soft flex flex-col items-center justify-center px-6 py-16 text-center">
          <InboxIcon className="size-12 text-muted-foreground/30" />
          <h3 className="mt-4 font-display text-xl font-semibold text-navy">
            You're all caught up
          </h3>
          <p className="mt-2 max-w-sm text-sm text-muted-foreground">
            Announcements, certificates, mentorship requests, application decisions and community
            replies all land here.
          </p>
        </div>
      )}

      {!announcementsLoading && announcements.length > 0 && (
        <div className="mx-auto mb-8 max-w-3xl">
          <section>
            <div className="mb-3 flex items-center justify-between gap-4">
              <h2 className="font-display text-lg font-semibold text-navy">
                Announcements
                {unseenAnnouncements > 0 && ` (${unseenAnnouncements} new)`}
              </h2>
              <span className="text-xs text-muted-foreground">Posted to everyone in your role</span>
            </div>
            <div className="space-y-3">
              {announcements.map((a) => (
                <AnnouncementRow
                  key={a.id}
                  announcement={a}
                  isNew={newOnArrival.current?.has(a.id) ?? false}
                />
              ))}
            </div>
          </section>
        </div>
      )}

      {!isLoading && notifications.length > 0 && (
        <div className="mx-auto max-w-3xl space-y-8">
          <section>
            <div className="mb-3 flex items-center justify-between gap-4">
              <h2 className="font-display text-lg font-semibold text-navy">
                Unread{unread.length > 0 && ` (${unread.length})`}
              </h2>
            </div>
            {unread.length === 0 ? (
              <EmptyHint>No unread notifications — you're up to date.</EmptyHint>
            ) : (
              <div className="space-y-3">
                {unread.map((n) => (
                  <NotificationRow key={n.id} notification={n} onOpen={handleOpen} />
                ))}
              </div>
            )}
          </section>

          {read.length > 0 && (
            <section>
              <h2 className="mb-3 font-display text-lg font-semibold text-navy">Earlier</h2>
              <div className="space-y-3">
                {read.map((n) => (
                  <NotificationRow key={n.id} notification={n} onOpen={handleOpen} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </AppShell>
  );
}
