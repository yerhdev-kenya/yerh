import { useState, useEffect } from "react";
import { useAnnouncements } from "@/hooks/useCms";
import { Megaphone, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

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
    <section className="relative overflow-hidden bg-navy py-4 text-white border-y border-border/10">
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-navy/80 mix-blend-multiply" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 lg:px-8 z-10">
        <div className="mb-4">
          <h2 className="font-display text-xl font-bold tracking-tight text-white md:text-2xl text-left">
            Latest <span className="text-gold">Announcements</span>
          </h2>
        </div>

        {/* 3D Carousel Container */}
        <div className="relative h-[90px] md:h-[110px] w-full max-w-5xl mx-auto">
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
              transform = "translate(-50%, -50%) scale(1.1)";
              zIndex = 30;
              opacity = 1;
            } else if (isNext) {
              // Move right
              transform = "translate(15%, -50%) scale(0.75)";
              zIndex = 20;
              opacity = 0.4;
            } else if (isPrev) {
              // Move left
              transform = "translate(-115%, -50%) scale(0.75)";
              zIndex = 20;
              opacity = 0.4;
            }

            // Fallback for when there's only 1 item
            if (announcements.length === 1) {
              transform = "translate(-50%, -50%) scale(1.1)";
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
                <div className={`flex flex-col items-center text-center`}>
                  <div className="flex items-center justify-center gap-2 mb-1 w-full">
                    <Megaphone className="size-4 text-gold shrink-0" />
                    <h4 className="font-bold text-base md:text-lg text-white line-clamp-1 leading-tight">
                      {announcement.title}
                    </h4>
                  </div>
                  <p className="text-white/80 text-xs md:text-sm leading-relaxed overflow-hidden max-w-xl mx-auto">
                    <span className="line-clamp-2">{announcement.body}</span>
                  </p>

                  {isActive && (
                    <div className="mt-1 animate-in fade-in duration-500">
                      <Link
                        to="/blog"
                        className="text-gold/80 hover:text-gold text-[10px] font-bold hover:underline flex items-center justify-center gap-1 transition-colors"
                      >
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
            <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 flex gap-2 z-40">
              {announcements.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveIndex(idx)}
                  className={`h-1.5 rounded-full transition-all duration-500 ${activeIndex === idx ? "bg-gold w-6" : "bg-white/20 hover:bg-white/40 w-1.5"}`}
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
