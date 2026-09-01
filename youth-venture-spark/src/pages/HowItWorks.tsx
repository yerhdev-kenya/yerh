import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { PremiumCard } from "@/components/shared/PremiumCard";
import { ScrollReveal } from "@/components/yerh/ScrollReveal";
import { Users, GraduationCap, Building2, Rocket, Briefcase, Code } from "lucide-react";

const HOW_IT_WORKS_DATA = {
  heading: "How YERH Works",
  intro:
    "A seamless platform connecting ambitious student entrepreneurs with experienced mentors, resources, and institutional backing to turn ideas into thriving businesses.",
  tiers: [
    {
      label: "For Entrepreneurs",
      subtitle: "The Journey to Success",
      description: "Step-by-step guidance for students turning their visions into reality.",
      icon: "rocket",
      steps: [
        {
          title: "Join & Create Profile",
          description:
            "Sign up as an entrepreneur and detail your business idea or existing venture. The platform caters to all stages of development.",
        },
        {
          title: "Access Incubation",
          description:
            "Engage with virtual incubation modules and courses designed to refine your business model and market readiness.",
        },
        {
          title: "Match with Mentors",
          description:
            "Connect with seasoned professionals who provide personalized advice, review milestones, and guide your venture's growth.",
        },
        {
          title: "Launch & Scale",
          description:
            "Pitch to partners and leverage the hub’s resources to scale your business into the real-world market.",
        },
      ],
    },
    {
      label: "For Mentors",
      subtitle: "Guiding the Next Generation",
      description: "How professionals contribute their expertise to empower young innovators.",
      icon: "briefcase",
      steps: [
        {
          title: "Build Mentor Profile",
          description:
            "Highlight your industry experience, set your capacity, and get approved by the hub administrators.",
        },
        {
          title: "Accept Mentees",
          description:
            "Review incoming requests from student founders and accept matches that align with your expertise.",
        },
        {
          title: "Review Milestones",
          description:
            "Sign off on crucial incubation milestones submitted by your mentees to unlock their progress.",
        },
        {
          title: "Log Sessions",
          description:
            "Conduct 1-on-1 sessions, log meeting notes, and track the growth of the founders you support.",
        },
      ],
    },
  ],
};

const ICONS = {
  users: Users,
  rocket: Rocket,
  briefcase: Briefcase,
  graduation: GraduationCap,
  building: Building2,
  code: Code,
};

export default function HowItWorks() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="py-24 md:py-32 overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 lg:px-8 relative">
          <ScrollReveal>
            <div className="text-center mb-24 relative z-20">
              <h1 className="font-display text-4xl font-bold text-navy md:text-5xl mb-6 tracking-tight">
                {HOW_IT_WORKS_DATA.heading}
              </h1>
              <p className="max-w-2xl mx-auto text-muted-foreground text-lg leading-relaxed">
                {HOW_IT_WORKS_DATA.intro}
              </p>
            </div>
          </ScrollReveal>

          {/* Tree Structure Container */}
          <div className="relative">
            {/* Central Animated Trunk Line (Always Visible) */}
            <div className="absolute left-1/2 top-0 bottom-0 w-0.75 bg-gold shadow-[0_0_15px_rgba(212,175,55,0.6)] -translate-x-1/2 rounded-full z-0" />

            <div className="space-y-48">
              {HOW_IT_WORKS_DATA.tiers.map((tier, tierIdx) => {
                const TierIcon = ICONS[tier.icon as keyof typeof ICONS] ?? Users;
                const steps = tier.steps;
                return (
                  <div key={tierIdx} className="relative z-10">
                    {/* Node Connection Point */}
                    <div className="absolute left-1/2 -top-12 size-6 rounded-full bg-surface border-4 border-gold shadow-[0_0_30px_rgba(212,175,55,0.5)] -translate-x-1/2 z-20 flex items-center justify-center transition-transform duration-700 hover:scale-125">
                      <div className="size-2 bg-navy rounded-full animate-pulse" />
                    </div>

                    <ScrollReveal distance="60px" duration={1000}>
                      <div className="flex flex-col items-center text-center mb-16 relative">
                        {/* Header connecting line */}
                        <div className="absolute top-1/2 left-1/2 w-16 md:w-32 h-0.75 bg-gold shadow-[0_0_15px_rgba(212,175,55,0.6)] -translate-x-1/2 -translate-y-1/2 -z-10" />

                        <div className="bg-white px-8 py-4 rounded-2xl shadow-elevated border border-gold/50 inline-flex flex-col items-center">
                          <div className="size-14 rounded-2xl bg-linear-to-br from-navy to-[#004466] flex items-center justify-center text-white mb-4 shadow-lg transform -translate-y-8 absolute">
                            <TierIcon className="size-7" />
                          </div>
                          <h3 className="font-display text-2xl font-bold text-navy mt-6">
                            {tier.label}
                          </h3>
                          {tier.subtitle && (
                            <span className="text-gold font-medium block mt-1">
                              {tier.subtitle}
                            </span>
                          )}
                          {tier.description && (
                            <p className="text-muted-foreground text-sm max-w-md mt-4 leading-relaxed">
                              {tier.description}
                            </p>
                          )}
                        </div>
                      </div>
                    </ScrollReveal>

                    {/* Steps Grid */}
                    <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4 max-w-7xl mx-auto">
                      {steps.map((step, idx) => (
                        <ScrollReveal
                          key={idx}
                          delay={idx * 200}
                          distance="80px"
                          duration={1000}
                          direction="up"
                          className="relative group"
                        >
                          {/* Branching lines connecting cards to trunk */}
                          <div className="hidden md:block absolute top-10 left-1/2 w-full h-0.75 bg-gold shadow-[0_0_15px_rgba(212,175,55,0.6)] -z-10 -translate-x-1/2" />

                          <PremiumCard className="h-full relative bg-white hover:border-gold hover:shadow-[0_20px_40px_-15px_rgba(212,175,55,0.3)] hover:-translate-y-3 transition-all duration-700 p-8 flex flex-col items-center text-center">
                            <div className="size-10 rounded-full bg-navy text-gold flex items-center justify-center font-bold text-lg mb-6 shadow-md border border-gold/30">
                              {idx + 1}
                            </div>
                            <h4 className="font-display text-lg font-bold text-navy group-hover:text-gold transition-colors mb-3">
                              {step.title}
                            </h4>
                            <p className="text-sm text-muted-foreground leading-relaxed flex-1">
                              {step.description}
                            </p>
                          </PremiumCard>
                        </ScrollReveal>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
