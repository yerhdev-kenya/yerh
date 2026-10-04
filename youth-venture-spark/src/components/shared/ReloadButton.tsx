import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { RotateCw } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export interface ReloadButtonProps {
  queryKeys?: (string | readonly any[])[];
  onReload?: () => Promise<void> | void;
  label?: string;
  className?: string;
  variant?: "outline" | "ghost" | "default" | "secondary";
  size?: "default" | "sm" | "lg" | "icon";
  showLabel?: boolean;
}

export function ReloadButton({
  queryKeys,
  onReload,
  label = "Refresh",
  className,
  variant = "outline",
  size = "sm",
  showLabel = false,
}: ReloadButtonProps) {
  const [isReloading, setIsReloading] = useState(false);
  const queryClient = useQueryClient();

  const handleReload = async () => {
    if (isReloading) return;
    setIsReloading(true);
    const start = Date.now();

    try {
      if (queryKeys && queryKeys.length > 0) {
        await Promise.all(
          queryKeys.map((key) =>
            queryClient.invalidateQueries({
              queryKey: Array.isArray(key) ? key : [key],
            }),
          ),
        );
      } else {
        await queryClient.invalidateQueries();
      }

      if (onReload) {
        await onReload();
      }

      // Smooth visual feedback minimum 500ms
      const elapsed = Date.now() - start;
      if (elapsed < 500) {
        await new Promise((resolve) => setTimeout(resolve, 500 - elapsed));
      }

      toast.success("Data refreshed");
    } catch (err: any) {
      toast.error("Failed to refresh", { description: err.message });
    } finally {
      setIsReloading(false);
    }
  };

  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      onClick={handleReload}
      disabled={isReloading}
      title={label}
      aria-label={label}
      className={cn("gap-1.5 transition-all", className)}
    >
      <RotateCw
        className={cn(
          "size-3.5 shrink-0 transition-transform",
          isReloading && "animate-spin text-gold",
        )}
      />
      {showLabel && <span>{isReloading ? "Refreshing..." : label}</span>}
    </Button>
  );
}
