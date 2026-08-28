import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { DynamicActionButton } from "@/components/shared/DynamicActionButton";
import { ArrowRight, Lightbulb, GraduationCap, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { usePageHeroImages } from "@/hooks/useSiteContent";
import { HeroMedia } from "@/components/shared/HeroMedia";

export default function PreAccelerator() {
  const heroes = usePageHeroImages();
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero */}
      <section className="relative w-full bg-white overflow-hidden py-24 lg:py-32">
        <div className="mx-auto max-w-[1440px] px-4 lg:px-8 grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h1 className="font-display text-5xl font-extrabold leading-[1.1] tracking-tight text-navy sm:text-6xl mb-8 mt-6">
              From raw idea to validated business.
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed font-medium mb-10 max-w-xl">
              Don't have a product yet? No problem. Our Pre-Accelerator program helps aspiring youth
              entrepreneurs validate their ideas, build their MVP, and prepare for market entry.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link to="/register">
                <DynamicActionButton
                  size="lg"
                  className="h-14 px-8 text-lg font-bold rounded-full bg-navy text-white hover:bg-navy/90 shadow-lg"
                >
                  Join the Next Intake
                </DynamicActionButton>
              </Link>
            </div>
          </div>
          <div className="relative">
            <div className="aspect-square w-full max-w-md mx-auto rounded-full bg-gold/10 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -z-10 blur-3xl" />
            <HeroMedia
              src={heroes.pre_accelerator}
              alt="Students collaborating"
              className="rounded-[2rem] shadow-2xl object-cover w-full aspect-[4/3]"
            />
          </div>
        </div>
      </section>

      {/* Program Details */}
      <section className="py-24 bg-surface border-y border-border/50">
        <div className="mx-auto max-w-[1440px] px-4 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-display text-4xl font-bold text-navy mb-4">
              The Foundation of Success
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              We equip you with the essential skills to launch your entrepreneurial journey.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-border/50">
              <div className="size-14 rounded-full bg-gold/20 text-gold flex items-center justify-center mb-6">
                <Lightbulb size={28} />
              </div>
              <h3 className="font-display text-2xl font-bold text-navy mb-4">Idea Validation</h3>
              <p className="text-muted-foreground leading-relaxed">
                Test your assumptions through rigorous market research and customer discovery. Learn
                how to pivot before you spend capital.
              </p>
            </div>

            <div className="bg-white p-8 rounded-2xl shadow-sm border border-border/50">
              <div className="size-14 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mb-6">
                <GraduationCap size={28} />
              </div>
              <h3 className="font-display text-2xl font-bold text-navy mb-4">Core Curriculum</h3>
              <p className="text-muted-foreground leading-relaxed">
                Access exclusive YERH courses covering Business Modeling, Unit Economics, Pitching,
                and MVP Development.
              </p>
            </div>

            <div className="bg-white p-8 rounded-2xl shadow-sm border border-border/50">
              <div className="size-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mb-6">
                <Users size={28} />
              </div>
              <h3 className="font-display text-2xl font-bold text-navy mb-4">1-on-1 Guidance</h3>
              <p className="text-muted-foreground leading-relaxed">
                Get paired with early-stage mentors who will hold you accountable and guide you
                through the initial hurdles of starting up.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 bg-gray-300 text-navy">
        <div className="mx-auto max-w-[1440px] px-4 lg:px-8 text-center">
          <h2 className="font-display text-4xl font-bold mb-6">
            Turn your passion into a venture.
          </h2>
          <Link to="/register">
            <DynamicActionButton
              size="lg"
              className="h-14 px-10 text-lg font-bold rounded-full bg-navy text-white hover:bg-navy/90 mt-8 shadow-lg"
            >
              Apply Now <ArrowRight className="ml-2 size-5" />
            </DynamicActionButton>
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
