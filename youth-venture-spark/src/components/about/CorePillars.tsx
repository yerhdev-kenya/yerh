import { Globe, Users, Trophy } from "lucide-react";
import { ScrollReveal } from "@/components/yerh/ScrollReveal";
import { PremiumCard } from "@/components/shared/PremiumCard";

const PILLARS = [
  {
    icon: Globe,
    title: "Ecosystem First",
    desc: "We believe in the power of networks. We connect founders, mentors, and investors in a thriving digital hub.",
  },
  {
    icon: Trophy,
    title: "Excellence",
    desc: "We provide industrial-grade tools and Ivy-League-style curricula designed for serious venture building.",
  },
  {
    icon: Users,
    title: "Inclusivity",
    desc: "No matter your background, if you have the drive to build, YERH provides the infrastructure to scale.",
  },
];

export function CorePillars() {
  return (
    <section className="bg-surface/50 border-t border-border py-24">
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="font-display text-3xl font-bold text-navy">Our Core Pillars</h2>
        </div>
        <div className="grid gap-8 md:grid-cols-3">
          {PILLARS.map((pillar, idx) => (
            <ScrollReveal key={pillar.title} delay={idx * 150}>
              <PremiumCard className="p-8 h-full flex flex-col items-center text-center">
                <div className="grid size-14 place-items-center rounded-full bg-navy/5 text-navy mb-6">
                  <pillar.icon className="size-6" />
                </div>
                <h3 className="font-display text-xl font-bold text-navy mb-3">{pillar.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{pillar.desc}</p>
              </PremiumCard>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
