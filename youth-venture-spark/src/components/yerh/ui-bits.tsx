import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export function StatCard({
  label,
  value,
  hint,
  icon,
  accent,
}: {
  label: string;
  value: ReactNode;
  hint?: string;
  icon?: ReactNode;
  accent?: boolean;
}) {
  return (
    <div className={cn("card-soft p-5", accent && "ring-1 ring-gold/40")}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {label}
          </div>
          <div className="mt-2 font-display text-3xl font-bold text-navy">{value}</div>
          {hint && <div className="mt-1 text-xs text-muted-foreground">{hint}</div>}
        </div>
        {icon && (
          <div className="grid size-10 place-items-center rounded-md bg-accent text-navy">
            {icon}
          </div>
        )}
      </div>
    </div>
  );
}

export function SectionTitle({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4">
      <div>
        <h2 className="font-display text-lg font-semibold text-navy">{title}</h2>
        {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function Pill({
  children,
  tone = "default",
}: {
  children: ReactNode;
  tone?: "default" | "gold" | "navy" | "success" | "warning" | "danger";
}) {
  const tones = {
    default: "bg-muted text-foreground",
    gold: "bg-gold/15 text-gold-foreground",
    navy: "bg-navy text-navy-foreground",
    success: "bg-emerald-100 text-emerald-800",
    warning: "bg-amber-100 text-amber-800",
    danger: "bg-rose-100 text-rose-800",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        tones[tone],
      )}
    >
      {children}
    </span>
  );
}

export function Progress({ value, tone = "navy" }: { value: number; tone?: "navy" | "gold" }) {
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
      <div
        className={cn(
          "h-full rounded-full transition-all",
          tone === "gold" ? "bg-gold" : "bg-navy",
        )}
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  );
}

export function EmptyHint({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-lg border border-dashed border-border bg-muted/30 p-6 text-center text-sm text-muted-foreground">
      {children}
    </div>
  );
}

export function PremiumCard({ children, className, onClick }: { children: ReactNode; className?: string; onClick?: () => void }) {
  return (
    <div 
      onClick={onClick}
      className={cn(
        "card-soft group relative overflow-hidden transition-all duration-300 hover:shadow-elevated hover:-translate-y-1",
        onClick && "cursor-pointer",
        className
      )}
    >
      {children}
    </div>
  );
}

export function DynamicActionButton({ children, loading, className, variant = "default", ...props }: { children: ReactNode; loading?: boolean; className?: string; variant?: "default" | "outline" } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const baseClasses = variant === "default" 
    ? "bg-gold text-gold-foreground hover:bg-gold/90 shadow-elevated transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5" 
    : "border-navy/20 text-navy hover:bg-navy/5 transition-all duration-300";
    
  return (
    <Button 
      variant={variant}
      className={cn(baseClasses, className)} 
      disabled={loading || props.disabled}
      {...props}
    >
      {loading && <Loader2 className="mr-2 size-4 animate-spin" />}
      {children}
    </Button>
  );
}

export function FilterPillGroup({ options, selected, onChange }: { options: string[]; selected: string[]; onChange: (selected: string[]) => void }) {
  const toggle = (opt: string) => {
    if (selected.includes(opt)) onChange(selected.filter(s => s !== opt));
    else onChange([...selected, opt]);
  };
  return (
    <div className="flex flex-wrap gap-2">
      {options.map(opt => {
        const isActive = selected.includes(opt);
        return (
          <button
            key={opt}
            onClick={() => toggle(opt)}
            className={cn(
              "inline-flex items-center rounded-full px-3 py-1 text-xs font-medium transition-colors",
              isActive ? "bg-navy text-navy-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80"
            )}
          >
            {opt}
          </button>
        );
      })}
    </div>
  );
}

export function ContentTabList({ tabs, activeTab, onChange }: { tabs: { id: string; label: string }[]; activeTab: string; onChange: (id: string) => void }) {
  return (
    <div className="flex items-center gap-6 border-b border-border">
      {tabs.map(tab => (
        <button
          key={tab.id}
          onClick={() => onChange(tab.id)}
          className={cn(
            "relative pb-3 text-sm font-medium transition-colors",
            activeTab === tab.id ? "text-navy" : "text-muted-foreground hover:text-navy/80"
          )}
        >
          {tab.label}
          {activeTab === tab.id && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 rounded-t-full bg-gold" />
          )}
        </button>
      ))}
    </div>
  );
}
