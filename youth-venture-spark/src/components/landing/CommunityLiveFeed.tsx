import { useNavigate } from "react-router-dom";
import { Bell, MessageSquare } from "lucide-react";
import { AppImage } from "@/components/shared";
import { useRecentCommunityActivity } from "@/hooks/useNetworking";
import { timeAgoShort } from "@/lib/relative-time";

/**
 * Live scroll of the most recent posts across the public forums. Renders
 * nothing at all when there is no public activity yet — the landing page must
 * never show an empty shell or invented content.
 */
export function CommunityLiveFeed() {
  const navigate = useNavigate();
  const { data: activity = [], isLoading } = useRecentCommunityActivity(8);

  if (isLoading || activity.length === 0) return null;

  // Duplicate the list so the vertical marquee loops seamlessly.
  const marqueeItems = [...activity, ...activity];

  return (
    <div className="bg-white rounded-none border border-border/60 shadow-sm overflow-hidden flex flex-col h-[550px]">
      <div className="bg-navy p-4 px-6 flex items-center justify-between text-white shrink-0">
        <h3 className="font-display font-bold text-lg flex items-center gap-2">Community</h3>
        <div className="relative">
          <Bell size={18} className="text-white/80" />
          <span className="absolute -top-1 -right-1 size-2 bg-gold rounded-full animate-ping" />
          <span className="absolute -top-1 -right-1 size-2 bg-gold rounded-full" />
        </div>
      </div>

      <div className="flex-1 overflow-hidden relative bg-surface/30 group">
        {/* Interaction Overlay (Blocks clicks) */}
        <div
          className="absolute inset-0 z-20 cursor-pointer flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/5 backdrop-blur-[1px]"
          onClick={() => navigate("/network")}
        >
          <div className="bg-navy text-white px-6 py-3 rounded-none font-bold shadow-lg transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
            Join the Conversation
          </div>
        </div>

        <div className="absolute inset-x-0 top-0 h-8 bg-gradient-to-b from-white to-transparent z-10 pointer-events-none" />
        <div className="absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-white to-transparent z-10 pointer-events-none" />

        <div className="flex flex-col gap-4 p-4 animate-marquee-vertical hover:[animation-play-state:paused]">
          {marqueeItems.map((item, idx) => (
            <div
              key={`${item.id}-${idx}`}
              className="bg-white p-4 rounded-xl border border-border/50 shadow-sm flex gap-4 items-start"
            >
              <AppImage
                src={item.profiles?.profile_photo_url}
                alt={item.profiles?.full_name ?? "YERH member"}
                className="size-10 rounded-full object-cover shrink-0"
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm text-navy-foreground/80 leading-snug">
                  <span className="font-bold text-navy">
                    {item.profiles?.full_name ?? "A YERH member"}
                  </span>{" "}
                  posted in{" "}
                  <span className="font-semibold text-gold">
                    {item.forums?.title ?? "the network"}
                  </span>
                </p>
                <p className="mt-1 text-xs text-muted-foreground line-clamp-2 leading-snug">
                  {item.content}
                </p>
                <div className="flex items-center gap-4 mt-2 text-xs font-medium text-muted-foreground">
                  <span>{timeAgoShort(item.created_at)}</span>
                  <span className="flex items-center gap-1">
                    <MessageSquare size={12} /> Reply
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
