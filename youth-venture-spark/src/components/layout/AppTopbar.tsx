import type { ReactNode } from "react";
import { Menu, Bell } from "lucide-react";
import { Button } from "@/components/ui/button";

interface AppTopbarProps {
  title?: string;
  subtitle?: string;
  actions?: ReactNode;
  onMenuOpen: () => void;
}

export function AppTopbar({ title, subtitle, actions, onMenuOpen }: AppTopbarProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-border bg-background/85 backdrop-blur">
      <div className="flex h-16 items-center gap-4 px-4 lg:px-8">
        <button onClick={onMenuOpen} className="lg:hidden">
          <Menu className="size-5" />
        </button>
        <div className="flex-1">
          {title && (
            <h1 className="font-display text-xl font-semibold tracking-tight text-navy">{title}</h1>
          )}
          {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-2">
          {actions}
          <Button variant="ghost" size="icon">
            <Bell className="size-4" />
          </Button>
        </div>
      </div>
    </header>
  );
}
