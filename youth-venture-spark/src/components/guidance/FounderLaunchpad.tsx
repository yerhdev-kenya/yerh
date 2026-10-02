import { useState } from "react";
import { Link } from "react-router-dom";
import { Progress, Pill } from "@/components/shared";
import { Button } from "@/components/ui/button";
import {
  Rocket,
  CheckCircle2,
  Circle,
  ChevronDown,
  ChevronUp,
  X,
  UserCheck,
  Building2,
  Compass,
  FileText,
  ArrowRight,
} from "lucide-react";

interface LaunchpadProps {
  profileCompleted: boolean;
  hasVentures: boolean;
  hasIncubationMatch: boolean;
  hasExploredResources?: boolean;
}

export function FounderLaunchpad({
  profileCompleted,
  hasVentures,
  hasIncubationMatch,
  hasExploredResources = false,
}: LaunchpadProps) {
  const [dismissed, setDismissed] = useState(() => {
    return localStorage.getItem("yerh_launchpad_dismissed") === "true";
  });
  const [isCollapsed, setIsCollapsed] = useState(false);

  const steps = [
    {
      id: "profile",
      title: "Complete your profile & focus areas",
      description: "Set your industry interests and goals so mentors and opportunities find you.",
      completed: profileCompleted,
      actionText: "Edit profile",
      link: "/profile",
      icon: <UserCheck className="size-4 text-gold" />,
    },
    {
      id: "venture",
      title: "List your venture",
      description: "Add your business or startup idea to activate tracking and showcase your venture.",
      completed: hasVentures,
      actionText: "Register venture",
      link: "/projects",
      icon: <Building2 className="size-4 text-gold" />,
    },
    {
      id: "incubation",
      title: "Join Virtual Incubation & Match a Mentor",
      description: "Work 1:1 with an industry expert across 8 structured milestones.",
      completed: hasIncubationMatch,
      actionText: "Find mentor",
      link: "/mentorship",
      icon: <Compass className="size-4 text-gold" />,
    },
    {
      id: "resources",
      title: "Browse templates & toolkits in Resource Library",
      description: "Download verified financial models, pitch deck templates, and legal guides.",
      completed: hasExploredResources,
      actionText: "Explore library",
      link: "/resources",
      icon: <FileText className="size-4 text-gold" />,
    },
  ];

  const completedCount = steps.filter((s) => s.completed).length;
  const progressPct = Math.round((completedCount / steps.length) * 100);

  if (dismissed) return null;

  return (
    <div className="card-soft mb-8 overflow-hidden border-2 border-gold/40 bg-gradient-to-br from-gold/10 via-background to-background p-5 shadow-sm transition-all">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="grid size-10 place-items-center rounded-xl bg-gold text-navy shadow-sm">
            <Rocket className="size-5 fill-navy text-navy" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-display text-lg font-bold text-navy">
                Founder Launchpad
              </h2>
              <Pill tone={progressPct === 100 ? "success" : "gold"}>
                {completedCount} of {steps.length} completed
              </Pill>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Follow these recommended milestones to accelerate your venture on YERH.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="rounded p-1.5 text-muted-foreground hover:bg-muted"
            title={isCollapsed ? "Expand Launchpad" : "Collapse Launchpad"}
          >
            {isCollapsed ? <ChevronDown className="size-4" /> : <ChevronUp className="size-4" />}
          </button>
          <button
            type="button"
            onClick={() => {
              setDismissed(true);
              localStorage.setItem("yerh_launchpad_dismissed", "true");
            }}
            className="rounded p-1.5 text-muted-foreground hover:bg-muted"
            title="Dismiss Launchpad"
          >
            <X className="size-4" />
          </button>
        </div>
      </div>

      <div className="mt-4">
        <Progress value={progressPct} tone="gold" className="h-2" />
      </div>

      {!isCollapsed && (
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {steps.map((step) => (
            <div
              key={step.id}
              className={`flex flex-col justify-between rounded-xl border p-4 transition-all ${
                step.completed
                  ? "border-emerald-200 bg-emerald-50/20"
                  : "border-border/80 bg-surface hover:border-gold/50"
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="grid size-7 place-items-center rounded bg-gold/15">
                      {step.icon}
                    </div>
                    <h3 className="text-sm font-bold text-navy leading-snug">{step.title}</h3>
                  </div>
                  {step.completed ? (
                    <CheckCircle2 className="size-5 shrink-0 text-emerald-600" />
                  ) : (
                    <Circle className="size-5 shrink-0 text-muted-foreground/40" />
                  )}
                </div>
                <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
                  {step.description}
                </p>
              </div>

              <div className="mt-4 pt-2 border-t border-border/40 flex justify-end">
                <Link
                  to={step.link}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-navy hover:text-gold transition-colors"
                >
                  {step.actionText} <ArrowRight className="size-3" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
