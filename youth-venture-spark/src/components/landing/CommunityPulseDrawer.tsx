import { useState } from "react";
import { Link } from "react-router-dom";
import { Activity, ArrowRight, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AppImage } from "@/components/shared";
import { useRecentCommunityActivity } from "@/hooks/useNetworking";
import { timeAgoShort } from "@/lib/relative-time";

/**
 * Floating "community pulse" drawer showing the latest public forum posts.
 * The whole widget — button included — is hidden when there is no public
 * activity, so it never opens onto an empty panel.
 */
export function CommunityPulseDrawer() {
  const [isOpen, setIsOpen] = useState(false);
  const { data: activity = [], isLoading } = useRecentCommunityActivity(8);

  if (isLoading || activity.length === 0) return null;

  return (
    <>
      {/* Floating Action Button */}
      <button
        onClick={() => setIsOpen(true)}
        aria-label="Open community pulse"
        className={`fixed right-4 bottom-28 md:right-6 md:bottom-24 z-[9999] group flex flex-col items-center gap-2 transition-all duration-500 ${isOpen ? "translate-x-32 opacity-0" : "translate-x-0 opacity-100"}`}
      >
        <div className="relative">
          <div
            className="absolute inset-0 bg-rose-500 rounded-full animate-ping opacity-20"
            style={{ animationDuration: "2s" }}
          />
          <div className="w-14 h-14 bg-white rounded-full shadow-2xl flex items-center justify-center border-2 border-border group-hover:border-rose-500 transition-colors">
            <Activity className="w-6 h-6 text-rose-500" />
          </div>
        </div>
      </button>

      {/* Side Drawer Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-navy/20 backdrop-blur-sm z-[100]"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Side Drawer Panel */}
      <div
        className={`fixed top-0 right-0 h-full w-full max-w-sm bg-background shadow-2xl z-[101] transform transition-transform duration-500 ease-in-out flex flex-col ${isOpen ? "translate-x-0" : "translate-x-full"}`}
      >
        <div className="p-6 bg-navy text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-gold" />
            <h2 className="font-display font-bold text-lg">Community Pulse</h2>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            aria-label="Close community pulse"
            className="text-white/70 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
          <p className="text-sm text-muted-foreground">
            The latest posts from the open groups inside the YERH Network.
          </p>

          <div className="space-y-4">
            {activity.map((item) => (
              <div key={item.id} className="bg-surface p-4 rounded-xl border border-border/50">
                <div className="flex items-center gap-3 mb-2">
                  <AppImage
                    src={item.profiles?.profile_photo_url}
                    alt={item.profiles?.full_name ?? "YERH member"}
                    className="w-8 h-8 rounded-full object-cover shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-navy truncate">
                      {item.profiles?.full_name ?? "A YERH member"}
                    </p>
                    <p className="text-[10px] text-muted-foreground/70">
                      {item.forums?.title ?? "Network"} · {timeAgoShort(item.created_at)}
                    </p>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed line-clamp-3 whitespace-pre-wrap">
                  {item.content}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="p-6 border-t border-border bg-surface">
          <Link to="/network" onClick={() => setIsOpen(false)}>
            <Button className="w-full bg-navy text-white hover:bg-navy/90 rounded-full py-6 font-bold uppercase tracking-wider text-xs">
              Enter the Network <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>
      </div>
    </>
  );
}
