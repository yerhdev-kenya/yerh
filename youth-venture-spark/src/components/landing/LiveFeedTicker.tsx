import { Link } from "react-router-dom";
import { MessageSquare } from "lucide-react";
import { useRecentCommunityActivity } from "@/hooks/useNetworking";
import { timeAgoShort } from "@/lib/relative-time";

/**
 * Horizontal marquee of the latest public forum activity. Renders nothing when
 * there is no public activity to show.
 */
export function LiveFeedTicker() {
  const { data: activity = [], isLoading } = useRecentCommunityActivity(10);

  if (isLoading || activity.length === 0) return null;

  // Repeat the list so the horizontal marquee never shows a gap.
  const items = [...activity, ...activity, ...activity];

  return (
    <div className="border-t border-border bg-surface/80 backdrop-blur-md overflow-hidden relative group">
      <div className="absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-surface/80 to-transparent z-10 pointer-events-none" />
      <div className="absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-surface/80 to-transparent z-10 pointer-events-none" />

      <div className="flex animate-marquee group-hover:[animation-play-state:paused] whitespace-nowrap py-3">
        {items.map((item, idx) => (
          <Link
            key={`${item.id}-${idx}`}
            to="/network"
            className="flex items-center gap-2 mx-8 text-sm font-medium text-muted-foreground hover:text-navy transition-colors"
          >
            <MessageSquare className="w-4 h-4 text-gold" />
            <span>
              <span className="font-semibold text-navy">
                {item.profiles?.full_name ?? "A YERH member"}
              </span>{" "}
              in {item.forums?.title ?? "the network"} · {timeAgoShort(item.created_at)}
            </span>
            <span className="text-border mx-4 px-4">•</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
