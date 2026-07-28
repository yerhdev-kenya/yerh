import { ScrollReveal } from "@/components/yerh/ScrollReveal";
import { HOW_IT_WORKS_DATA } from "@/app/mock-data";
import { UserPlus, BookOpen, Rocket, TrendingUp } from "lucide-react";
import type { LucideProps } from "lucide-react";
import type { FC } from "react";

const ICON_MAP: Record<string, FC<LucideProps>> = {
  UserPlus,
  BookOpen,
  Rocket,
  TrendingUp,
};

export function HowItWorksSection() {
  return (
    <section id="how" className="border-t border-border bg-surface/30">
      <div className="mx-auto max-w-7xl px-4 py-24 lg:px-8">
        <ScrollReveal>
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-navy md:text-4xl">
              Your journey from idea to scale.
            </h2>
          </div>
        </ScrollReveal>

        <div className="mt-16 grid gap-8 md:grid-cols-2 lg:grid-cols-4 relative">
          {/* Connecting Line */}
          <div className="hidden lg:block absolute top-12 left-24 right-24 h-0.5 bg-gradient-to-r from-gold/10 via-gold/40 to-gold/10" />

          {HOW_IT_WORKS_DATA.map((step, idx) => {
            const Icon = ICON_MAP[step.icon] ?? TrendingUp;
            return (
              <ScrollReveal key={step.step} delay={idx * 150} className="relative z-10 flex flex-col items-center text-center">
                <div className="grid size-24 place-items-center rounded-full bg-background border-4 border-surface shadow-sm">
                  <div className="grid size-16 place-items-center rounded-full bg-navy text-white shadow-elevated transition-transform hover:scale-110">
                    <Icon className="size-6" />
                  </div>
                </div>
                <h3 className="mt-6 font-display text-xl font-bold text-navy">
                  {step.step}. {step.title}
                </h3>
                <p className="mt-3 text-sm text-muted-foreground leading-relaxed px-2">{step.description}</p>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
