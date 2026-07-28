import { Link } from "react-router-dom";
import { ScrollReveal } from "@/components/yerh/ScrollReveal";
import { DynamicActionButton } from "@/components/shared/DynamicActionButton";
import { ArrowRight } from "lucide-react";

export function CtaBannerSection() {
  return (
    <ScrollReveal>
      <section className="relative overflow-hidden bg-gradient-to-br from-navy via-navy to-[#0a1628] text-navy-foreground">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5" />
        <div className="relative mx-auto max-w-5xl px-4 py-24 text-center lg:px-8">
          <h2 className="mt-6 font-display text-3xl font-bold md:text-5xl">
            Your enterprise. Our ecosystem.
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-navy-foreground/75 text-lg">
            Join thousands of young entrepreneurs learning, building and trading on YERH.
            The next generation of African founders starts here.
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
  );
}
