import { Link } from "react-router-dom";
import logoAsset from "@/assets/yerh-logo (2).png";
import { ScrollReveal } from "@/components/yerh/ScrollReveal";
import { DynamicActionButton } from "@/components/shared/DynamicActionButton";
import { HeroFloatingAvatars } from "@/components/landing/HeroFloatingAvatars";
import { LANDING_PAGE_DATA } from "@/app/mock-data";
import { ArrowRight, Play, Lightbulb, Trophy, Network, Star, Sparkles } from "lucide-react";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Lightbulb,
  Trophy,
  Network,
  Star,
  Sparkles,
};

const COLOR_MAP: Record<string, string> = {
  gold: "bg-gold/15 text-gold",
  emerald: "bg-emerald-100 text-emerald-600",
  blue: "bg-blue-100 text-blue-600",
  amber: "bg-amber-100 text-amber-600",
};

export function HeroSection() {
  const { hero, stats, floatingCards, partners } = LANDING_PAGE_DATA;

  return (
    <ScrollReveal>
      <section className="relative overflow-hidden">
        {/* Background decorations */}
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -top-32 left-1/4 size-[600px] rounded-full bg-gold/8 blur-[100px] animate-pulse" />
          <div className="absolute right-0 top-20 size-[500px] rounded-full bg-navy/5 blur-[80px]" />
          <div className="absolute bottom-0 left-1/2 size-[400px] rounded-full bg-gold/5 blur-[100px]" />
        </div>

        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-20 md:py-28 lg:grid-cols-2 lg:px-8">
          {/* Left column */}
          <div>
            <h1 className="mt-6 font-display text-4xl font-bold leading-[1.05] tracking-tight text-navy sm:text-5xl md:text-6xl">
              <span className="relative inline-block">
                Empowering Youth. Building Enterprises. Creating the Future.
                <svg viewBox="0 0 300 12" className="absolute -bottom-2 left-0 h-2.5 w-full" preserveAspectRatio="none">
                  <path d="M2 8 Q 75 0, 150 6 T 298 4" stroke="var(--gold)" strokeWidth="3" fill="none" strokeLinecap="round" />
                </svg>
              </span>
            </h1>

            <p className="mt-8 max-w-xl text-lg text-muted-foreground sm:text-xl">
              A digital hub connecting young innovators with critical resources, mentorship, and
              opportunities to scale in Africa's rapidly growing markets.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/register">
                <DynamicActionButton size="lg">
                  {hero.primaryCta}
                  <ArrowRight className="ml-1.5 size-4" />
                </DynamicActionButton>
              </Link>
              <a href="#how">
                <DynamicActionButton size="lg" variant="outline">
                  <Play className="mr-1.5 size-4" />
                  {hero.secondaryCta}
                </DynamicActionButton>
              </a>
            </div>

            {/* Stats row */}
            <div className="mt-12 grid max-w-lg grid-cols-3 gap-6 border-t border-border pt-8">
              {stats.map((s) => (
                <div key={s.label} className="group">
                  <div className="font-display text-3xl font-bold text-navy transition-colors group-hover:text-gold">{s.value}</div>
                  <div className="mt-1 text-xs text-muted-foreground">{s.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right column — hero visual */}
          <div className="relative hidden lg:block">
            <div className="relative mx-auto aspect-square w-full max-w-md">
              <div className="absolute inset-4 rounded-3xl bg-gradient-to-br from-navy via-navy to-[#0a1628] shadow-elevated" />
              <div className="absolute inset-8 grid place-items-center">
                <img src={logoAsset} alt="YERH" className="h-full w-full object-contain p-6" />
              </div>

              {floatingCards.map((card, idx) => {
                const positions = ["-left-8 top-10", "-right-6 top-1/3", "-left-4 bottom-24", "-right-2 bottom-12"];
                const delays = ["", "animate-[float_6s_ease-in-out_infinite_1s]", "animate-[float_6s_ease-in-out_infinite_2s]", "animate-[float_6s_ease-in-out_infinite_3s]"];
                const IconComp = ICON_MAP[card.icon] ?? Sparkles;
                return (
                  <div key={idx} className={`absolute ${positions[idx]} ${delays[idx] || "animate-[float_6s_ease-in-out_infinite]"} rounded-xl border border-border bg-card/95 p-3 shadow-card backdrop-blur-sm`}>
                    <div className="flex items-center gap-2 text-xs font-medium">
                      <div className={`grid size-7 place-items-center rounded-md ${COLOR_MAP[card.color] ?? COLOR_MAP.gold}`}>
                        <IconComp className="size-3.5" />
                      </div>
                      {card.text}
                    </div>
                  </div>
                );
              })}
              <HeroFloatingAvatars />
            </div>
          </div>
        </div>

        {/* Trusted by bar */}
        <div className="border-t border-border/50 bg-surface/50">
          <div className="mx-auto flex max-w-7xl items-center gap-6 px-4 py-4 lg:px-8">
            <span className="shrink-0 text-xs font-medium uppercase tracking-widest text-muted-foreground">Backed by</span>
            <div className="flex flex-wrap items-center gap-6 text-sm font-medium text-muted-foreground/60">
              {partners.map((p) => (
                <span key={p} className="transition-colors hover:text-navy">{p}</span>
              ))}
            </div>
          </div>
        </div>
      </section>
    </ScrollReveal>
  );
}
