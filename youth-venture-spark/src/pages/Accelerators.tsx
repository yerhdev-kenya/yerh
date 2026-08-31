import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { DynamicActionButton } from "@/components/shared/DynamicActionButton";
import { ArrowRight, Trophy, Network, Rocket, Target } from "lucide-react";
import { Link } from "react-router-dom";
import { usePageHeroImages } from "@/hooks/useSiteContent";
import { HeroMedia } from "@/components/shared/HeroMedia";

export default function Accelerators() {
  const heroes = usePageHeroImages();
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero */}
      <section className="hero-reveal relative w-full bg-navy overflow-hidden py-24 lg:py-32">
        <div className="hero-reveal-media absolute inset-0 z-0 bg-navy">
          <HeroMedia
            src={heroes.accelerators}
            alt="Startup team collaborating"
            className="w-full h-full object-cover opacity-30 mix-blend-overlay"
          />
        </div>
        <div className="hero-reveal-content mx-auto max-w-[1440px] px-4 lg:px-8 relative z-10">
          <div className="max-w-3xl">
            <h1 className="font-display text-5xl font-extrabold leading-[1.1] tracking-tight text-white sm:text-6xl md:text-7xl mb-8 mt-6">
              Scale your venture with elite support.
            </h1>
            <p className="text-xl text-white/70 leading-relaxed font-medium mb-10 max-w-2xl">
              Our 12-week intensive accelerator connects high-growth African startups with
              world-class mentors, corporate partners, and the capital needed to dominate the
              market.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link to="/register">
                <DynamicActionButton
                  size="lg"
                  className="h-14 px-8 text-lg font-bold rounded-full bg-gold text-navy hover:bg-gold/90"
                >
                  Apply for the Next Cohort
                </DynamicActionButton>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-24 bg-white">
        <div className="mx-auto max-w-[1440px] px-4 lg:px-8">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="p-6 rounded-2xl bg-surface border border-border/50 hover:border-gold/30 transition-colors">
              <div className="size-12 rounded-full bg-navy/5 text-navy flex items-center justify-center mb-6">
                <Rocket size={24} />
              </div>
              <h3 className="font-display text-xl font-bold text-navy mb-3">Intensive Growth</h3>
              <p className="text-muted-foreground">
                12 weeks of rigorous curriculum focused purely on scaling your operations and user
                base.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-surface border border-border/50 hover:border-gold/30 transition-colors">
              <div className="size-12 rounded-full bg-navy/5 text-navy flex items-center justify-center mb-6">
                <Network size={24} />
              </div>
              <h3 className="font-display text-xl font-bold text-navy mb-3">Elite Network</h3>
              <p className="text-muted-foreground">
                Direct access to industry leaders, technical experts, and successful alumni
                founders.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-surface border border-border/50 hover:border-gold/30 transition-colors">
              <div className="size-12 rounded-full bg-navy/5 text-navy flex items-center justify-center mb-6">
                <Target size={24} />
              </div>
              <h3 className="font-display text-xl font-bold text-navy mb-3">Market Access</h3>
              <p className="text-muted-foreground">
                Tap into our B2B marketplace and corporate partner network to secure your first
                major contracts.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-surface border border-border/50 hover:border-gold/30 transition-colors">
              <div className="size-12 rounded-full bg-navy/5 text-navy flex items-center justify-center mb-6">
                <Trophy size={24} />
              </div>
              <h3 className="font-display text-xl font-bold text-navy mb-3">Funding Preparation</h3>
              <p className="text-muted-foreground">
                Dedicated pitch coaching and introductions to active Seed and Series A investors.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 bg-gray-300 border-y border-border/50">
        <div className="mx-auto max-w-[1440px] px-4 lg:px-8 text-center">
          <h2 className="font-display text-4xl font-bold text-navy mb-6">Ready to scale?</h2>
          <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
            Applications for the Fall 2026 cohort are currently open. Join the ecosystem and
            transform your idea into an enterprise.
          </p>
          <Link to="/register">
            <DynamicActionButton
              size="lg"
              className="h-14 px-10 text-lg font-bold rounded-full bg-navy text-white hover:bg-navy/90 shadow-lg"
            >
              Start Application <ArrowRight className="ml-2 size-5" />
            </DynamicActionButton>
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
