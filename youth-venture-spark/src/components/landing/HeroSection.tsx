import React, { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import useEmblaCarousel from "embla-carousel-react";
import { DynamicActionButton } from "@/components/shared/DynamicActionButton";

// Animated counter hook
function useCountUp(end: number, duration: number = 2000) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTimestamp: number | null = null;
    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      setCount(Math.floor(progress * end));
      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    };
    window.requestAnimationFrame(step);
  }, [end, duration]);

  return count;
}

const EVENTS = [
  {
    id: 1,
    title: "Founder Meetup Nairobi",
    date: "Oct 12, 2026",
    category: "Networking",
    image: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1000&q=80",
  },
  {
    id: 2,
    title: "Tech Pitch Day 2026",
    date: "Nov 05, 2026",
    category: "Pitch",
    image: "https://images.unsplash.com/photo-1573164713988-8665fc963095?w=1000&q=80",
  },
  {
    id: 3,
    title: "Investor Mixer",
    date: "Dec 01, 2026",
    category: "Funding",
    image: "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?w=1000&q=80",
  },
];

export function HeroSection() {
  const youthCount = useCountUp(12000, 2500);
  const coursesCount = useCountUp(240, 2000);
  const mentorsCount = useCountUp(38, 1500);

  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, align: "center", axis: "y" });
  const [selectedIndex, setSelectedIndex] = useState(0);

  const scrollTo = useCallback((index: number) => emblaApi && emblaApi.scrollTo(index), [emblaApi]);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi, setSelectedIndex]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", onSelect);
  }, [emblaApi, onSelect]);

  // Autoplay functionality
  useEffect(() => {
    if (!emblaApi) return;
    const interval = setInterval(() => {
      emblaApi.scrollNext();
    }, 4000);
    return () => clearInterval(interval);
  }, [emblaApi]);

  return (
    <section className="relative w-full min-h-[650px] lg:h-[90vh] bg-slate-200 overflow-hidden flex items-center">
      {/* Background Massive C-Shape Container filling the entire right half on desktop, and top right arc on mobile */}
      <div className="absolute right-0 top-0 lg:bottom-0 w-[60vw] lg:w-[50vw] h-[40vh] lg:h-full rounded-tl-none rounded-bl-[100%] lg:rounded-tl-full lg:rounded-bl-full overflow-hidden shadow-[-20px_0_50px_rgba(0,0,0,0.1)] z-0 border-l-[6px] lg:border-l-[12px] border-b-[6px] lg:border-b-0 border-white">
        <div className="w-full h-full overflow-hidden" ref={emblaRef}>
          <div className="flex flex-col h-full">
            {EVENTS.map((ev) => {
              // Parse date creatively for the new layout
              const parts = ev.date.split(" "); // ["Oct", "12,", "2026"]
              const month = parts[0];
              const day = parts[1].replace(",", "");
              const year = parts[2];

              return (
                <div
                  key={ev.id}
                  className="flex-[0_0_100%] min-h-0 w-full relative group h-full cursor-pointer"
                >
                  <img
                    src={ev.image}
                    alt={ev.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-[1.5s] ease-out"
                  />

                  {/* Gradients for readability */}
                  <div className="absolute inset-0 bg-gradient-to-t from-navy/95 via-navy/40 to-transparent lg:bg-gradient-to-t" />
                  <div className="absolute inset-0 bg-gradient-to-r from-navy/60 to-transparent" />
                  {/* Top gradient for mobile since text is at the top */}
                  <div className="absolute inset-0 bg-gradient-to-b from-navy/90 via-navy/20 to-transparent lg:hidden" />

                  {/* Creative Text Layout */}
                  <div className="absolute top-4 lg:top-auto lg:bottom-20 right-4 lg:right-auto lg:left-[15%] flex flex-col lg:flex-row items-end gap-1 lg:gap-6 text-right lg:text-left z-10 lg:pr-12">
                    <div className="flex flex-row lg:flex-col items-baseline lg:items-center gap-2 lg:gap-0 text-gold">
                      <span className="font-display font-extrabold text-5xl lg:text-7xl leading-none drop-shadow-md">
                        {day}
                      </span>
                      <span className="text-xs lg:text-base font-bold tracking-[0.2em] uppercase lg:mt-1 drop-shadow-md">
                        {month}
                      </span>
                    </div>

                    <div className="hidden lg:block h-20 w-[2px] bg-gold/30 rounded-full" />

                    <div className="flex flex-col pb-0.5 lg:pb-1">
                      <span className="text-white/90 font-bold text-[9px] lg:text-xs tracking-widest uppercase mb-1 lg:mb-2 line-clamp-1 drop-shadow-md">
                        {ev.category} • {year}
                      </span>
                      <h4 className="font-display font-bold text-base lg:text-4xl text-white group-hover:text-gold transition-colors leading-tight max-w-[200px] lg:max-w-lg line-clamp-2 drop-shadow-md">
                        {ev.title}
                      </h4>
                    </div>
                  </div>

                  {/* Vertical text on mobile only, tucked in the arc */}
                  <div className="lg:hidden absolute right-[-2rem] bottom-10 -translate-y-1/2 rotate-90 origin-center text-white/60 font-display font-bold text-[10px] tracking-[0.3em] uppercase whitespace-nowrap select-none z-20 mix-blend-overlay">
                    Upcoming Events
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mx-auto w-full max-w-[1440px] px-4 lg:px-8 relative z-10 grid lg:grid-cols-2 gap-8 items-center lg:h-full">
        {/* Left Side Content */}
        {/* The arc is rounded-bl-[100%], so it curves away from the left edge and
            the column sits far higher than the arc's 40vh bottom. Two steps,
            because the limit is "business." (207px wide) versus the arc's left
            edge at 40vw: under 640px that word still reaches past the edge and
            needs 20vh; at 640px+ the edge has cleared it, so 14vh is safe.
            Measured across 16 viewports (320x568 to 820x1180, plus landscape):
            worst-case clearance 19px on 320x568, 75px+ everywhere above sm. */}
        <div className="pt-[20vh] pb-12 sm:pt-[14vh] lg:pt-0 lg:pb-0 relative z-20">
          {/* One word per line on mobile; a single flowing line from lg up.
              min-content sizing is not enough here - "Idea to" is narrower than
              "business.", so it would still share a line. */}
          <h1 className="font-display text-5xl font-extrabold leading-[1.05] tracking-tight text-navy sm:text-6xl md:text-7xl lg:text-[5.5rem] drop-shadow-sm">
            <span className="block lg:inline">Idea</span>{" "}
            <span className="block lg:inline">to</span>{" "}
            <span className="block lg:inline">business.</span>
          </h1>

          <p className="mt-8 max-w-[22rem] lg:max-w-xl text-xl text-muted-foreground leading-relaxed font-medium">
            A digital hub connecting young innovators with critical resources, mentorship, and
            opportunities to scale in Africa's rapidly growing markets.
          </p>

          <div className="mt-10 mb-16">
            <Link to="/register">
              <DynamicActionButton
                size="lg"
                className="h-14 px-10 text-lg font-bold rounded-full shadow-lg hover:shadow-xl transition-all hover:-translate-y-1 bg-navy text-white hover:bg-navy/90 border-2 border-transparent"
              >
                Join The Network
              </DynamicActionButton>
            </Link>
          </div>

          {/* Animated Stats */}
          <div className="grid grid-cols-3 gap-3 sm:gap-6 max-w-lg">
            <div>
              <div className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-navy">
                {youthCount.toLocaleString()}+
              </div>
              <div className="mt-1 text-xs font-bold text-muted-foreground uppercase tracking-wider">
                Youth Supported
              </div>
            </div>
            <div>
              <div className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-navy">
                {coursesCount}+
              </div>
              <div className="mt-1 text-xs font-bold text-muted-foreground uppercase tracking-wider">
                Courses
              </div>
            </div>
            <div>
              <div className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-navy">
                {mentorsCount}
              </div>
              <div className="mt-1 text-xs font-bold text-muted-foreground uppercase tracking-wider">
                Mentors
              </div>
            </div>
          </div>
        </div>

        {/* Right Side Overlay Layout for Pagination and Vertical Text */}
        <div className="h-full hidden lg:flex relative pointer-events-none">
          {/* Pagination dots (the 3 circles) outside on the left of the image edge */}
          <div className="absolute left-[-2rem] xl:left-[-1rem] top-1/2 -translate-y-1/2 flex flex-col gap-6 z-20 pointer-events-auto">
            {EVENTS.map((_, idx) => (
              <button
                key={idx}
                onClick={() => scrollTo(idx)}
                className={`size-4 rounded-full border-[3px] transition-all shadow-sm ${
                  idx === selectedIndex
                    ? "bg-navy border-navy scale-125"
                    : "bg-white border-navy/40 hover:border-navy hover:bg-navy/10"
                }`}
                aria-label={`Go to slide ${idx + 1}`}
              />
            ))}
          </div>

          {/* Vertical text on the absolute right edge of the screen */}
          <div className="absolute -right-4 top-1/2 -translate-y-1/2 rotate-90 origin-center text-white/50 font-display font-bold text-xl tracking-[0.4em] uppercase whitespace-nowrap select-none z-20 mix-blend-overlay">
            Upcoming Events
          </div>
        </div>
      </div>
    </section>
  );
}
