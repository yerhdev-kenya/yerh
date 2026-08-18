import { ScrollReveal } from "@/components/yerh/ScrollReveal";
import { PremiumCard } from "@/components/shared/PremiumCard";

export function BackgroundSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-24 lg:px-8">
      <div className="grid gap-12 lg:grid-cols-2">
        <ScrollReveal>
          <h2 className="font-display text-3xl font-bold text-navy mb-6">Our Background</h2>
          <p className="text-muted-foreground leading-relaxed mb-4">
            Youth Entrepreneurship Resource Hub (YERH) was born out of a critical need: bridging the
            gap between brilliant ideas and market-ready enterprises. Across Africa, millions of
            young people possess the drive to build, but lack access to structured incubation and
            funding.
          </p>
          <p className="text-muted-foreground leading-relaxed">
            We partnered with leading institutions like KCA University to build a platform that
            doesn't just teach theory, but actively facilitates venture creation, team building, and
            market entry.
          </p>
        </ScrollReveal>

        <ScrollReveal delay={150}>
          <h2 className="font-display text-3xl font-bold text-navy mb-6">Our Mission</h2>
          <PremiumCard className="p-8 bg-surface border-l-4 border-l-gold border-y-0 border-r-0 rounded-l-none">
            <p className="text-xl font-display font-medium text-navy leading-relaxed italic whitespace-pre-wrap">
              "To democratize access to world-class entrepreneurial education, capital, and
              networking across the African continent, bridging the gap between raw talent and
              scaled enterprise."
            </p>
          </PremiumCard>
        </ScrollReveal>
      </div>
    </section>
  );
}
