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
import type { Notification } from "@/lib/rows";
import {
  Award,
  BellRing,
  CheckCheck,
  ChevronRight,
  FileCheck2,
  Inbox as InboxIcon,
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

export default function Inbox() {
  const { data: notifications = [], isLoading } = useNotifications();
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();
  const navigate = useNavigate();

  const unread = notifications.filter((n) => !n.read_at);
  const read = notifications.filter((n) => n.read_at);

  const handleOpen = (n: Notification) => {
    if (!n.read_at) markRead.mutate(n.id);
    if (n.link_path) navigate(n.link_path);
  };

  return (
    <AppShell
      title="Notifications"
      subtitle="Everything YERH has flagged for you, newest first."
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

      {!isLoading && notifications.length === 0 && (
        <div className="card-soft flex flex-col items-center justify-center px-6 py-16 text-center">
          <InboxIcon className="size-12 text-muted-foreground/30" />
          <h3 className="mt-4 font-display text-xl font-semibold text-navy">
            You're all caught up
          </h3>
          <p className="mt-2 max-w-sm text-sm text-muted-foreground">
            Certificates, mentorship requests, application decisions and community replies will land
            here.
          </p>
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
