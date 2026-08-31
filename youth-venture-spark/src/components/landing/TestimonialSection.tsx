import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { Quote, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useState, useCallback } from "react";
import { ScrollReveal } from "@/components/yerh/ScrollReveal";
import { useTestimonials } from "@/hooks/useSiteContent";
import { TestimonialCard } from "@/components/landing/TestimonialCard";

export function TestimonialSection() {
  const { data: testimonials = [], isLoading } = useTestimonials();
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

  useEffect(() => {
    emblaApi?.reInit();
  }, [emblaApi, testimonials.length]);

  const scrollPrev = useCallback(() => emblaApi && emblaApi.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi && emblaApi.scrollNext(), [emblaApi]);

  // Nothing to show yet, or a manager unpublished them all — drop the section
  // rather than render an empty card.
  if (isLoading || testimonials.length === 0) return null;

  return (
    <section className="py-12 bg-surface/30 border-t border-border/40 overflow-hidden">
      <div className="mx-auto max-w-[1440px] px-4 lg:px-8">
        <ScrollReveal>
          <div className="relative max-w-3xl mx-auto bg-white rounded-[2rem] border border-border/60 shadow-sm p-6 md:p-10">
            <div className="overflow-hidden cursor-grab active:cursor-grabbing" ref={emblaRef}>
              <div className="flex touch-pan-y">
                {testimonials.map((t) => (
                  <div key={t.id} className="flex-[0_0_100%] min-w-0">
                    <TestimonialCard testimonial={t} />
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-center gap-2 mt-12">
              {testimonials.map((_, i) => (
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
