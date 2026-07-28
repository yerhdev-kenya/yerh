import { Link } from "react-router-dom";
import { ScrollReveal } from "@/components/yerh/ScrollReveal";
import { PremiumCard } from "@/components/shared/PremiumCard";
import { DynamicActionButton } from "@/components/shared/DynamicActionButton";
import { Pill } from "@/components/shared/Pill";
import { VENTURE_PROFILES } from "@/app/mock-data";
import { TrendingUp, ArrowRight } from "lucide-react";

export function VentureSpotlightSection() {
  return (
    <section className="border-y border-border bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-24 lg:px-8">
        <ScrollReveal>
          <div className="text-center max-w-2xl mx-auto">
            <Pill>
              <TrendingUp className="mr-1 size-3" />
              Venture Spotlight
            </Pill>
            <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-navy md:text-4xl">
              Ecosystem scale-ups shaping the future.
            </h2>
            <p className="mt-4 text-muted-foreground leading-relaxed">
              Explore some of the most promising ventures that started their journey within the YERH incubator
              and are now scaling across the region.
            </p>
          </div>
        </ScrollReveal>

        <div className="mt-14 grid gap-8 lg:grid-cols-2">
          {VENTURE_PROFILES.map((venture, idx) => (
            <ScrollReveal key={venture.id} delay={idx * 200}>
              <PremiumCard className="p-6 md:p-8 flex flex-col sm:flex-row gap-6 items-start h-full">
                <div className="grid size-16 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-navy to-navy/70 text-2xl font-bold text-white shadow-md">
                  {venture.logoInitial}
                </div>
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-gold">{venture.sector}</span>
                    <span className="text-muted-foreground text-xs">• {venture.stage}</span>
                  </div>
                  <h3 className="font-display text-xl font-bold text-navy">{venture.name}</h3>
                  <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{venture.tagline}</p>

                  <div className="mt-6 flex flex-wrap gap-4">
                    {venture.metrics.map((m) => (
                      <div key={m.label} className="bg-background rounded-lg px-3 py-2 border border-border">
                        <div className="text-[10px] uppercase text-muted-foreground font-medium">{m.label}</div>
                        <div className="font-bold text-navy text-sm mt-0.5">{m.value}</div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-6">
                    <Link to="/marketplace">
                      <DynamicActionButton variant="outline" size="sm">
                        View Profile
                        <ArrowRight className="ml-1.5 size-3.5" />
                      </DynamicActionButton>
                    </Link>
                  </div>
                </div>
              </PremiumCard>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
