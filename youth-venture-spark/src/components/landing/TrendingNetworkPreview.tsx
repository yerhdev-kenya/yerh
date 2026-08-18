import { Link } from "react-router-dom";
import { ArrowRight, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AppImage } from "@/components/shared";
import { useRecentCommunityActivity } from "@/hooks/useNetworking";
import { timeAgoShort } from "@/lib/relative-time";

/**
 * A teaser of the newest public forum posts. Renders nothing when the public
 * forums are still quiet, rather than showing an empty section.
 */
export function TrendingNetworkPreview() {
  const { data: activity = [], isLoading } = useRecentCommunityActivity(3);

  if (isLoading || activity.length === 0) return null;

  return (
    <section className="relative py-24 bg-surface/30 border-t border-border overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="font-display text-3xl font-bold tracking-tight text-navy md:text-4xl">
            Trending in the Network
          </h2>
          <p className="mt-4 text-muted-foreground leading-relaxed">
            Real conversations happening right now in the open YERH groups.
          </p>
        </div>

        <div className="relative">
          <div className="grid gap-6 md:grid-cols-3 relative z-0 pb-32">
            {activity.map((post, i) => (
              <div
                key={post.id}
                className={`bg-white rounded-2xl shadow-sm border border-border/50 p-6 flex flex-col transition-transform duration-500 hover:-translate-y-2 ${i === 1 ? "md:-translate-y-8" : ""}`}
              >
                <div className="flex items-center gap-3 mb-4">
                  <AppImage
                    src={post.profiles?.profile_photo_url}
                    alt={post.profiles?.full_name ?? "YERH member"}
                    className="w-10 h-10 rounded-full object-cover"
                  />
                  <div>
                    <h4 className="text-sm font-bold text-navy">
                      {post.profiles?.full_name ?? "A YERH member"}
                    </h4>
                    <p className="text-xs text-muted-foreground">
                      {post.forums?.title ?? "Network"} • {timeAgoShort(post.created_at)}
                    </p>
                  </div>
                </div>
                <p className="text-sm text-navy/90 leading-relaxed mb-6 flex-1 line-clamp-6 whitespace-pre-wrap">
                  {post.content}
                </p>
                <div className="flex items-center gap-6 pt-4 border-t border-border/40 text-muted-foreground">
                  <div className="flex items-center gap-1.5 text-xs font-medium">
                    <MessageSquare className="w-4 h-4" /> Join the thread
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Frosted Glass Overlay with CTA */}
          <div className="absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-background via-background/90 to-transparent z-10 flex items-end justify-center pb-8">
            <Link to="/network">
              <Button
                size="lg"
                className="bg-navy text-white hover:bg-navy/90 rounded-full px-8 shadow-xl shadow-navy/20 font-bold tracking-wider group transition-all hover:scale-105 hover:-translate-y-1"
              >
                Join the Community to View More
                <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
