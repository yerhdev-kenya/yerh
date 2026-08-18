import { useAnnouncements } from "@/hooks/useCms";
import { Megaphone, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

export function AnnouncementPreviewSection() {
  const { data: announcements = [], isLoading } = useAnnouncements();

  if (isLoading || announcements.length === 0) return null;

  // Repeat announcements to create an endless marquee effect
  const marqueeAnnouncements = [...announcements, ...announcements, ...announcements, ...announcements];

  return (
    <section className="relative overflow-hidden bg-navy py-12 text-white border-y border-border/10">
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-navy/80 mix-blend-multiply" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
      </div>
      
      <div className="relative mx-auto max-w-7xl px-4 lg:px-8 z-10">
        <div className="flex items-center justify-between gap-6 mb-8">
          <h2 className="font-display text-3xl font-bold tracking-tight text-white md:text-4xl">
            <span className="text-gold">Announcements</span>
          </h2>
          <Link to="/blog">
            <Button variant="outline" className="border-gold text-gold hover:bg-gold hover:text-navy rounded-full font-bold uppercase tracking-wider flex items-center gap-2">
              View All <ArrowRight className="size-4" />
            </Button>
          </Link>
        </div>
      </div>

      <div className="relative z-10 flex overflow-x-hidden group mt-4">
        <div className="flex animate-marquee group-hover:[animation-play-state:paused] whitespace-nowrap">
          {marqueeAnnouncements.map((announcement, idx) => (
            <Link 
              to="/blog"
              key={announcement.id + "-" + idx} 
              className="flex-shrink-0 flex items-center gap-4 px-8 py-4 mx-4 rounded-full border border-white/20 bg-white/10 backdrop-blur-md transition-all duration-300 hover:border-gold/50 hover:bg-white/20"
            >
              <div className="bg-gold/20 p-2 rounded-full text-gold shrink-0">
                <Megaphone className="size-4" />
              </div>
              <div className="flex items-center gap-4">
                <h4 className="font-bold text-base text-white truncate max-w-sm">{announcement.title}</h4>
                <div className="w-1.5 h-1.5 rounded-full bg-gold/50 shrink-0" />
                <p className="text-sm text-white/80 truncate max-w-md">
                  {announcement.body}
                </p>
                <div className="w-1.5 h-1.5 rounded-full bg-gold/50 shrink-0" />
                <p className="text-xs text-white/50 shrink-0">
                  {new Date(announcement.created_at).toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric"
                  })}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
