import { Link } from "react-router-dom";
import { ScrollReveal } from "@/components/yerh/ScrollReveal";
import { DynamicActionButton } from "@/components/shared/DynamicActionButton";
import { Globe, Lightbulb, ArrowRight } from "lucide-react";

export function AboutPlatformSection() {
  return (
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

        {/* Right Side */}
        <div>
          <ScrollReveal direction="left" distance="60px">
            <h2 className="font-display text-3xl font-bold tracking-tight text-navy md:text-5xl">
              What is YERH?
            </h2>
            <p className="mt-6 text-lg text-muted-foreground leading-relaxed">
              We empower young African entrepreneurs with world-class education, dedicated
              mentorship, and real investment opportunities. We don't just teach entrepreneurship;
              we help build it in the real world.
            </p>
          </ScrollReveal>

          <div className="grid sm:grid-cols-2 gap-6 mb-12">
            <ScrollReveal delay={150} direction="up" distance="40px">
              <div className="bg-navy text-white flex flex-col items-center text-center px-6 pt-10 pb-8 rounded-t-[100px] rounded-b-3xl shadow-elevated h-full group transition-transform hover:-translate-y-2 cursor-default border border-navy-foreground/10">
                <div className="grid size-16 place-items-center rounded-full bg-white/10 text-gold mb-6 border border-white/20 shadow-inner group-hover:bg-gold group-hover:text-navy transition-colors">
                  <Globe className="size-8" />
                </div>
                <h3 className="font-display text-xl font-bold mb-4">Background</h3>
                <p className="text-sm text-white/80 leading-relaxed">
                  Bridging the gap between brilliant ideas and market-ready enterprises for millions
                  of African youth.
                </p>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={300} direction="up" distance="40px">
              <div className="bg-navy text-white flex flex-col items-center text-center px-6 pt-10 pb-8 rounded-t-[100px] rounded-b-3xl shadow-elevated h-full group transition-transform hover:-translate-y-2 cursor-default border border-navy-foreground/10">
                <div className="grid size-16 place-items-center rounded-full bg-white/10 text-gold mb-6 border border-white/20 shadow-inner group-hover:bg-gold group-hover:text-navy transition-colors">
                  <Lightbulb className="size-8" />
                </div>
                <h3 className="font-display text-xl font-bold mb-4">Mission Statement</h3>
                <p className="text-sm text-white/80 leading-relaxed">
                  To democratize access to world-class entrepreneurial education, transforming
                  potential into investable ventures.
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
  );
}
