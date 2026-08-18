import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { Quote, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useState, useCallback } from "react";
import { ScrollReveal } from "@/components/yerh/ScrollReveal";

const TESTIMONIALS = [
  {
    name: "Stephen Macharia",
    role: "Co-Founder, TechForge",
    quote:
      "The differentiator for YERH relative to other accelerators has always been the tight-knit community and relentless mentorship. The insights we gained directly shaped our product.",
    image: "https://images.unsplash.com/photo-1506277886164-e25aa3f4ef7f?w=150&h=150&fit=crop&q=80",
  },
  {
    name: "Andrew Macharia",
    role: "CEO, AgriTech Innovators",
    quote:
      "Being a part of YERH gave us the exact resources and network we needed to scale our operations across Kenya. The support system here is truly unmatched for early-stage founders.",
    image: "https://images.unsplash.com/photo-1522529599102-193c0d76b5b6?w=150&h=150&fit=crop&q=80",
  },
  {
    name: "Feiswal Dindi",
    role: "Founder, CodeHive",
    quote:
      "From idea to execution, the YERH team was there. The connections I made during the bootcamp directly led to our first major round of funding. I couldn't recommend it enough.",
    image: "https://images.unsplash.com/photo-1507038732509-8b4e9eaaa5b3?w=150&h=150&fit=crop&q=80",
  },
];

export function TestimonialSection() {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true }, [Autoplay({ delay: 5000 })]);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", onSelect);
    onSelect();
  }, [emblaApi, onSelect]);

  const scrollPrev = useCallback(() => emblaApi && emblaApi.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi && emblaApi.scrollNext(), [emblaApi]);

  return (
    <section className="py-12 bg-surface/30 border-t border-border/40 overflow-hidden">
      <div className="mx-auto max-w-[1440px] px-4 lg:px-8">
        <ScrollReveal>
          <div className="relative max-w-3xl mx-auto bg-white rounded-[2rem] border border-border/60 shadow-sm p-6 md:p-10">
            <div className="overflow-hidden cursor-grab active:cursor-grabbing" ref={emblaRef}>
              <div className="flex touch-pan-y">
                {TESTIMONIALS.map((t, idx) => (
                  <div
                    key={idx}
                    className="flex-[0_0_100%] min-w-0 flex flex-col items-center text-center px-4"
                  >
                    <Quote className="size-10 text-gold mb-8 opacity-50" />
                    <p className="text-xl md:text-3xl font-display font-medium text-navy leading-relaxed mb-10 max-w-3xl">
                      "{t.quote}"
                    </p>
                    <div className="flex flex-col items-center">
                      <img
                        src={t.image}
                        alt={t.name}
                        className="size-16 rounded-full object-cover shadow-sm mb-4"
                      />
                      <h4 className="font-bold text-navy text-lg leading-tight">{t.name}</h4>
                      <p className="text-sm text-muted-foreground font-medium">{t.role}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-center gap-2 mt-12">
              {TESTIMONIALS.map((_, i) => (
                <button
                  key={i}
                  className={`size-2.5 rounded-full transition-all ${i === selectedIndex ? "bg-gold w-8" : "bg-navy/10 hover:bg-navy/30"}`}
                  onClick={() => emblaApi?.scrollTo(i)}
                  aria-label={`Go to slide ${i + 1}`}
                />
              ))}
            </div>

            {/* Navigation Arrows */}
            <button
              onClick={scrollPrev}
              className="absolute left-2 md:-left-6 top-1/2 -translate-y-1/2 size-12 bg-white rounded-full flex items-center justify-center shadow-lg border border-border/50 text-navy hover:text-gold hover:scale-110 transition-all z-10"
              aria-label="Previous testimonial"
            >
              <ChevronLeft className="size-6" />
            </button>
            <button
              onClick={scrollNext}
              className="absolute right-2 md:-right-6 top-1/2 -translate-y-1/2 size-12 bg-white rounded-full flex items-center justify-center shadow-lg border border-border/50 text-navy hover:text-gold hover:scale-110 transition-all z-10"
              aria-label="Next testimonial"
            >
              <ChevronRight className="size-6" />
            </button>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
