import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function PremiumCard({
  children,
  className,
  onClick,
}: {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
}) {
  return (
    <div
      onClick={onClick}
      className={cn(
        "card-soft group relative overflow-hidden transition-all duration-300 hover:shadow-elevated hover:-translate-y-1",
        onClick && "cursor-pointer",
        className,
      )}
    >
      {children}
    </div>
  );
}
