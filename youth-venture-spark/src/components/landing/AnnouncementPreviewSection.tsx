import { useState, useEffect } from "react";
import { useAnnouncements } from "@/hooks/useCms";
import { Megaphone, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

export function AnnouncementPreviewSection() {
  const { data: announcements = [], isLoading } = useAnnouncements();
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (announcements.length <= 1) return;
    const interval = setInterval(() => {
      setActiveIndex((current) => (current + 1) % announcements.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [announcements.length]);

  if (isLoading || announcements.length === 0) return null;

  return (
    <section className="relative overflow-hidden bg-navy py-16 text-white border-y border-border/10">
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-navy/80 mix-blend-multiply" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
      </div>
      
      <div className="relative mx-auto max-w-7xl px-4 lg:px-8 z-10">
        <div className="flex items-center justify-between gap-6 mb-12">
          <h2 className="font-display text-3xl font-bold tracking-tight text-white md:text-4xl">
            <span className="text-gold">Announcements</span>
          </h2>
          <Link to="/blog">
            <Button variant="outline" className="border-gold text-gold hover:bg-gold hover:text-navy rounded-full font-bold uppercase tracking-wider flex items-center gap-2">
              View All <ArrowRight className="size-4" />
            </Button>
          </Link>
        </div>

        {/* 3D Carousel Container */}
        <div className="relative h-[320px] md:h-[350px] w-full max-w-5xl mx-auto">
          {announcements.map((announcement, idx) => {
            // Calculate relative offset based on active index
            let offset = idx - activeIndex;
            // Handle wrap-around for smooth looping
            if (offset > Math.floor(announcements.length / 2)) {
              offset -= announcements.length;
            } else if (offset < -Math.floor(announcements.length / 2)) {
              offset += announcements.length;
            }

            // Determine styles based on offset
            const isActive = offset === 0;
            const isPrev = offset === -1 || (offset < 0 && announcements.length === 2);
            const isNext = offset === 1 || (offset > 0 && announcements.length === 2);
            
            // Default center is -50% -50%
            let transform = "translate(-50%, -50%) scale(0) opacity-0";
            let zIndex = 0;
            let opacity = 0;

            if (isActive) {
              transform = "translate(-50%, -50%) scale(1)";
              zIndex = 30;
              opacity = 1;
            } else if (isNext) {
              // Move right
              transform = "translate(15%, -50%) scale(0.85)";
              zIndex = 20;
              opacity = 0.5;
            } else if (isPrev) {
              // Move left
              transform = "translate(-115%, -50%) scale(0.85)";
              zIndex = 20;
              opacity = 0.5;
            }

            // Fallback for when there's only 1 item
            if (announcements.length === 1) {
              transform = "translate(-50%, -50%) scale(1)";
              zIndex = 30;
              opacity = 1;
            }

            return (
              <div
                key={announcement.id}
                className="absolute top-1/2 left-1/2 w-[85%] sm:w-[70%] max-w-2xl transition-all duration-700 ease-[cubic-bezier(0.25,1,0.5,1)] cursor-pointer"
                style={{
                  transform,
                  zIndex,
                  opacity,
                }}
                onClick={() => setActiveIndex(idx)}
              >
                <div 
                  className={`bg-white/10 backdrop-blur-md rounded-3xl border ${isActive ? 'border-gold shadow-[0_0_40px_rgba(212,175,55,0.2)] bg-white/15' : 'border-white/10'} p-6 md:p-8 flex flex-col h-[280px] md:h-[300px]`}
                >
                  <div className="flex items-center gap-4 mb-4 md:mb-6">
                    <div className="bg-gold/20 p-3 rounded-full text-gold shrink-0">
                      <Megaphone className="size-6" />
                    </div>
                    <div>
                      <h4 className="font-bold text-lg md:text-xl text-white line-clamp-2 leading-tight">{announcement.title}</h4>
                      <p className="text-xs md:text-sm text-white/60 mt-1">
                        {new Date(announcement.created_at).toLocaleDateString(undefined, {
                          month: "short",
                          day: "numeric",
                          year: "numeric"
                        })}
                      </p>
                    </div>
                  </div>
                  <p className="text-white/80 text-sm md:text-base leading-relaxed flex-1 overflow-hidden">
                    <span className="line-clamp-4 md:line-clamp-5">{announcement.body}</span>
                  </p>
                  
                  {isActive && (
                    <div className="mt-4 pt-4 border-t border-white/10 flex justify-end animate-in fade-in duration-500">
                      <Link to="/blog" className="text-gold text-sm font-bold hover:underline flex items-center gap-1">
                        Read full update <ArrowRight className="size-3" />
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {/* Dots Indicator */}
          {announcements.length > 1 && (
            <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-40">
              {announcements.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveIndex(idx)}
                  className={`h-2 rounded-full transition-all duration-500 ${activeIndex === idx ? 'bg-gold w-8' : 'bg-white/20 hover:bg-white/40 w-2'}`}
                  aria-label={`Go to slide ${idx + 1}`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
