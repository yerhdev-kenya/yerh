import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { SectionTitle } from "./SectionTitle";

export interface NextAction {
  key: string;
  icon: ReactNode;
  title: string;
  description: string;
  /** Navigates to another page. Use `onClick` instead for an in-page action (e.g. opening a form). */
  to?: string;
  onClick?: () => void;
}

/**
 * UX-005: "Dashboards shall provide next actions rather than only static
 * data." Each dashboard computes its own prioritized list from data it
 * already fetches — this just renders it consistently.
 */
export function NextActionsCard({ actions }: { actions: NextAction[] }) {
  if (actions.length === 0) return null;

  return (
    <div className="card-soft mb-6 p-5">
      <SectionTitle title="Next up" subtitle="Where to focus right now." />
      <div className="grid gap-3 sm:grid-cols-2">
        {actions.map((a) => {
          const content = (
            <>
              <div className="grid size-9 shrink-0 place-items-center rounded-md bg-gold/15 text-gold-foreground">
                {a.icon}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-semibold text-navy">{a.title}</div>
                <div className="text-xs text-muted-foreground">{a.description}</div>
              </div>
              <ArrowRight className="mt-1 size-4 shrink-0 text-muted-foreground" />
            </>
          );
          const className =
            "flex items-start gap-3 rounded-lg border border-border p-3 text-left transition hover:border-gold/50 hover:bg-gold/5";
          return a.to ? (
            <Link key={a.key} to={a.to} className={className}>
              {content}
            </Link>
          ) : (
            <button key={a.key} type="button" onClick={a.onClick} className={className}>
              {content}
            </button>
          );
        })}
      </div>
    </div>
  );
}
