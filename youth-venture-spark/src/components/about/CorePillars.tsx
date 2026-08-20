import { Globe, Users, Trophy, Rocket, Target, Lightbulb, type LucideIcon } from "lucide-react";
import { ScrollReveal } from "@/components/yerh/ScrollReveal";
import { PremiumCard } from "@/components/shared/PremiumCard";
import { useSiteSetting } from "@/hooks/useCms";

export interface AboutPillar {
  title: string;
  body: string;
  /** One of PILLAR_ICON_NAMES — falls back to `globe` when unknown. */
  icon?: string;
}

export interface AboutPillarsContent {
  heading: string;
  pillars: AboutPillar[];
}

const PILLAR_ICONS: Record<string, LucideIcon> = {
  globe: Globe,
  users: Users,
  trophy: Trophy,
  rocket: Rocket,
  target: Target,
  lightbulb: Lightbulb,
};

/** Icon keys an admin may type into the CMS editor. */
export const PILLAR_ICON_NAMES = Object.keys(PILLAR_ICONS);

/** Ships-with copy — used whenever the `about_pillars` site setting is absent. */
// eslint-disable-next-line react-refresh/only-export-components -- ships-with default content, co-located with the component it defaults
export const DEFAULT_ABOUT_PILLARS: AboutPillarsContent = {
  heading: "Our Core Pillars",
  pillars: [
    {
      icon: "globe",
      title: "Ecosystem First",
      body: "We believe in the power of networks. We connect founders, mentors, and investors in a thriving digital hub.",
    },
    {
      icon: "trophy",
      title: "Excellence",
      body: "We provide industrial-grade tools and Ivy-League-style curricula designed for serious venture building.",
    },
    {
      icon: "users",
      title: "Inclusivity",
      body: "No matter your background, if you have the drive to build, YERH provides the infrastructure to scale.",
    },
  ],
};

export function CorePillars() {
  const content =
    useSiteSetting<AboutPillarsContent>("about_pillars").data ?? DEFAULT_ABOUT_PILLARS;
  const pillars = content.pillars ?? [];

  return (
    <section className="bg-surface/50 border-t border-border py-24">
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="font-display text-3xl font-bold text-navy">{content.heading}</h2>
        </div>
        <div className="grid gap-8 md:grid-cols-3">
          {pillars.map((pillar, idx) => {
            const Icon = PILLAR_ICONS[pillar.icon ?? "globe"] ?? Globe;
            return (
              <ScrollReveal key={`${pillar.title}-${idx}`} delay={idx * 150}>
                <PremiumCard className="p-8 h-full flex flex-col items-center text-center">
                  <div className="grid size-14 place-items-center rounded-full bg-navy/5 text-navy mb-6">
                    <Icon className="size-6" />
                  </div>
                  <h3 className="font-display text-xl font-bold text-navy mb-3">{pillar.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{pillar.body}</p>
                </PremiumCard>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
