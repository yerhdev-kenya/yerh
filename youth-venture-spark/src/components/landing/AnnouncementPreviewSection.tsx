import { useState, useEffect } from "react";
import { useAnnouncements } from "@/hooks/useCms";
import { Megaphone, ArrowRight, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/client";

interface UnifiedAnnouncement {
  id: string;
  title: string;
  body: string;
  link: string;
  isOpportunity?: boolean;
}

export function AnnouncementPreviewSection() {
  const { data: rawAnnouncements = [], isLoading: isAnnouncementsLoading } = useAnnouncements();

  // Also query recent published opportunities so that if an opportunity is published,
  // it is immediately visible in the announcement banner even if manual announcement wasn't made
  const { data: opportunities = [], isLoading: isOpportunitiesLoading } = useQuery({
    queryKey: ["preview_published_opportunities"],
    queryFn: async () => {
      const { data, error } = await (supabase
        .from("public_opportunities" as any)
        .select("id, slug, title, summary, is_featured, published_at")
        .order("is_featured", { ascending: false })
        .order("published_at", { ascending: false })
        .limit(3) as any);
      if (error) return [];
      return (data || []) as Array<{
        id: string;
        slug: string;
        title: string;
        summary: string | null;
      }>;
    },
  });

  const [activeIndex, setActiveIndex] = useState(0);

  // Build unified announcement items
  const items: UnifiedAnnouncement[] = [];

  // Add explicit announcements
  rawAnnouncements.forEach((a) => {
    // Check if announcement title matches any known opportunity
    const matchingOpp = opportunities.find(
      (o) => o.title.toLowerCase().trim() === a.title.toLowerCase().trim(),
    );
    items.push({
      id: a.id,
      title: a.title,
      body: a.body,
      // Redirect to the specific opportunity in the opportunities tab if matched, otherwise opportunities tab
      link: matchingOpp ? `/opportunities/${matchingOpp.slug}` : "/opportunities",
      isOpportunity: !!matchingOpp,
    });
  });

  // Also include recent published opportunities that aren't already represented
  opportunities.forEach((opp) => {
    const alreadyIncluded = items.some(
      (it) => it.title.toLowerCase().trim() === opp.title.toLowerCase().trim(),
    );
    if (!alreadyIncluded) {
      items.push({
        id: opp.id,
        title: opp.title,
        body:
          opp.summary || "New opportunity now available on YERH. Click to learn more and apply.",
        link: `/opportunities/${opp.slug}`,
        isOpportunity: true,
      });
    }
  });

  // Auto-cycle through items if more than 1
  useEffect(() => {
    if (items.length <= 1) return;
    const interval = setInterval(() => {
      setActiveIndex((current) => (current + 1) % items.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [items.length]);

  if (isAnnouncementsLoading && isOpportunitiesLoading) return null;
  if (items.length === 0) return null;

  const currentItem = items[activeIndex % items.length] || items[0];

  return (
    <section className="relative overflow-hidden bg-navy py-5 text-white border-y border-border/15 shadow-inner">
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-navy/90 mix-blend-multiply" />
        <div className="absolute inset-0 bg-linear-to-r from-navy via-navy/95 to-navy" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 lg:px-8 z-10">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Label Header */}
          <div className="flex items-center gap-2.5 shrink-0">
            <span className="flex size-9 items-center justify-center rounded-full bg-gold/20 text-gold shadow-sm">
              <Megaphone className="size-4 animate-bounce" />
            </span>
            <div className="text-left">
              <span className="text-[11px] font-bold uppercase tracking-wider text-gold/90 block leading-none">
                Announcement
              </span>
              <h3 className="font-display font-bold text-white text-base md:text-lg leading-tight">
                Latest Updates
              </h3>
            </div>
          </div>

          {/* Announcement Card / Slider */}
          <div className="flex-1 w-full max-w-3xl mx-auto px-2">
            <div className="bg-white/5 border border-white/10 rounded-xl p-3.5 md:p-4 backdrop-blur-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all duration-300">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <Link
                    to={currentItem.link}
                    className="font-display font-bold text-sm md:text-base text-white hover:text-gold transition-colors truncate block"
                  >
                    {currentItem.title}
                  </Link>
                  {currentItem.isOpportunity && (
                    <span className="bg-gold text-navy text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded-sm shrink-0">
                      Opportunity
                    </span>
                  )}
                </div>
                <p className="text-white/80 text-xs md:text-sm line-clamp-2 leading-relaxed">
                  {currentItem.body}
                </p>
              </div>

              {/* Read More Button — Redirects directly to the Opportunities tab */}
              <div className="shrink-0 flex items-center justify-end pt-1 sm:pt-0">
                <Link
                  to={currentItem.link}
                  className="inline-flex items-center gap-1.5 bg-gold hover:bg-gold/90 text-navy font-bold text-xs px-4 py-2 rounded-lg shadow-sm transition-all hover:gap-2"
                >
                  Read More
                  <ArrowRight className="size-3.5" />
                </Link>
              </div>
            </div>

            {/* Pagination Controls when there are multiple items */}
            {items.length > 1 && (
              <div className="flex items-center justify-center gap-3 mt-2">
                <button
                  type="button"
                  onClick={() => setActiveIndex((prev) => (prev - 1 + items.length) % items.length)}
                  className="p-1 text-white/50 hover:text-white transition-colors"
                  aria-label="Previous announcement"
                >
                  <ChevronLeft className="size-3.5" />
                </button>

                <div className="flex gap-1.5">
                  {items.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveIndex(idx)}
                      className={`h-1.5 rounded-full transition-all duration-300 ${
                        activeIndex % items.length === idx
                          ? "bg-gold w-5"
                          : "bg-white/20 hover:bg-white/40 w-1.5"
                      }`}
                      aria-label={`Go to slide ${idx + 1}`}
                    />
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setActiveIndex((prev) => (prev + 1) % items.length)}
                  className="p-1 text-white/50 hover:text-white transition-colors"
                  aria-label="Next announcement"
                >
                  <ChevronRight className="size-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
