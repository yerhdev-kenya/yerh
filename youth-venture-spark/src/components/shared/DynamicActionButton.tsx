import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";
import { Button, type ButtonProps } from "@/components/ui/button";

export function DynamicActionButton({
  children,
  loading,
  className,
  variant = "default",
  ...props
}: {
  children: ReactNode;
  loading?: boolean;
  className?: string;
  variant?: "default" | "outline";
} & Omit<ButtonProps, "variant">) {
  const baseClasses =
    variant === "default"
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
