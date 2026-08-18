import { useMemo, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Pill, EmptyHint } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useApprovalQueue, useSetApproval, type ApprovalEntityType } from "@/hooks/useAdmin";
import { CheckCircle2, XCircle, RotateCcw, ClipboardCheck } from "lucide-react";
import { toast } from "sonner";

const ENTITY_LABEL: Record<ApprovalEntityType, string> = {
  venture: "Venture",
  marketplace_listing: "Marketplace listing",
  mentor_profile: "Mentor profile",
  complementor_profile: "Complementor profile",
  opportunity: "Opportunity",
  course: "Course",
  event: "Event",
};

const FILTERS: ("All" | "pending" | "approved" | "rejected")[] = [
  "All",
  "pending",
  "approved",
  "rejected",
];

export default function AdminApprovals() {
  const { data: items = [], isLoading } = useApprovalQueue();
  const setApproval = useSetApproval();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("pending");
  const [typeFilter, setTypeFilter] = useState<"All" | ApprovalEntityType>("All");

  const filtered = useMemo(
    () =>
      items.filter(
        (i) =>
          (filter === "All" || i.status === filter) &&
          (typeFilter === "All" || i.entityType === typeFilter),
      ),
    [items, filter, typeFilter],
  );

  const decide = async (
    entityType: ApprovalEntityType,
    id: string,
    status: "approved" | "rejected" | "revision_requested" | "pending",
  ) => {
    try {
      await setApproval.mutateAsync({ entityType, id, status });
      toast.success(
        status === "approved"
          ? "Approved"
          : status === "rejected"
            ? "Rejected"
            : "Sent back for revision",
      );
    } catch (err) {
      toast.error("Couldn't update", { description: (err as Error).message });
    }
  };

  return (
    <AppShell
      title="Admin · Approvals"
      subtitle="Every submission awaiting review — ventures, listings, mentors, complementors, opportunities, courses and events — in one queue."
    >
      <div className="card-soft mb-6 flex flex-wrap items-center gap-2 p-3">
        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-full border px-3 py-1 text-xs capitalize transition ${filter === f ? "border-gold bg-gold/15 text-navy" : "border-border text-muted-foreground hover:border-navy/30"}`}
            >
              {f}
            </button>
          ))}
        </div>
        <div className="ml-auto">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as typeof typeFilter)}
            className="h-8 rounded-md border border-input bg-background px-2 text-xs"
          >
            <option value="All">All types</option>
            {Object.entries(ENTITY_LABEL).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </div>
      </div>

      {isLoading && <Skeleton className="h-96 rounded-xl" />}

      {!isLoading && filtered.length === 0 && (
        <EmptyHint>
          <ClipboardCheck className="mx-auto mb-2 size-6 text-muted-foreground" />
          Nothing here right now.
        </EmptyHint>
      )}

      {!isLoading && filtered.length > 0 && (
        <div className="card-soft overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-4 py-3 text-left">Submission</th>
                <th className="px-4 py-3 text-left">Type</th>
                <th className="px-4 py-3 text-left">Submitted by</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-left">Submitted</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((item) => (
                <tr key={`${item.entityType}-${item.id}`} className="hover:bg-muted/30">
                  <td className="px-4 py-3 font-medium text-navy">{item.title}</td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {ENTITY_LABEL[item.entityType]}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{item.ownerName ?? "—"}</td>
                  <td className="px-4 py-3">
                    <Pill
                      tone={
                        item.status === "approved"
                          ? "success"
                          : item.status === "rejected"
                            ? "danger"
                            : "warning"
                      }
                    >
                      {item.status}
                    </Pill>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {new Date(item.submittedAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      {item.status !== "approved" && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => decide(item.entityType, item.id, "approved")}
                          disabled={setApproval.isPending}
                          title="Approve"
                        >
                          <CheckCircle2 className="size-4 text-emerald-600" />
                        </Button>
                      )}
                      {item.status !== "rejected" && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => decide(item.entityType, item.id, "rejected")}
                          disabled={setApproval.isPending}
                          title="Reject"
                        >
                          <XCircle className="size-4 text-rose-500" />
                        </Button>
                      )}
                      {item.status !== "pending" && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => decide(item.entityType, item.id, "pending")}
                          disabled={setApproval.isPending}
                          title="Reset to pending"
                        >
                          <RotateCcw className="size-4 text-muted-foreground" />
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AppShell>
  );
}
