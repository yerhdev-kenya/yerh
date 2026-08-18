import { useAnnouncements } from "@/hooks/useCms";
import { Megaphone, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

export function AnnouncementPreviewSection() {
  const { data: announcements = [], isLoading } = useAnnouncements();

  if (isLoading || announcements.length === 0) return null;

  // Show up to 3 announcements
  const displayAnnouncements = announcements.slice(0, 3);

  return (
    <section className="relative overflow-hidden bg-navy py-16 text-white border-y border-border/10">
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-navy/80 mix-blend-multiply" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
      </div>
      
      <div className="relative mx-auto max-w-7xl px-4 lg:px-8 z-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl font-bold tracking-tight text-white md:text-4xl">
              Latest <span className="text-gold">Announcements</span>
            </h2>
            <p className="mt-4 text-white/80 leading-relaxed">
              Stay up to date with the latest news, events, and updates from the YERH network.
            </p>
          </div>
          <Link to="/blog">
            <Button variant="outline" className="border-gold text-gold hover:bg-gold hover:text-navy rounded-full font-bold uppercase tracking-wider hidden md:flex items-center gap-2">
              View All <ArrowRight className="size-4" />
            </Button>
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {displayAnnouncements.map((announcement) => (
            <div 
              key={announcement.id} 
              className="bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 p-6 flex flex-col transition-transform duration-300 hover:-translate-y-2 group"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="bg-gold/20 p-2.5 rounded-full text-gold group-hover:scale-110 transition-transform">
                  <Megaphone className="size-5" />
                </div>
                <div>
                  <h4 className="font-bold text-lg text-white line-clamp-1">{announcement.title}</h4>
                  <p className="text-xs text-white/60">
                    {new Date(announcement.created_at).toLocaleDateString(undefined, {
                      month: "short",
                      day: "numeric",
                      year: "numeric"
                    })}
                  </p>
                </div>
              </div>
              <p className="text-white/80 text-sm leading-relaxed flex-1 line-clamp-4">
                {announcement.body}
              </p>
            </div>
          ))}
        </div>
        
        <div className="mt-8 md:hidden">
          <Link to="/blog" className="block">
            <Button variant="outline" className="w-full border-gold text-gold hover:bg-gold hover:text-navy rounded-full font-bold uppercase tracking-wider flex items-center justify-center gap-2">
              View All <ArrowRight className="size-4" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
