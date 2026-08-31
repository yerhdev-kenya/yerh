import { cn } from "@/lib/utils";

export function ProgressBar({ value, tone = "navy" }: { value: number; tone?: "navy" | "gold" }) {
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
