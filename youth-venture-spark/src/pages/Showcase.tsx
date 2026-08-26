import { Link } from "react-router-dom";
import { Navbar as PublicNav, Footer as PublicFooter } from "@/components/layout";
import { AppImage, EmptyHint, Pill } from "@/components/shared";
import { Skeleton } from "@/components/ui/skeleton";
import { DynamicActionButton, PremiumCard } from "@/components/shared";
import { ScrollReveal } from "@/components/yerh/ScrollReveal";
import { useSuccessStories } from "@/hooks/useResources";
import { Sparkles, ArrowRight } from "lucide-react";

/** RES-003: public showcase for demo-day-selected ventures and other featured stories. */
export default function Showcase() {
  const { data: stories = [], isLoading } = useSuccessStories(true);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <PublicNav />

      <section className="relative overflow-hidden bg-gradient-to-b from-navy to-[#10203a] pb-20 pt-32 text-white">
        <div className="absolute left-0 top-1/4 size-[700px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/10 blur-[120px]" />
        <div className="relative mx-auto max-w-4xl px-4 text-center lg:px-8">
          <ScrollReveal>
            <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-gold/15 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-gold">
              <Sparkles className="size-3.5" /> Showcase
            </div>
            <h1 className="font-display text-4xl font-bold leading-tight tracking-tight md:text-5xl">
              Ventures building Kenya's next economy.
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-white/80">
              Founders who came through the YERH incubation pathway — validated, mentored, and
              selected to present at demo day.
            </p>
          </ScrollReveal>
        </div>
      </section>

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
              No ventures are showcased yet — check back after the next demo day.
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
                          to={`/dashboard/marketplace/venture/${s.venture_id}`}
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
                Apply as a founder
              </DynamicActionButton>
            </Link>
          </ScrollReveal>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
