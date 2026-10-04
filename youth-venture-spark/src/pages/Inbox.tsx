import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { formatDistanceToNow, format } from "date-fns";
import { AppShell } from "@/components/layout/AppShell";
import { EmptyHint, Pill } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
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
  const { icon: Icon, tone } = configFor(notification.type);
  const unread = !notification.read_at;
  const created = new Date(notification.created_at);

  return (
    <button
      type="button"
      onClick={() => onOpen(notification)}
      className={`group flex w-full items-center justify-between gap-3 rounded-md border-b last:border-0 p-3 text-left transition hover:bg-muted/50 ${
        unread ? "bg-gold/5" : "bg-transparent"
      }`}
    >
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <span
          className={`flex size-8 shrink-0 items-center justify-center rounded-full ${
            unread ? "bg-gold/20 text-gold-foreground" : "bg-muted text-muted-foreground"
          }`}
        >
          <Icon className="size-3.5" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="truncate font-medium text-navy text-sm">{notification.title}</span>
            {unread && <span className="size-1.5 shrink-0 rounded-full bg-gold" />}
          </div>
          {notification.body && (
            <span className="block truncate text-xs text-muted-foreground">
              {notification.body}
            </span>
          )}
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">
        <span>{formatDistanceToNow(created, { addSuffix: true })}</span>
        {notification.link_path && (
          <ChevronRight className="size-3.5 opacity-0 transition group-hover:opacity-100" />
        )}
      </div>
    </button>
  );
}

function AnnouncementRow({ announcement, isNew }: { announcement: Announcement; isNew: boolean }) {
  const created = new Date(announcement.created_at);
  const navigate = useNavigate();

  return (
    <button
      type="button"
      onClick={() => navigate(`/dashboard/announcements/${announcement.id}`)}
      className={`group flex w-full items-center justify-between gap-3 rounded-md border-b last:border-0 p-3 text-left transition hover:bg-muted/50 ${
        isNew ? "bg-gold/5" : "bg-transparent"
      }`}
    >
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <span
          className={`flex size-8 shrink-0 items-center justify-center rounded-full ${
            isNew ? "bg-gold/20 text-gold-foreground" : "bg-muted text-muted-foreground"
          }`}
        >
          <Megaphone className="size-3.5" />
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="font-medium text-navy text-sm truncate">{announcement.title}</span>
            {isNew && <span className="size-1.5 shrink-0 rounded-full bg-gold" />}
          </div>
          <span className="block truncate text-xs text-muted-foreground">{announcement.body}</span>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">
        <span>{formatDistanceToNow(created, { addSuffix: true })}</span>
        <ChevronRight className="size-3.5 opacity-0 transition group-hover:opacity-100" />
      </div>
    </button>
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

      {(!announcementsLoading || !isLoading) && !nothingAtAll && (
        <div className="mx-auto max-w-3xl">
          <Accordion
            type="multiple"
            defaultValue={["unread", "announcements"]}
            className="w-full space-y-4"
          >
            <AccordionItem
              value="unread"
              className="border rounded-lg bg-white overflow-hidden shadow-sm px-2"
            >
              <AccordionTrigger className="hover:no-underline py-4 px-2">
                <div className="flex items-center gap-3">
                  <h2 className="font-display text-lg font-semibold text-navy flex items-center gap-2">
                    Unread
                    {unread.length > 0 && (
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gold text-[10px] font-bold text-navy">
                        {unread.length}
                      </span>
                    )}
                  </h2>
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-2 pb-4">
                {unread.length === 0 ? (
                  <p className="text-sm text-muted-foreground p-4 text-center">
                    No unread notifications.
                  </p>
                ) : (
                  <div className="flex flex-col">
                    {unread.map((n) => (
                      <NotificationRow key={n.id} notification={n} onOpen={handleOpen} />
                    ))}
                  </div>
                )}
              </AccordionContent>
            </AccordionItem>

            <AccordionItem
              value="announcements"
              className="border rounded-lg bg-white overflow-hidden shadow-sm px-2"
            >
              <AccordionTrigger className="hover:no-underline py-4 px-2">
                <div className="flex items-center gap-3">
                  <h2 className="font-display text-lg font-semibold text-navy flex items-center gap-2">
                    Announcements
                    {unseenAnnouncements > 0 && (
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gold text-[10px] font-bold text-navy">
                        {unseenAnnouncements}
                      </span>
                    )}
                  </h2>
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-2 pb-4">
                {announcements.length === 0 ? (
                  <p className="text-sm text-muted-foreground p-4 text-center">
                    No active announcements.
                  </p>
                ) : (
                  <div className="flex flex-col">
                    {announcements.map((a) => (
                      <AnnouncementRow
                        key={a.id}
                        announcement={a}
                        isNew={newOnArrival.current?.has(a.id) ?? false}
                      />
                    ))}
                  </div>
                )}
              </AccordionContent>
            </AccordionItem>

            {read.length > 0 && (
              <AccordionItem
                value="all"
                className="border rounded-lg bg-white overflow-hidden shadow-sm px-2"
              >
                <AccordionTrigger className="hover:no-underline py-4 px-2">
                  <h2 className="font-display text-lg font-semibold text-navy">Earlier</h2>
                </AccordionTrigger>
                <AccordionContent className="px-2 pb-4">
                  <div className="flex flex-col">
                    {read.map((n) => (
                      <NotificationRow key={n.id} notification={n} onOpen={handleOpen} />
                    ))}
                  </div>
                </AccordionContent>
              </AccordionItem>
            )}
          </Accordion>
        </div>
      )}
    </AppShell>
  );
}
