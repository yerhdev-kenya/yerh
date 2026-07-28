import { Button } from "@/components/ui/button";
import type { UserRole } from "@/app/auth-context";

interface DemoLoginPanelProps {
  onDemo: (role: UserRole) => void;
  submitting: boolean;
  compact?: boolean;
}

const DEMO_ROLES: { role: UserRole; label: string }[] = [
  { role: "entrepreneur", label: "Youth" },
  { role: "mentor", label: "Mentor" },
  { role: "complementor", label: "Partner/Investor" },
  { role: "admin", label: "Admin" },
];

export function DemoLoginPanel({ onDemo, submitting, compact = false }: DemoLoginPanelProps) {
  return (
    <div className={compact ? "mt-4 pt-4 border-t border-border" : "mt-6 pt-4 border-t border-border"}>
      <p className="text-[10px] text-center text-muted-foreground font-semibold uppercase tracking-wider mb-3">
        Or Quick Demo Login
      </p>
      <div className="grid grid-cols-2 gap-2">
        {DEMO_ROLES.map(({ role, label }) => (
          <Button
            key={role}
            type="button"
            variant="outline"
            onClick={() => onDemo(role)}
            className={compact ? "text-xs h-8" : "text-xs h-9"}
            disabled={submitting}
          >
            {label}
          </Button>
        ))}
      </div>
    </div>
  );
}
