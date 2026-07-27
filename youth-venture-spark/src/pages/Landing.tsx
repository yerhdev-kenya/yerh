import { Link } from "react-router-dom";
import logoAsset from "@/assets/yerh-logo (2).png";
import { PublicNav, PublicFooter } from "@/components/yerh/PublicChrome";
import { Pill, PremiumCard, DynamicActionButton } from "@/components/yerh/ui-bits";
import { Button } from "@/components/ui/button";
import { ScrollReveal } from "@/components/yerh/ScrollReveal";
import { ScrollReveal } from "@/components/yerh/ScrollReveal";
import { LANDING_PAGE_DATA, COURSES, VENTURE_PROFILES, HOW_IT_WORKS_DATA, PRODUCTS } from "@/app/mock-data";
import { TrendingNetworkPreview } from "@/components/landing/TrendingNetworkPreview";
import { LiveFeedTicker } from "@/components/landing/LiveFeedTicker";
import { HeroFloatingAvatars } from "@/components/landing/HeroFloatingAvatars";
import { CommunityPulseDrawer } from "@/components/landing/CommunityPulseDrawer";
import {
  GraduationCap,
  Users,
  ShoppingBag,
  Rocket,
  Sparkles,
  ArrowRight,
  Lightbulb,
  Network,
  Trophy,
  Star,
  Play,
  TrendingUp,
  UserPlus,
  BookOpen,
  Building2,
  Landmark,
  Globe,
  Building,
} from "lucide-react";

const PARTNERS_LIST = [
  { name: "KCA University", icon: GraduationCap },
  { name: "Ministry of ICT", icon: Landmark },
  { name: "KCB Foundation", icon: Building2 },
  { name: "UN Habitat", icon: Globe },
  { name: "GIZ", icon: Building },
];
const MARQUEE_PARTNERS = [...PARTNERS_LIST, ...PARTNERS_LIST, ...PARTNERS_LIST, ...PARTNERS_LIST];

/* ------------------------------------------------------------------ */
/*  Landing Page – Coursera Architecture with Decoupled Data           */
/* ------------------------------------------------------------------ */

export default function Landing() {
  const { hero, stats, floatingCards, partners } = LANDING_PAGE_DATA;

  // Icon mapping for floating cards (to avoid storing React components in mock data)
  const renderIcon = (iconName: string, className: string) => {
    switch (iconName) {
      case "Lightbulb": return <Lightbulb className={className} />;
      case "Trophy": return <Trophy className={className} />;
      case "Network": return <Network className={className} />;
      case "Star": return <Star className={className} />;
      default: return <Sparkles className={className} />;
    }
  };

  const colorMap: Record<string, string> = {
    gold: "bg-gold/15 text-gold",
    emerald: "bg-emerald-100 text-emerald-600",
    blue: "bg-blue-100 text-blue-600",
    amber: "bg-amber-100 text-amber-600",
  };

  return (
    <div className="min-h-screen bg-background">
      <PublicNav />

      {/* ═══════════════════ HERO ═══════════════════ */}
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
                <svg
                  viewBox="0 0 300 12"
                  className="absolute -bottom-2 left-0 h-2.5 w-full"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M2 8 Q 75 0, 150 6 T 298 4"
                    stroke="var(--gold)"
                    strokeWidth="3"
                    fill="none"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>

            <p className="mt-8 max-w-xl text-lg text-muted-foreground sm:text-xl">
              A digital hub connecting young innovators with critical resources, mentorship, and opportunities to scale in Africa's rapidly growing markets.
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
                  <div className="font-display text-3xl font-bold text-navy transition-colors group-hover:text-gold">
                    {s.value}
                  </div>
                  <div className="mt-1 text-xs text-muted-foreground">
                    {s.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right column — hero visual */}
          <div className="relative hidden lg:block">
            <div className="relative mx-auto aspect-square w-full max-w-md">
              <div className="absolute inset-4 rounded-3xl bg-gradient-to-br from-navy via-navy to-[#0a1628] shadow-elevated" />
              <div className="absolute inset-8 grid place-items-center">
                <img
                  src={logoAsset}
                  alt="YERH"
                  className="h-full w-full object-contain p-6"
                />
              </div>

              {/* Dynamic Floating cards from data layer */}
              {floatingCards.map((card, idx) => {
                const positions = [
                  "-left-8 top-10",
                  "-right-6 top-1/3",
                  "-left-4 bottom-24",
                  "-right-2 bottom-12"
                ];
                const delays = ["", "animate-[float_6s_ease-in-out_infinite_1s]", "animate-[float_6s_ease-in-out_infinite_2s]", "animate-[float_6s_ease-in-out_infinite_3s]"];
                
                return (
                  <div 
                    key={idx} 
                    className={`absolute ${positions[idx]} ${delays[idx] || "animate-[float_6s_ease-in-out_infinite]"} rounded-xl border border-border bg-card/95 p-3 shadow-card backdrop-blur-sm`}
                  >
                    <div className="flex items-center gap-2 text-xs font-medium">
                      <div className={`grid size-7 place-items-center rounded-md ${colorMap[card.color] || colorMap.gold}`}>
                        {renderIcon(card.icon, "size-3.5")}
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
            <span className="shrink-0 text-xs font-medium uppercase tracking-widest text-muted-foreground">
              Backed by
            </span>
            <div className="flex flex-wrap items-center gap-6 text-sm font-medium text-muted-foreground/60">
              {partners.map((p) => (
                <span
                  key={p}
                  className="transition-colors hover:text-navy"
                >
                  {p}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>
      </ScrollReveal>

      {/* ═══════════════════ ABOUT PLATFORM (SCREENSHOT STYLE) ═══════════════════ */}
      <section id="about" className="mx-auto max-w-7xl px-4 py-24 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          
          {/* Left Side: Curved Image Container */}
          <ScrollReveal direction="right" distance="60px">
            <div className="relative h-[500px] lg:h-[650px] w-full bg-navy rounded-3xl lg:rounded-l-3xl lg:rounded-r-[180px] overflow-hidden shadow-elevated group">
              <div className="absolute inset-0 bg-gradient-to-br from-navy to-[#004466] opacity-90" />
              <img 
                src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=1000&auto=format&fit=crop" 
                alt="Cityscape" 
                className="absolute inset-0 w-full h-full object-cover mix-blend-overlay opacity-50 transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 shadow-[inset_-20px_0_40px_rgba(255,255,255,0.1)] pointer-events-none" />
            </div>
          </ScrollReveal>

          {/* Right Side: Content & Arched Cards */}
          <div>
              <ScrollReveal direction="left" distance="60px">
                <h2 className="font-display text-3xl font-bold tracking-tight text-navy md:text-5xl">
                What is YERH?
              </h2>
              <p className="mt-6 text-lg text-muted-foreground leading-relaxed">
                We empower young African entrepreneurs with world-class education, dedicated mentorship, and real investment opportunities. We don't just teach entrepreneurship; we help build it in the real world.
              </p>
            </ScrollReveal>

            <div className="grid sm:grid-cols-2 gap-6 mb-12">
              {/* Arched Card 1 */}
              <ScrollReveal delay={150} direction="up" distance="40px">
                <div className="bg-navy text-white flex flex-col items-center text-center px-6 pt-10 pb-8 rounded-t-[100px] rounded-b-3xl shadow-elevated h-full group transition-transform hover:-translate-y-2 cursor-default border border-navy-foreground/10">
                  <div className="grid size-16 place-items-center rounded-full bg-white/10 text-gold mb-6 border border-white/20 shadow-inner group-hover:bg-gold group-hover:text-navy transition-colors">
                    <Globe className="size-8" />
                  </div>
                  <h3 className="font-display text-xl font-bold mb-4">Background</h3>
                  <p className="text-sm text-white/80 leading-relaxed">
                    Bridging the gap between brilliant ideas and market-ready enterprises for millions of African youth.
                  </p>
                </div>
              </ScrollReveal>

              {/* Arched Card 2 */}
              <ScrollReveal delay={300} direction="up" distance="40px">
                <div className="bg-navy text-white flex flex-col items-center text-center px-6 pt-10 pb-8 rounded-t-[100px] rounded-b-3xl shadow-elevated h-full group transition-transform hover:-translate-y-2 cursor-default border border-navy-foreground/10">
                  <div className="grid size-16 place-items-center rounded-full bg-white/10 text-gold mb-6 border border-white/20 shadow-inner group-hover:bg-gold group-hover:text-navy transition-colors">
                    <Lightbulb className="size-8" />
                  </div>
                  <h3 className="font-display text-xl font-bold mb-4">Mission Statement</h3>
                  <p className="text-sm text-white/80 leading-relaxed">
                    To democratize access to world-class entrepreneurial education, transforming potential into investable ventures.
                  </p>
                </div>
              </ScrollReveal>
            </div>

            <ScrollReveal delay={450} direction="left" distance="60px">
              <Link to="/about">
                <DynamicActionButton size="lg" className="rounded-full px-8 font-semibold">
                  See more about our journey
                  <ArrowRight className="ml-2 size-4" />
                </DynamicActionButton>
              </Link>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* ═══════════════════ TRENDING NETWORK PREVIEW ═══════════════════ */}
      <TrendingNetworkPreview />

      {/* ═══════════════════ HOW IT WORKS ═══════════════════ */}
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
            {/* Connecting Line for large screens */}
            <div className="hidden lg:block absolute top-12 left-24 right-24 h-0.5 bg-gradient-to-r from-gold/10 via-gold/40 to-gold/10" />
            
            {HOW_IT_WORKS_DATA.map((step, idx) => {
              const Icon = 
                step.icon === "UserPlus" ? UserPlus :
                step.icon === "BookOpen" ? BookOpen :
                step.icon === "Rocket" ? Rocket : TrendingUp;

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
                  <p className="mt-3 text-sm text-muted-foreground leading-relaxed px-2">
                    {step.description}
                  </p>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══════════════════ COURSERA STYLE FEATURED COURSES ═══════════════════ */}
      <ScrollReveal>
      <section id="courses" className="mx-auto max-w-7xl px-4 py-24 lg:px-8">
        <ScrollReveal>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-navy md:text-4xl">
                Learn the mechanics of business.
              </h2>
            </div>
          <Link
            to="/courses"
            className="group flex items-center gap-1 text-sm font-medium text-navy hover:text-gold transition-colors"
          >
            View all courses
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3 lg:grid-cols-4">
          {COURSES.slice(0, 4).map((c) => (
            <PremiumCard key={c.id} className="p-0 flex flex-col">
              <div className="aspect-[4/3] bg-gradient-to-br from-navy to-navy/80 p-5 text-white flex flex-col justify-end">
                <span className="inline-block px-2 py-1 text-[10px] font-bold uppercase tracking-wider bg-white/20 rounded-md backdrop-blur-sm w-fit mb-auto">
                  {c.level}
                </span>
                <h3 className="font-display font-semibold text-lg leading-tight mt-4">
                  {c.title}
                </h3>
                <p className="text-xs text-white/70 mt-1">
                  Instructor: {c.instructor}
                </p>
              </div>
              <div className="p-5 flex flex-col flex-1">
                <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                  {c.description}
                </p>
                <div className="mt-auto pt-4 border-t border-border flex items-center justify-between text-xs font-medium">
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <Users className="size-3.5" />
                    {c.enrolled.toLocaleString()}
                  </div>
                  <div className="text-navy">{c.duration}</div>
                </div>
              </div>
            </PremiumCard>
          ))}
        </div>
      </ScrollReveal>
      </section>
      </ScrollReveal>

      {/* ═══════════════════ ECOSYSTEM MARKETPLACE ═══════════════════ */}
      <section id="marketplace" className="border-t border-border bg-background overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 py-24 lg:px-8">
          <ScrollReveal direction="left" distance="60px">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-12">
              <div>
                <h2 className="mt-3 font-display text-4xl font-bold tracking-tight text-navy md:text-5xl">
                  Our Marketplace
                </h2>
              </div>
              <Link
                to="/marketplace"
                className="group flex items-center gap-1 text-sm font-medium text-navy hover:text-gold transition-colors"
              >
                Explore all products
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </ScrollReveal>

          <div className="mt-12 flex flex-col md:flex-row h-[400px] lg:h-[450px] w-full gap-4">
            {PRODUCTS.slice(0, 4).map((product, idx) => (
              <ScrollReveal 
                key={product.id} 
                delay={idx * 150} 
                direction="up" 
                distance="40px" 
                className="group relative flex-1 min-w-0 transition-[flex] duration-[800ms] ease-[cubic-bezier(0.22,1,0.36,1)] hover:flex-[4] rounded-3xl overflow-hidden shadow-elevated cursor-pointer"
              >
                {/* Background Base */}
                <div className={`absolute inset-0 bg-gradient-to-br ${product.imageGradient || 'from-navy to-navy/80'}`} />
                
                {/* Image Overlay */}
                <div className="absolute inset-0 bg-navy z-10 flex items-center justify-center overflow-hidden">
                   <img 
                     src={`https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=1000&auto=format&fit=crop&sig=${idx}`} 
                     alt="Video Placeholder"
                     className="absolute inset-0 w-full h-full object-cover opacity-40 group-hover:opacity-60 mix-blend-overlay scale-100 group-hover:scale-110 transition-all duration-[8s] ease-linear"
                   />
                   <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors duration-500" />
                   
                   {/* Play button icon in center */}
                   <div className="size-16 md:size-20 rounded-full border border-white/30 bg-white/10 backdrop-blur-md flex items-center justify-center z-20 group-hover:scale-110 transition-all duration-[800ms] ease-[cubic-bezier(0.22,1,0.36,1)]">
                      <div className="w-0 h-0 border-t-[8px] md:border-t-[10px] border-t-transparent border-l-[12px] md:border-l-[16px] border-l-white border-b-[8px] md:border-b-[10px] border-b-transparent ml-1" />
                   </div>
                </div>

                {/* Persistent Gradient for text readability */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent z-20" />
                
                {/* Content Container */}
                <div className="absolute inset-x-0 bottom-0 p-6 flex flex-col justify-end z-30 transition-all duration-[800ms] ease-[cubic-bezier(0.22,1,0.36,1)]">
                  <div className="translate-y-0 transition-transform duration-[800ms] ease-[cubic-bezier(0.22,1,0.36,1)]">
                    <div className="flex items-center gap-3 mb-3">
                      <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-gold/90 whitespace-nowrap">
                        {product.category}
                      </span>
                      <div className="flex items-center gap-1 text-xs text-white/90 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-[800ms] ease-[cubic-bezier(0.22,1,0.36,1)] delay-300">
                        <Star className="size-3 fill-gold text-gold" />
                        <span className="font-medium">{product.rating}</span>
                        <span className="opacity-75 mx-1">•</span>
                        <span>{product.seller}</span>
                      </div>
                    </div>
                    
                    {/* Fixed title text to not truncate aggressively, just line-clamp and use smaller base text */}
                    <h3 className="font-display font-bold text-xl md:text-2xl text-white leading-tight mb-2 line-clamp-2 group-hover:line-clamp-none transition-all duration-500">
                      {product.name}
                    </h3>
                    
                    {/* Expanded Content details */}
                    <div className="grid grid-rows-[0fr] group-hover:grid-rows-[1fr] transition-all duration-[800ms] ease-[cubic-bezier(0.22,1,0.36,1)] overflow-hidden opacity-0 group-hover:opacity-100">
                      <div className="min-h-0">
                        <p className="text-sm text-white/80 line-clamp-2 mt-2 mb-6 max-w-lg">
                          {product.description}
                        </p>
                        <div className="flex items-center justify-between pt-4 border-t border-white/20">
                          <div className="flex flex-col">
                            <span className="text-xs text-white/60 mb-1">Asking Price</span>
                            <span className="font-display font-bold text-xl text-gold">
                              KES {product.price.toLocaleString()}
                            </span>
                          </div>
                          <Link to="/marketplace">
                            <Button size="sm" className="rounded-full bg-white text-navy hover:bg-gold hover:text-navy group/btn">
                              Explore Listing <ArrowRight className="ml-2 size-4 transition-transform group-hover/btn:translate-x-1" />
                            </Button>
                          </Link>
                        </div>
                      </div>
                    </div>

                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════ TOP STARTUPS SHOWCASE ═══════════════════ */}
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
              Explore some of the most promising ventures that started their journey within the YERH incubator and are now scaling across the region.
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
                    {venture.metrics.map(m => (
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

      {/* ═══════════════════ CTA ═══════════════════ */}
      <ScrollReveal>
      <section className="relative overflow-hidden bg-gradient-to-br from-navy via-navy to-[#0a1628] text-navy-foreground">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5" />
        
        <div className="relative mx-auto max-w-5xl px-4 py-24 text-center lg:px-8">
          <h2 className="mt-6 font-display text-3xl font-bold md:text-5xl">
            Your enterprise. Our ecosystem.
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-navy-foreground/75 text-lg">
            Join thousands of young entrepreneurs learning, building
            and trading on YERH. The next generation of African
            founders starts here.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Link to="/register">
              <DynamicActionButton size="lg">
                Create free account
                <ArrowRight className="ml-1.5 size-4" />
              </DynamicActionButton>
            </Link>
          </div>
        </div>
      </section>
      </ScrollReveal>

      {/* ═══════════════════ PARTNERS MARQUEE ═══════════════════ */}
      <section className="border-t border-border bg-surface/50 py-16 overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 lg:px-8 mb-12 text-center">
          <Pill tone="navy">
            <Globe className="mr-1 size-3" />
            Ecosystem Partners
          </Pill>
          <h2 className="mt-4 font-display text-2xl font-bold tracking-tight text-navy">
            Powered by global leaders.
          </h2>
        </div>
        
        <div className="relative flex overflow-x-hidden group">
          {/* We use two sets running the same animation for the infinite loop effect. */}
          <div className="flex animate-marquee group-hover:[animation-play-state:paused] whitespace-nowrap">
            {MARQUEE_PARTNERS.map((partner, idx) => (
              <div 
                key={`${partner.name}-${idx}`} 
                className="flex items-center gap-3 px-8 py-4 mx-4 rounded-xl border border-border/50 bg-background/50 backdrop-blur-sm shadow-sm transition-all duration-300 hover:-translate-y-2 hover:border-gold/50 hover:shadow-elevated hover:bg-background cursor-default"
              >
                <div className="grid size-10 place-items-center rounded-lg bg-navy/5 text-navy">
                  <partner.icon className="size-5" />
                </div>
                <span className="font-display font-semibold text-lg text-navy/80">
                  {partner.name}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <LiveFeedTicker />
      <PublicFooter />
      <CommunityPulseDrawer />

      {/* Float animation keyframes */}
      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
      `}</style>
    </div>
  );
}
