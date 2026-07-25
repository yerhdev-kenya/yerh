import { Link } from "react-router-dom";
import { PublicNav, PublicFooter } from "@/components/yerh/PublicChrome";
import { ScrollReveal } from "@/components/yerh/ScrollReveal";
import { Pill, PremiumCard } from "@/components/yerh/ui-bits";
import { Logo } from "@/components/yerh/Logo";
import { Globe, Users, Trophy } from "lucide-react";
import { useCms } from "@/app/CmsContext";
import { DynamicSectionRenderer } from "@/components/yerh/DynamicSectionRenderer";
import { TeamSection } from "@/components/yerh/TeamSection";

export default function AboutUs() {
  const { data } = useCms();
  return (
    <div className="min-h-screen bg-background">
      <PublicNav />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-navy via-navy to-[oklch(0.18_0.07_264)] text-white py-24 lg:py-32">
        <div className="absolute -top-32 -left-32 size-[600px] rounded-full bg-gold/10 blur-[100px]" />
        <div className="relative mx-auto max-w-7xl px-4 lg:px-8 text-center">
          <ScrollReveal>
            <Link to="/" className="inline-block transition-transform duration-500 hover:scale-150 mb-10">
              <Logo size={150} withWordmark={false} />
            </Link>
            <h1 className="font-display text-4xl font-bold tracking-tight md:text-6xl max-w-4xl mx-auto">
              {data.about.heroTitle}
            </h1>
            <p className="mt-6 max-w-2xl mx-auto text-lg text-white/70">
              {data.about.heroSubtitle}
            </p>
          </ScrollReveal>
        </div>
      </section>

      {/* Content Section */}
      <section className="mx-auto max-w-7xl px-4 py-24 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-2">
          <ScrollReveal>
            <h2 className="font-display text-3xl font-bold text-navy mb-6">Our Background</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Youth Entrepreneurship Resource Hub (YERH) was born out of a critical need: bridging the gap between brilliant ideas and market-ready enterprises. Across Africa, millions of young people possess the drive to build, but lack access to structured incubation and funding.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              We partnered with leading institutions like KCA University to build a platform that doesn't just teach theory, but actively facilitates venture creation, team building, and market entry.
            </p>
          </ScrollReveal>

          <ScrollReveal delay={150}>
            <h2 className="font-display text-3xl font-bold text-navy mb-6">{data.about.missionHeading}</h2>
            <PremiumCard className="p-8 bg-surface border-l-4 border-l-gold border-y-0 border-r-0 rounded-l-none">
              <p className="text-xl font-display font-medium text-navy leading-relaxed italic whitespace-pre-wrap">
                "{data.about.missionBody}"
              </p>
            </PremiumCard>
          </ScrollReveal>
        </div>
      </section>

      {/* Core Values */}
      <section className="bg-surface/50 border-t border-border py-24">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-display text-3xl font-bold text-navy">Our Core Pillars</h2>
          </div>
          <div className="grid gap-8 md:grid-cols-3">
            {[
              { icon: Globe, title: "Ecosystem First", desc: "We believe in the power of networks. We connect founders, mentors, and investors in a thriving digital hub." },
              { icon: Trophy, title: "Excellence", desc: "We provide industrial-grade tools and Ivy-League-style curricula designed for serious venture building." },
              { icon: Users, title: "Inclusivity", desc: "No matter your background, if you have the drive to build, YERH provides the infrastructure to scale." }
            ].map((pillar, idx) => (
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

      <TeamSection />

      <DynamicSectionRenderer targetPage="about" />

      <PublicFooter />
    </div>
  );
}
