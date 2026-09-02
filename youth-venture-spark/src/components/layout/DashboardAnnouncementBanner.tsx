import { useState, useEffect } from "react";
import { useAnnouncements } from "@/hooks/useCms";
import { useAuth } from "@/app/auth-context";
import { Megaphone, X } from "lucide-react";
import { Link } from "react-router-dom";

export function DashboardAnnouncementBanner() {
  const { data: announcements = [], isLoading } = useAnnouncements();
  const { user } = useAuth();
  const [isVisible, setIsVisible] = useState(true);
  const [currentIdx, setCurrentIdx] = useState(0);

  const [unseenAnnouncements, setUnseenAnnouncements] = useState<typeof announcements>([]);

  // Filter out announcements that have already been seen by this user
  useEffect(() => {
    if (isLoading || !user) return;
    const seenKey = `yerh_seen_ann_${user.id}`;
    let seenIds: string[] = [];
    try {
      seenIds = JSON.parse(localStorage.getItem(seenKey) || "[]");
    } catch (e) {
      console.warn(e);
    }

    const unseen = announcements.filter((a) => !seenIds.includes(a.id));
    setUnseenAnnouncements(unseen);
  }, [announcements, isLoading, user]);

  const markAllAsSeen = () => {
    if (!user) return;
    const seenKey = `yerh_seen_ann_${user.id}`;
    try {
      const existing = JSON.parse(localStorage.getItem(seenKey) || "[]");
      const newIds = unseenAnnouncements.map((a) => a.id);
      localStorage.setItem(seenKey, JSON.stringify([...new Set([...existing, ...newIds])]));
    } catch (e) {
      console.warn(e);
    }
    setIsVisible(false);
  };

  // Auto-dismiss after 10 seconds
  useEffect(() => {
    if (unseenAnnouncements.length === 0) return;
    const timer = setTimeout(() => {
      markAllAsSeen();
    }, 10 * 1000);
    return () => clearTimeout(timer);
  }, [unseenAnnouncements, user]);

  // Cycle announcements every 3.5 seconds if there are multiple
  useEffect(() => {
    if (unseenAnnouncements.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIdx((prev) => (prev + 1) % unseenAnnouncements.length);
    }, 3500);
    return () => clearInterval(interval);
  }, [unseenAnnouncements.length]);

  if (isLoading || unseenAnnouncements.length === 0 || !isVisible) return null;

  const currentAnnouncement = unseenAnnouncements[currentIdx];

  return (
    <div className="bg-gold text-navy px-4 py-2 flex items-center justify-between shadow-md relative z-40 overflow-hidden group">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/4 w-32 h-32 bg-white/20 rounded-full blur-2xl pointer-events-none" />

      <div
        className="flex-1 min-w-0 flex items-center gap-3 animate-in fade-in slide-in-from-right-4 duration-500"
        key={currentAnnouncement.id}
      >
        <div className="bg-navy/10 p-1.5 rounded-full shrink-0">
          <Megaphone className="size-4 text-navy" />
        </div>
        <div className="flex items-center gap-2 truncate">
          <span className="font-bold text-sm shrink-0">Announcement:</span>
          <span className="text-sm font-medium truncate">{currentAnnouncement.title}</span>
          <span className="text-navy/70 text-sm truncate hidden sm:inline-block">
            · {currentAnnouncement.body}
          </span>
        </div>
      </div>

      <button
        onClick={markAllAsSeen}
        className="shrink-0 ml-4 p-1 rounded-full hover:bg-navy/10 transition-colors"
        aria-label="Dismiss announcement"
      >
        <X className="size-4" />
      </button>
    </div>
  );
}
