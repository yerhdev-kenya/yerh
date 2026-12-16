import { useState } from "react";
import { Pill } from "@/components/shared";
import {
  Compass,
  CheckCircle2,
  Users,
  Target,
  MessageSquare,
  X,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

export function MentorGuidanceCard() {
  const [dismissed, setDismissed] = useState(() => {
    return localStorage.getItem("yerh_mentor_guidance_dismissed") === "true";
  });
  const [isCollapsed, setIsCollapsed] = useState(false);

  if (dismissed) return null;

  return (
    <div className="card-soft mb-8 overflow-hidden border-2 border-navy/20 bg-gradient-to-br from-navy/5 via-background to-background p-5 shadow-sm">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="grid size-10 place-items-center rounded-xl bg-navy text-gold shadow-sm">
            <Compass className="size-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-display text-lg font-bold text-navy">
                Mentor Getting-Started Guide
              </h2>
              <Pill tone="navy">Welcome</Pill>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Three essential workflows to guide and validate your mentees effectively.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="rounded p-1.5 text-muted-foreground hover:bg-muted"
            title={isCollapsed ? "Expand Guide" : "Collapse Guide"}
          >
            {isCollapsed ? <ChevronDown className="size-4" /> : <ChevronUp className="size-4" />}
          </button>
          <button
            type="button"
            onClick={() => {
              setDismissed(true);
              localStorage.setItem("yerh_mentor_guidance_dismissed", "true");
            }}
            className="rounded p-1.5 text-muted-foreground hover:bg-muted"
            title="Dismiss Guide"
          >
            <X className="size-4" />
          </button>
        </div>
      </div>

      {!isCollapsed && (
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-border/70 bg-surface p-4">
            <div className="flex items-center gap-2 text-navy font-bold text-sm">
              <div className="grid size-6 place-items-center rounded bg-gold/15 text-navy text-xs">
                1
              </div>
              <span>Matchmaking Requests</span>
            </div>
            <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
              Review entrepreneur requests in the <strong>Requests</strong> tab. Accept matches that
              align with your industry expertise and availability.
            </p>
          </div>

          <div className="rounded-xl border border-border/70 bg-surface p-4">
            <div className="flex items-center gap-2 text-navy font-bold text-sm">
              <div className="grid size-6 place-items-center rounded bg-gold/15 text-navy text-xs">
                2
              </div>
              <span>Validate Stage Milestones</span>
            </div>
            <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
              When mentees submit deliverables, review them in the <strong>Milestones</strong> tab.
              Approve quality work to unlock their next stage or request revisions.
            </p>
          </div>

          <div className="rounded-xl border border-border/70 bg-surface p-4">
            <div className="flex items-center gap-2 text-navy font-bold text-sm">
              <div className="grid size-6 place-items-center rounded bg-gold/15 text-navy text-xs">
                3
              </div>
              <span>1:1 Sessions & Workspace</span>
            </div>
            <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
              Use the <strong>Mentorship Workspace</strong> to schedule meeting links, log
              discussion notes, and exchange private strategic guidance.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
