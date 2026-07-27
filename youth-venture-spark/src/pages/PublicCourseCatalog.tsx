import { useState } from "react";
import { Link } from "react-router-dom";
import { PublicNav, PublicFooter } from "@/components/yerh/PublicChrome";
import { ScrollReveal } from "@/components/yerh/ScrollReveal";
import { DynamicActionButton, Pill } from "@/components/yerh/ui-bits";
import { Logo } from "@/components/yerh/Logo";
import { CURRICULUM, CurriculumSection } from "@/app/curriculum-data";
import { BookOpen, CheckCircle2, ChevronRight, Lock, Unlock, PlayCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export default function PublicCourseCatalog() {
  const [activeTab, setActiveTab] = useState<number>(0);
  const activeSection: CurriculumSection = CURRICULUM[activeTab];

  return (
    <div className="min-h-screen flex flex-col bg-background selection:bg-gold/20 selection:text-navy">
      <PublicNav />

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 lg:pt-40 lg:pb-28 overflow-hidden bg-navy text-white">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=2071&auto=format&fit=crop')] bg-cover bg-center opacity-10 mix-blend-overlay" />
        <div className="absolute -top-32 -right-32 size-[500px] rounded-full bg-gold/15 blur-[100px]" />
        
        <div className="relative mx-auto max-w-7xl px-4 lg:px-8">
          <ScrollReveal>
            <div className="flex justify-center mb-10">
              <Link to="/" className="inline-block transition-transform duration-500 hover:scale-150">
                <Logo size={150} withWordmark={false} />
              </Link>
            </div>
            <h1 className="text-center font-display text-2xl font-bold tracking-tight md:text-4xl max-w-4xl mx-auto leading-relaxed">
              Explore our comprehensive 40-module learning path. From validating your first idea to securing venture capital, we provide the exact blueprint needed to succeed in the African market.
            </h1>
            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/register">
                <DynamicActionButton className="px-8 py-6 text-base font-semibold shadow-[0_0_25px_rgba(212,175,55,0.3)] hover:shadow-[0_0_35px_rgba(212,175,55,0.5)]">
                  Join the Hub Today
                  <ChevronRight className="ml-2 size-5" />
                </DynamicActionButton>
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Curriculum Section */}
      <section className="py-20 lg:py-28 flex-1">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          
          {/* Tab Navigation */}
          <ScrollReveal>
            <div className="flex flex-col md:flex-row justify-center gap-4 mb-16">
              {CURRICULUM.map((section, index) => (
                <button
                  key={index}
                  onClick={() => setActiveTab(index)}
                  className={cn(
                    "relative flex items-center justify-center gap-3 px-8 py-5 rounded-2xl transition-all duration-300 font-display font-bold text-lg md:w-[360px] overflow-hidden group",
                    activeTab === index 
                      ? "bg-navy text-white shadow-xl scale-105" 
                      : "bg-surface text-navy hover:bg-navy/5 border border-border"
                  )}
                >
                  {section.isPremium ? <Lock className="size-5 text-gold" /> : <Unlock className="size-5 text-gold" />}
                  <span className="relative z-10">{section.isPremium ? "Advanced Paid" : "Free Foundation"}</span>
                  {activeTab === index && (
                    <div className="absolute inset-0 bg-gradient-to-r from-gold/0 via-gold/10 to-gold/0 animate-shimmer" />
                  )}
                </button>
              ))}
            </div>
          </ScrollReveal>

          {/* Tab Content */}
          <div className="max-w-5xl mx-auto">
            <ScrollReveal key={activeTab}>
              <div className="text-center mb-12">
                <h2 className="font-display text-3xl font-bold text-navy mb-4">
                  {activeSection.title}
                </h2>
                <p className="text-muted-foreground text-lg leading-relaxed max-w-3xl mx-auto">
                  {activeSection.description}
                </p>
              </div>

              <div className="space-y-12">
                {activeSection.phases.map((phase, pIndex) => (
                  <div key={pIndex} className="bg-white rounded-3xl border border-border p-6 md:p-10 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex items-center gap-4 mb-8">
                      <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-gold/15 text-navy font-bold text-xl">
                        {pIndex + 1 + (activeTab * 4)}
                      </div>
                      <h3 className="font-display text-2xl font-bold text-navy">
                        {phase.title.split(': ')[1] || phase.title}
                      </h3>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      {phase.modules.map((mod) => (
                        <div key={mod.id} className="group relative bg-surface rounded-2xl p-5 border border-border hover:border-gold/30 hover:bg-gold/5 transition-colors">
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gold mb-2">
                                <PlayCircle className="size-3.5" /> Module {mod.id}
                              </div>
                              <h4 className="font-semibold text-navy mb-2 leading-tight">
                                {mod.title}
                              </h4>
                              <p className="text-sm text-muted-foreground leading-relaxed">
                                {mod.description}
                              </p>
                            </div>
                            {activeSection.isPremium && (
                              <Lock className="size-4 text-muted-foreground/30 shrink-0" />
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </ScrollReveal>
          </div>

          <ScrollReveal delay={200}>
            <div className="mt-20 text-center bg-navy rounded-3xl p-10 md:p-16 relative overflow-hidden">
              <div className="absolute top-0 right-0 size-64 bg-gold/10 rounded-full blur-[80px]" />
              <div className="relative z-10">
                <BookOpen className="size-12 text-gold mx-auto mb-6" />
                <h2 className="font-display text-3xl font-bold text-white mb-4">Ready to start your journey?</h2>
                <p className="text-white/80 mb-8 max-w-xl mx-auto text-lg">
                  Join thousands of young entrepreneurs building the future of Africa. Sign up now to access the Free Foundation curriculum instantly.
                </p>
                <Link to="/register">
                  <DynamicActionButton className="px-10 py-5 text-base font-bold">
                    Create Free Account
                  </DynamicActionButton>
                </Link>
              </div>
            </div>
          </ScrollReveal>

        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
