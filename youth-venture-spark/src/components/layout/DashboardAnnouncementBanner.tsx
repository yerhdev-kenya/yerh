import { useState, useEffect } from "react";
import { useAnnouncements } from "@/hooks/useCms";
import { Megaphone, X } from "lucide-react";
import { Link } from "react-router-dom";

export function DashboardAnnouncementBanner() {
  const { data: announcements = [], isLoading } = useAnnouncements();
  const [isVisible, setIsVisible] = useState(true);
  const [currentIdx, setCurrentIdx] = useState(0);

  // Auto-dismiss after 5 minutes (300,000 ms)
  useEffect(() => {
    const timer = setTimeout(
      () => {
        setIsVisible(false);
      },
      5 * 60 * 1000,
    );
    return () => clearTimeout(timer);
  }, []);

  // Cycle announcements every 5 seconds if there are multiple
  useEffect(() => {
    if (announcements.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIdx((prev) => (prev + 1) % announcements.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [announcements.length]);

  if (isLoading || announcements.length === 0 || !isVisible) return null;

  const currentAnnouncement = announcements[currentIdx];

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
          <Link
            to="/inbox"
            className="text-xs font-bold underline shrink-0 hover:text-white transition-colors ml-2"
          >
            Read more
          </Link>
        </div>
      </div>

      <button
        onClick={() => setIsVisible(false)}
        className="shrink-0 ml-4 p-1 rounded-full hover:bg-navy/10 transition-colors"
        aria-label="Dismiss announcement"
      >
        <X className="size-4" />
      </button>
    </div>
  );
}
