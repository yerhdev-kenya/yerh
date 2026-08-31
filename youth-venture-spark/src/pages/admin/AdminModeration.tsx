import { AppShell } from "@/components/layout/AppShell";
import { Pill, EmptyHint } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useModerationQueue, useResolveModerationReport } from "@/hooks/useNetworking";
import { Flag, CheckCircle2, XCircle } from "lucide-react";
import { toast } from "sonner";

export default function AdminModeration() {
  const { data: reports = [], isLoading } = useModerationQueue();
  const resolve = useResolveModerationReport();

  const act = async (id: string, status: "action_taken" | "dismissed" | "reviewed") => {
    try {
      await resolve.mutateAsync({ id, status });
      toast.success(
        status === "action_taken"
          ? "Action taken"
          : status === "dismissed"
            ? "Dismissed"
            : "Marked reviewed",
      );
    } catch (err) {
      toast.error("Couldn't update report", { description: (err as Error).message });
    }
  };

  return (
    <AppShell
      title="Admin · Moderation"
      subtitle="User-reported content across forums, marketplace listings and profiles."
    >
      {isLoading && <Skeleton className="h-64 rounded-xl" />}

      {!isLoading && reports.length === 0 && (
        <EmptyHint>
          <Flag className="mx-auto mb-2 size-6 text-muted-foreground" /> No reports have been filed.
        </EmptyHint>
      )}

      {!isLoading && reports.length > 0 && (
        <div className="space-y-3">
          {reports.map((r) => (
            <div key={r.id} className="card-soft p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <Pill tone="warning">{r.entity_type.replace(/_/g, " ")}</Pill>
                    <Pill
                      tone={
                        r.status === "pending"
                          ? "warning"
                          : r.status === "action_taken"
                            ? "danger"
                            : r.status === "dismissed"
                              ? "default"
                              : "success"
                      }
                    >
                      {r.status.replace(/_/g, " ")}
                    </Pill>
                  </div>
                  <p className="mt-2 text-sm text-navy">{r.reason}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Reported by {r.profiles?.full_name ?? "a user"} ·{" "}
                    {new Date(r.created_at).toLocaleString()}
                  </p>
                </div>
                {r.status === "pending" && (
                  <div className="flex gap-1">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => act(r.id, "action_taken")}
                      disabled={resolve.isPending}
                    >
                      <CheckCircle2 className="size-4 text-emerald-600" /> Take action
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => act(r.id, "dismissed")}
                      disabled={resolve.isPending}
                    >
                      <XCircle className="size-4 text-muted-foreground" /> Dismiss
                    </Button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </AppShell>
  );
}
