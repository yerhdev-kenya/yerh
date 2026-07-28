import { JOURNEY_STAGES } from "@/app/mock-data";
import { Sparkles } from "lucide-react";
import { Pill } from "@/components/shared/Pill";
import { SectionTitle } from "@/components/shared/SectionTitle";

interface JourneyStagesTrackerProps {
  currentStageIdx: number;
}

export function JourneyStagesTracker({ currentStageIdx }: JourneyStagesTrackerProps) {
  return (
    <section className="mt-8">
      <SectionTitle
        title="Your entrepreneurial journey"
        subtitle="Track your stage from idea to scale."
      />
      <div className="card-soft p-6">
        <div className="relative grid grid-cols-5 gap-3">
          {JOURNEY_STAGES.map((s, i) => {
            const done = i < currentStageIdx;
            const here = i === currentStageIdx;
            return (
              <div key={s} className="text-center">
                <div
                  className={`mx-auto grid size-10 place-items-center rounded-full font-bold transition ${
                    here
                      ? "bg-gold text-gold-foreground ring-4 ring-gold/30"
                      : done
                        ? "bg-navy text-navy-foreground"
                        : "bg-muted text-muted-foreground"
                  }`}
                >
                  {i + 1}
                </div>
                <div className={`mt-2 text-sm ${here ? "font-semibold text-navy" : done ? "text-navy" : "text-muted-foreground"}`}>
                  {s}
                </div>
              </div>
            );
          })}
          <div className="absolute left-5 right-5 top-5 -z-10 h-0.5 bg-muted" />
        </div>
        <div className="mt-6 rounded-md bg-accent/40 p-4 text-sm text-navy">
          <Sparkles className="mr-2 inline size-4 text-gold" />
          You're in <b>Validation</b>. Next: complete 5 customer interviews and publish your landing page.
        </div>
      </div>
    </section>
  );
}
