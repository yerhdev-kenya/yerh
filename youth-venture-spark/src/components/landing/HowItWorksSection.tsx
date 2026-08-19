import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ScrollReveal } from "@/components/yerh/ScrollReveal";

export function HowItWorksSection() {
  const steps = [
    { num: 1, text: "Apply for our next cohort.", highlight: "Apply" },
    { num: 2, text: "Interview with our admissions team.", highlight: "Interview" },
    { num: 3, text: "Join us at the YERH hub!", highlight: "Join us" },
  ];

  return (
    <section className="py-24 bg-white overflow-hidden border-b border-border/40" id="how">
      <div className="mx-auto max-w-[1440px] px-4 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-16 lg:gap-24 items-center max-w-6xl mx-auto">
          {/* Left Image (Circular) */}
          <ScrollReveal direction="right">
            <div className="relative rounded-full overflow-hidden shadow-2xl size-[350px] lg:size-[450px] bg-muted mx-auto border-8 border-white">
              <img
                src="https://images.unsplash.com/photo-1531123414780-f74242c2b052?w=1000&q=80"
                alt="African students in discussion at university"
                className="w-full h-full object-cover"
              />
            </div>
          </ScrollReveal>

          {/* Right Content */}
          <ScrollReveal direction="left">
            <div className="max-w-md mx-auto lg:mx-0 w-full lg:ml-auto">
              <h2 className="font-display text-4xl font-bold text-navy mb-12">How It Works</h2>

              <div className="space-y-8 mb-12">
                {steps.map((step) => (
                  <div key={step.num} className="flex items-center gap-6">
                    <div className="shrink-0 flex items-center justify-center size-10 rounded-full border-2 border-gold text-navy font-bold text-lg bg-gold/10">
                      {step.num}
                    </div>
                    <p className="font-medium text-navy/80 text-lg">
                      <span className="font-bold text-navy">{step.highlight}</span>{" "}
                      {step.text.replace(step.highlight, "")}
                    </p>
                  </div>
                ))}
              </div>

              <div className="pt-8 border-t border-border/50">
                <p className="text-sm font-bold text-navy mb-4">
                  Are you ready to take the first step?
                </p>
                <Link to="/apply/founder">
                  <Button className="h-12 px-8 bg-gold hover:bg-gold/90 text-navy font-bold rounded-md tracking-wide uppercase">
                    Reserve Your Spot
                  </Button>
                </Link>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
