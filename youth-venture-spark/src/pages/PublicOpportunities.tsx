import { Link } from "react-router-dom";
import { Navbar as PublicNav, Footer as PublicFooter } from "@/components/layout";
import { ScrollReveal } from "@/components/yerh/ScrollReveal";
import { DynamicActionButton, PremiumCard } from "@/components/shared";
import { Rocket, Target, Users, Landmark, ChevronRight, CheckCircle2 } from "lucide-react";
import { useBanners } from "@/hooks/useCms";

export default function PublicOpportunities() {
  const { data: heroBanners } = useBanners("opportunities_hero");
  const heroBanner = heroBanners?.[0];
  const heroImage = heroBanner?.image_url ?? null;

  const benefits = [
    {
      title: "Venture Incubation & Acceleration",
      description:
        "Get hands-on support to take your idea from a simple concept to a fully operational business. We provide frameworks, workspace access, and structured milestones.",
      icon: <Rocket className="size-8 text-gold" />,
      bullets: [
        "Structured validation frameworks",
        "Go-to-market strategies",
        "Operational blueprints",
      ],
    },
    {
      title: "Funding & Grants Gateway",
      description:
        "Direct pipelines to ecosystem complementors, angel investors, and grant providers specifically looking to fund African youth-led startups.",
      icon: <Landmark className="size-8 text-gold" />,
      bullets: [
        "Zero-equity grant opportunities",
        "Seed funding matchmaking",
        "Pitch deck reviews",
      ],
    },
    {
      title: "Expert Mentorship",
      description:
        "Don't walk the journey alone. Get paired with industry veterans, university professors, and successful founders who have been exactly where you are.",
      icon: <Users className="size-8 text-gold" />,
      bullets: ["1-on-1 advisory sessions", "Industry-specific guidance", "Leadership coaching"],
    },
    {
      title: "B2B & B2C Marketplace",
      description:
        "Launch your product to an active ecosystem of early adopters, university students, and corporate partners ready to procure innovative solutions.",
      icon: <Target className="size-8 text-gold" />,
      bullets: ["Digital storefronts", "Corporate procurement leads", "Early adopter feedback"],
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <PublicNav />

      {/* Hero Section */}
      <section className="relative pt-32 pb-24 overflow-hidden bg-gradient-to-b from-navy to-[#10203a] text-white">
        {/* CMS banner image (placement: opportunities_hero) sits behind the navy gradient */}
        {heroImage && (
          <>
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url(${heroImage})` }}
              role="img"
              aria-label={heroBanner?.title ?? "Opportunities"}
            />
            <div className="absolute inset-0 bg-gradient-to-b from-navy to-[#10203a] opacity-80" />
          </>
        )}
        <div className="absolute top-1/4 left-0 w-[800px] h-[800px] bg-gold/10 rounded-full blur-[120px] -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-gold/5 rounded-full blur-[100px] translate-x-1/3 translate-y-1/3" />

        <div className="relative mx-auto max-w-7xl px-4 lg:px-8 text-center">
          <ScrollReveal>
            {heroBanner?.title ? (
              <>
                <h1 className="font-display text-4xl font-bold tracking-tight md:text-6xl max-w-4xl mx-auto leading-tight">
                  {heroBanner.title}
                </h1>
                {heroBanner.subtitle && (
                  <p className="mt-6 max-w-2xl mx-auto text-lg text-white/80">
                    {heroBanner.subtitle}
                  </p>
                )}
              </>
            ) : (
              <h1 className="font-display text-4xl font-bold tracking-tight md:text-6xl max-w-4xl mx-auto leading-tight">
                More than just learning. <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-gold to-[#e6c15c]">
                  We build businesses.
                </span>
              </h1>
            )}
            <div className="mt-10">
              <Link to="/register">
                <DynamicActionButton className="px-8 py-6 text-base font-semibold shadow-[0_0_30px_rgba(212,175,55,0.4)] hover:shadow-[0_0_45px_rgba(212,175,55,0.6)]">
                  Claim Your Opportunities
                  <ChevronRight className="ml-2 size-5" />
                </DynamicActionButton>
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Benefits Grid */}
      <section className="py-24 bg-surface flex-1">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
            {benefits.map((benefit, idx) => (
              <ScrollReveal key={idx} delay={idx * 100}>
                <PremiumCard className="h-full p-8 md:p-10 bg-white border border-border hover:border-gold/30 hover:shadow-xl transition-all duration-300 group">
                  <div className="size-16 rounded-2xl bg-navy/5 flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-gold/10 transition-transform duration-300">
                    {benefit.icon}
                  </div>
                  <h3 className="font-display text-2xl font-bold text-navy mb-4">
                    {benefit.title}
                  </h3>
                  <p className="text-muted-foreground leading-relaxed mb-8">
                    {benefit.description}
                  </p>
                  <ul className="space-y-3">
                    {benefit.bullets.map((bullet, bIdx) => (
                      <li
                        key={bIdx}
                        className="flex items-center gap-3 text-sm font-medium text-navy/80"
                      >
                        <CheckCircle2 className="size-5 text-emerald-500 shrink-0" />
                        {bullet}
                      </li>
                    ))}
                  </ul>
                </PremiumCard>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-24 bg-background">
        <div className="mx-auto max-w-5xl px-4 lg:px-8 text-center">
          <ScrollReveal>
            <h2 className="font-display text-3xl md:text-5xl font-bold text-navy mb-6">
              Don't leave your success to chance.
            </h2>
            <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
              Join the ecosystem today and get immediate access to courses, mentors, and the funding
              gateway.
            </p>
            <Link to="/register">
              <DynamicActionButton className="px-12 py-6 text-lg font-bold">
                Join the Hub Now
              </DynamicActionButton>
            </Link>
          </ScrollReveal>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
