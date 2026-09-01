import { Link } from "react-router-dom";
import { usePageHeroImages } from "@/hooks/useSiteContent";
import { HeroMedia } from "@/components/shared/HeroMedia";
import { Navbar as PublicNav, Footer as PublicFooter } from "@/components/layout";
import { AppImage, EmptyHint, Pill } from "@/components/shared";
import { Skeleton } from "@/components/ui/skeleton";
import { DynamicActionButton, PremiumCard } from "@/components/shared";
import { ScrollReveal } from "@/components/yerh/ScrollReveal";
import { useSuccessStories } from "@/hooks/useResources";
import { Sparkles, ArrowRight } from "lucide-react";

/** RES-003: public showcase for demo-day-selected ventures and other featured stories. */
export default function Showcase() {
  const heroes = usePageHeroImages();
  const { data: stories = [], isLoading } = useSuccessStories(true);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <PublicNav />

      {/* Hero Section */}
      <div className="relative bg-navy py-16 lg:py-24 overflow-hidden mt-16">
        {/* Background Image */}
        <div className="absolute inset-0 z-0">
          <HeroMedia
            src={heroes.showcase}
            alt="Showcase Ventures"
            className="w-full h-full object-cover mix-blend-overlay opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy/80 to-transparent" />
        </div>

        <div className="relative z-10 container mx-auto px-4 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-12">
          <div className="flex-1">
            <ScrollReveal>
              <h1 className="font-display text-4xl lg:text-6xl font-bold text-white leading-tight">
                Ventures building <br />
                <span className="text-gold">Kenya's next economy.</span>
              </h1>
            </ScrollReveal>
          </div>
          <div className="flex-1">
            <ScrollReveal delay={0.1}>
              <p className="text-white/80 text-lg lg:text-xl border-l-4 border-gold pl-6 py-2 leading-relaxed">
                Founders who came through the YERH incubation pathway â€” validated, mentored, and
                selected to present at demo day.
              </p>
            </ScrollReveal>
          </div>
        </div>
      </div>

      <section className="flex-1 bg-surface py-20">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          {isLoading && (
            <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-80 rounded-2xl" />
              ))}
            </div>
          )}

          {!isLoading && stories.length === 0 && (
            <EmptyHint>
              No ventures are showcased yet Ã¢â‚¬â€ check back after the next demo day.
            </EmptyHint>
          )}

          {!isLoading && stories.length > 0 && (
            <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-3">
              {stories.map((s, idx) => (
                <ScrollReveal key={s.id} delay={idx * 80}>
                  <PremiumCard className="flex h-full flex-col overflow-hidden border border-border bg-white transition-all duration-300 hover:border-gold/30 hover:shadow-xl">
                    <div className="aspect-[16/10] w-full overflow-hidden bg-navy/5">
                      <AppImage
                        src={s.image_url}
                        alt={s.title}
                        className="size-full object-cover"
                      />
                    </div>
                    <div className="flex flex-1 flex-col p-6">
                      <h3 className="font-display text-xl font-bold text-navy">{s.title}</h3>
                      <p className="mt-3 flex-1 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                        {s.body}
                      </p>
                      {s.tags.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {s.tags.map((t) => (
                            <Pill key={t} tone="navy">
                              {t}
                            </Pill>
                          ))}
                        </div>
                      )}
                      {s.venture_id && (
                        <Link
                          to={`/marketplace/venture/${s.venture_id}`}
                          className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-navy hover:text-gold"
                        >
                          View venture profile <ArrowRight className="size-4" />
                        </Link>
                      )}
                    </div>
                  </PremiumCard>
                </ScrollReveal>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="bg-background py-20">
        <div className="mx-auto max-w-4xl px-4 text-center lg:px-8">
          <ScrollReveal>
            <h2 className="font-display text-3xl font-bold text-navy md:text-4xl">
              Your venture could be next.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
              Apply for virtual incubation and work through eight staged milestones with a mentor at
              your side.
            </p>
            <Link to="/apply/founder" className="mt-8 inline-block">
              <DynamicActionButton className="px-8 py-6 text-base font-semibold">
                Register as a founder
              </DynamicActionButton>
            </Link>
          </ScrollReveal>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
