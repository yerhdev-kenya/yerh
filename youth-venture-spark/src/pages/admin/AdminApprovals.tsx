import { useMemo, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Pill, EmptyHint, SectionTitle } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useApprovalQueue, useSetApproval, type ApprovalEntityType } from "@/hooks/useAdmin";
import { useRoleApplicationQueue, useDecideRoleApplication } from "@/hooks/useRoleApplications";
import {
  CheckCircle2,
  XCircle,
  RotateCcw,
  ClipboardCheck,
  UserPlus,
  ChevronDown,
} from "lucide-react";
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
      subtitle="Everything awaiting review — people applying to join, plus ventures, listings, mentors, complementors, opportunities, courses and events."
    >
      <RoleApplicationsSection />

      <SectionTitle
        title="Content & profile approvals"
        subtitle="Submissions that need review before they become publicly visible."
      />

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

const ROLE_APPLICATION_LABEL: Record<string, string> = {
  youth_entrepreneur: "Founder / Entrepreneur",
  mentor: "Mentor",
  complementor: "Investor / Partner",
};

/**
 * People applying for a role. Kept as its own section rather than folded into
 * the generic queue above because a reviewer needs to read the applicant's
 * answers to make a decision, and approving here actually grants a platform
 * role (via admin_decide_role_application) rather than publishing content.
 */
function RoleApplicationsSection() {
  const { data: applications = [], isLoading } = useRoleApplicationQueue();
  const decide = useDecideRoleApplication();
  const [expanded, setExpanded] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);

  const visible = showAll ? applications : applications.filter((a) => a.status === "pending");

  const act = async (id: string, decision: "approved" | "rejected") => {
    try {
      await decide.mutateAsync({ id, decision });
      toast.success(
        decision === "approved"
          ? "Approved — their dashboard is now unlocked"
          : "Application rejected",
      );
    } catch (err) {
      toast.error("Couldn't record the decision", { description: (err as Error).message });
    }
  };

  return (
    <section className="mb-10">
      <SectionTitle
        title="Applications to join"
        subtitle="Approving grants the person their role and unlocks their dashboard."
        action={
          <button
            onClick={() => setShowAll((s) => !s)}
            className="text-sm text-navy underline-offset-2 hover:underline"
          >
            {showAll ? "Show pending only" : `Show all (${applications.length})`}
          </button>
        }
      />

      {isLoading && <Skeleton className="h-32 rounded-xl" />}

      {!isLoading && visible.length === 0 && (
        <EmptyHint>
          <UserPlus className="mx-auto mb-2 size-6 text-muted-foreground" />
          {showAll ? "No applications yet." : "No applications waiting for review."}
        </EmptyHint>
      )}

      {!isLoading && visible.length > 0 && (
        <div className="space-y-2">
          {visible.map((app) => {
            const answers = (app.answers ?? {}) as Record<string, string>;
            const isOpen = expanded === app.id;
            return (
              <div key={app.id} className="card-soft p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <button
                    className="flex min-w-0 flex-1 items-start gap-3 text-left"
                    onClick={() => setExpanded(isOpen ? null : app.id)}
                  >
                    <ChevronDown
                      className={`mt-1 size-4 shrink-0 text-muted-foreground transition-transform ${isOpen ? "rotate-180" : ""}`}
                    />
                    <div className="min-w-0">
                      <div className="font-medium text-navy">
                        {app.profiles?.full_name ?? "Unknown applicant"}
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        <Pill tone="gold">
                          {ROLE_APPLICATION_LABEL[app.applied_role] ?? app.applied_role}
                          {app.applicant_subtype ? ` · ${app.applicant_subtype}` : ""}
                        </Pill>
                        <span>Applied {new Date(app.created_at).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </button>

                  <div className="flex items-center gap-2">
                    <Pill
                      tone={
                        app.status === "approved"
                          ? "success"
                          : app.status === "rejected"
                            ? "danger"
                            : "warning"
                      }
                    >
                      {app.status}
                    </Pill>
                    {app.status === "pending" && (
                      <>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => act(app.id, "approved")}
                          disabled={decide.isPending}
                        >
                          <CheckCircle2 className="size-4 text-emerald-600" /> Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => act(app.id, "rejected")}
                          disabled={decide.isPending}
                        >
                          <XCircle className="size-4 text-rose-500" /> Reject
                        </Button>
                      </>
                    )}
                  </div>
                </div>

                {isOpen && (
                  <dl className="mt-4 grid gap-3 border-t border-border pt-4 sm:grid-cols-2">
                    {Object.entries(answers).length === 0 && (
                      <p className="text-sm text-muted-foreground">No answers were submitted.</p>
                    )}
                    {Object.entries(answers).map(([key, value]) => (
                      <div key={key}>
                        <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                          {key.replace(/_/g, " ")}
                        </dt>
                        <dd className="mt-0.5 whitespace-pre-line text-sm text-navy">
                          {value || "—"}
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
