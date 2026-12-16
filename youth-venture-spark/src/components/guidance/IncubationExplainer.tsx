import { useState } from "react";
import { Pill } from "@/components/shared";
import {
  Rocket,
  CheckCircle2,
  Lock,
  Layers,
  Sparkles,
  HelpCircle,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

export function IncubationExplainer() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="card-soft mb-8 overflow-hidden border border-gold/30 bg-gradient-to-r from-gold/10 via-background to-background p-4 sm:p-5">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="grid size-9 place-items-center rounded-xl bg-gold/20 text-navy">
            <Sparkles className="size-4 text-navy" />
          </div>
          <div>
            <h3 className="font-display text-base font-bold text-navy">
              How the Incubation Pathway Works
            </h3>
            <p className="text-xs text-muted-foreground">
              A structured 8-stage venture development journey guided by your dedicated mentor.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs font-semibold text-navy hover:bg-muted transition"
        >
          {isOpen ? (
            <>
              Hide Guide <ChevronUp className="size-3.5" />
            </>
          ) : (
            <>
              Learn More <ChevronDown className="size-3.5" />
            </>
          )}
        </button>
      </div>

      {isOpen && (
        <div className="mt-5 grid gap-3 pt-4 border-t border-border/40 sm:grid-cols-4 text-xs">
          <div className="space-y-1.5 rounded-lg border bg-surface p-3">
            <div className="font-bold text-navy flex items-center gap-1.5">
              <span className="grid size-5 place-items-center rounded-full bg-gold/20 text-[10px] text-navy font-bold">
                1
              </span>
              Sequential Stages
            </div>
            <p className="text-muted-foreground leading-relaxed">
              Work through 8 core stages from Problem Validation to Investor Readiness. Each stage
              builds directly on the previous.
            </p>
          </div>

          <div className="space-y-1.5 rounded-lg border bg-surface p-3">
            <div className="font-bold text-navy flex items-center gap-1.5">
              <span className="grid size-5 place-items-center rounded-full bg-gold/20 text-[10px] text-navy font-bold">
                2
              </span>
              Templates & Checklist
            </div>
            <p className="text-muted-foreground leading-relaxed">
              Download proven spreadsheets, guides, and toolkits for the stage. Complete all
              required checklist items before submitting.
            </p>
          </div>

          <div className="space-y-1.5 rounded-lg border bg-surface p-3">
            <div className="font-bold text-navy flex items-center gap-1.5">
              <span className="grid size-5 place-items-center rounded-full bg-gold/20 text-[10px] text-navy font-bold">
                3
              </span>
              Mentor Validation
            </div>
            <p className="text-muted-foreground leading-relaxed">
              Your assigned mentor reviews your deliverable artifacts. When approved, the next stage
              unlocks automatically.
            </p>
          </div>

          <div className="space-y-1.5 rounded-lg border bg-surface p-3">
            <div className="font-bold text-navy flex items-center gap-1.5">
              <span className="grid size-5 place-items-center rounded-full bg-gold/20 text-[10px] text-navy font-bold">
                4
              </span>
              Demo Day & Funding
            </div>
            <p className="text-muted-foreground leading-relaxed">
              Founders completing all 8 stages pitch at Demo Day to prospective investors, ecosystem
              partners, and grant providers.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
