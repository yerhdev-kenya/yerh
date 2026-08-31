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
    <div className="flex h-[550px] max-w-full flex-col overflow-hidden rounded-none border border-border/60 bg-white shadow-sm">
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

        <div className="flex max-w-full flex-col gap-4 p-4 animate-marquee-vertical hover:[animation-play-state:paused]">
          {marqueeItems.map((item, idx) => (
            <div
              key={`${item.id}-${idx}`}
              className="flex w-full max-w-full items-start gap-4 overflow-hidden rounded-xl border border-border/50 bg-white p-4 shadow-sm"
            >
              <AppImage
                src={item.profiles?.profile_photo_url}
                alt={item.profiles?.full_name ?? "YERH member"}
                className="size-10 shrink-0 rounded-full object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="break-words text-sm leading-snug text-navy-foreground/80">
                  <span className="font-bold text-navy">
                    {item.profiles?.full_name ?? "A YERH member"}
                  </span>{" "}
                  posted in{" "}
                  <span className="font-semibold text-gold">
                    {item.forums?.title ?? "the network"}
                  </span>
                </p>
                <p className="mt-1 min-w-0 break-words text-xs leading-snug text-muted-foreground line-clamp-2">
                  {item.content}
                </p>
                <div className="mt-2 flex items-center gap-4 text-xs font-medium text-muted-foreground">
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
