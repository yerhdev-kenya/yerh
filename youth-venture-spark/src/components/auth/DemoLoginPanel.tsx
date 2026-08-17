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
    <div className={compact ? "mt-4 pt-4 border-t border-border" : "mt-8 pt-6 border-t-2 border-border/60"}>
      <div className="bg-navy/5 p-4 rounded-xl border border-navy/10">
        <p className="text-sm text-center text-navy font-bold mb-4">
          Quick Demo Access (Bypass Security)
        </p>
        <div className="grid grid-cols-2 gap-3">
          {DEMO_ROLES.map(({ role, label }) => (
            <Button
              key={role}
              type="button"
              onClick={() => onDemo(role)}
              className="bg-navy hover:bg-navy/90 text-white font-bold h-10 shadow-sm"
              disabled={submitting}
            >
              {label}
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}
