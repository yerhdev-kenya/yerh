import { useMemo, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Pill, EmptyHint, SectionTitle } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { useApprovalQueue, useSetApproval, type ApprovalEntityType } from "@/hooks/useAdmin";
import { useRoleApplicationQueue, useDecideRoleApplication } from "@/hooks/useRoleApplications";
import type { Profile } from "@/lib/rows";
import {
  CheckCircle2,
  XCircle,
  RotateCcw,
  ClipboardCheck,
  UserPlus,
  ChevronDown,
  Eye,
  User,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/client";
import { toast } from "sonner";
import { APPLY_CONTENT } from "@/config/apply-content";
import type { ApplicationType } from "@/config/roles";

function getQuestionLabel(appliedRole: string, subtype: string | null, fieldName: string): string {
  let appType: ApplicationType | undefined;
  if (appliedRole === "youth_entrepreneur") appType = "founder";
  else if (appliedRole === "mentor") appType = "mentor";
  else if (appliedRole === "complementor") {
    appType = subtype === "partner" ? "partner" : "investor";
  }

  if (appType && APPLY_CONTENT[appType]) {
    const field = APPLY_CONTENT[appType].fields.find((f) => f.name === fieldName);
    if (field?.label) return field.label;
  }
  return fieldName.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function formatAnswerValue(v: unknown): string {
  if (v === null || v === undefined || v === "") return "—";
  if (Array.isArray(v)) return v.join(", ");
  if (typeof v === "object") return JSON.stringify(v, null, 2);
  return String(v);
}

// Everything an admin needs to actually know who is applying, not just the
// application answers. profiles.* is already joined into the queue query
// (useRoleApplicationQueue selects "*, profiles!...(*)") - this was reaching
// the admin all along, it just wasn't rendered anywhere but full_name.
const APPLICANT_PROFILE_FIELDS: { key: keyof Profile; label: string }[] = [
  { key: "phone", label: "Phone" },
  { key: "age_range", label: "Age range" },
  { key: "gender", label: "Gender" },
  { key: "county_location", label: "County" },
  { key: "institution_status", label: "Institution status" },
  { key: "disability_support_need", label: "Disability support need" },
];

const ROLE_APPLICATION_LABEL: Record<string, string> = {
  youth_entrepreneur: "Founder / Entrepreneur",
  mentor: "Mentor",
  complementor: "Investor / Partner",
};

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
  const [previewItem, setPreviewItem] = useState<{
    id: string;
    type: ApprovalEntityType;
    title: string;
    status: string;
  } | null>(null);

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
    notes?: string,
  ) => {
    try {
      await setApproval.mutateAsync({ entityType, id, status, notes });
    } catch (err) {
      toast.error("Couldn't update", { description: (err as Error).message });
      throw err;
    }
  };

  return (
    <AppShell title="Approvals">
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
        <div className="w-full flex flex-wrap gap-2 mt-4 pt-4 border-t border-border">
          {[
            { id: "All", label: "All" },
            { id: "venture", label: "Ventures" },
            { id: "marketplace_listing", label: "Listings" },
            { id: "mentor_profile", label: "Mentors" },
            { id: "complementor_profile", label: "Partners" },
            { id: "opportunity", label: "Opportunities" },
            { id: "course", label: "Courses" },
            { id: "event", label: "Events" },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTypeFilter(t.id as any)}
              className={`rounded-none px-4 py-1.5 text-xs font-bold uppercase tracking-wider transition-colors ${
                typeFilter === t.id
                  ? "bg-navy text-white shadow-sm"
                  : "bg-surface border border-border text-navy hover:bg-navy/5"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {isLoading && (
        <div className="space-y-3">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      )}

      {!isLoading && filtered.length === 0 && (
        <EmptyHint>
          <ClipboardCheck className="mx-auto mb-2 size-6 text-muted-foreground" />
          No items match these filters.
        </EmptyHint>
      )}

      {!isLoading && filtered.length > 0 && (
        <div className="card-soft overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-muted/30 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">Item</th>
                  <th className="px-4 py-3 font-medium">Type</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((item) => (
                  <tr
                    key={item.id + item.entityType}
                    className="transition-colors hover:bg-muted/10"
                  >
                    <td className="px-4 py-3">
                      <div className="font-medium text-navy">{item.title}</div>
                      {item.ownerName && (
                        <div className="text-xs text-muted-foreground">by {item.ownerName}</div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {ENTITY_LABEL[item.entityType] ?? item.entityType}
                    </td>
                    <td className="px-4 py-3">
                      <Pill
                        tone={
                          item.status === "approved"
                            ? "success"
                            : item.status === "rejected"
                              ? "danger"
                              : item.status === "revision_requested"
                                ? "warning"
                                : "default"
                        }
                      >
                        {item.status.replace("_", " ")}
                      </Pill>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">
                      {new Date(item.submittedAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end">
                        <Button
                          size="sm"
                          variant="outline"
                          className="border-navy/20 hover:border-navy text-navy font-medium gap-2"
                          onClick={() =>
                            setPreviewItem({
                              id: item.id,
                              type: item.entityType,
                              title: item.title,
                              status: item.status,
                            })
                          }
                          title="Review details"
                        >
                          <Eye className="size-4" /> Review Details
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <PreviewDialog
        item={previewItem}
        onClose={() => setPreviewItem(null)}
        onDecide={decide}
        isPending={setApproval.isPending}
      />
    </AppShell>
  );
}

function RoleApplicationsSection() {
  const { data: applications = [], isLoading } = useRoleApplicationQueue();
  const decide = useDecideRoleApplication();
  const [expanded, setExpanded] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);
  const [feedback, setFeedback] = useState<{ id: string; action: "rejected" } | null>(null);

  const visible = showAll ? applications : applications.filter((a) => a.status === "pending");

  const act = async (id: string, decision: "approved" | "rejected", notes?: string) => {
    try {
      await decide.mutateAsync({ id, decision });
      if (notes) console.log("Admin feedback:", notes);
      toast.success(
        decision === "approved"
          ? "Approved - their dashboard is now unlocked"
          : `Application rejected${notes ? " (feedback recorded)" : ""}`,
      );
    } catch (err) {
      toast.error("Couldn't record the decision", { description: (err as Error).message });
    }
  };

  return (
    <section className="mb-10">
      {feedback && (
        <FeedbackDialog
          action={feedback.action}
          onClose={() => setFeedback(null)}
          onConfirm={(notes) => {
            act(feedback.id, feedback.action, notes);
            setFeedback(null);
          }}
          isPending={decide.isPending}
        />
      )}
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
              <div
                key={app.id}
                className={`card-soft overflow-hidden transition-all ${app.status === "pending" ? "border-l-4 border-l-gold" : ""}`}
              >
                <button
                  className="w-full flex flex-wrap items-center justify-between gap-3 p-4 hover:bg-muted/30 text-left"
                  onClick={() => setExpanded(isOpen ? null : app.id)}
                >
                  <div className="flex items-center gap-4">
                    <ChevronDown
                      className={`size-5 text-muted-foreground transition-transform ${isOpen ? "rotate-180" : ""}`}
                    />
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-navy/5 text-navy">
                      <User className="size-5" />
                    </div>
                    <div>
                      <div className="font-semibold text-navy text-base">
                        {app.profiles?.full_name ?? "Unknown applicant"}
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        <span>Applied {new Date(app.created_at).toLocaleDateString()}</span>
                        <span>&bull;</span>
                        <span className="font-medium text-navy/70">
                          {ROLE_APPLICATION_LABEL[app.applied_role] ?? app.applied_role}
                          {app.applicant_subtype ? ` \u00B7 ${app.applicant_subtype}` : ""}
                        </span>
                      </div>
                    </div>
                  </div>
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
                </button>

                {isOpen && (
                  <div className="border-t border-border bg-muted/10 p-4 sm:px-6">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-3">
                      Applicant Demographics & Profile
                    </p>
                    <dl className="grid gap-5 sm:grid-cols-2 mb-6 pb-6 border-b border-border/60">
                      {APPLICANT_PROFILE_FIELDS.map(({ key, label }) => {
                        const value = app.profiles?.[key];
                        return (
                          <div key={key}>
                            <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1">
                              {label}
                            </dt>
                            <dd className="whitespace-pre-line text-sm text-navy bg-white/50 p-3 rounded-md border border-border/50">
                              {formatAnswerValue(value)}
                            </dd>
                          </div>
                        );
                      })}
                    </dl>

                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-3">
                      Submitted Application Answers
                    </p>
                    <dl className="grid gap-5 sm:grid-cols-2">
                      {Object.entries(answers).length === 0 && (
                        <p className="text-sm text-muted-foreground">No answers were submitted.</p>
                      )}
                      {Object.entries(answers).map(([key, value]) => (
                        <div key={key} className={String(value).length > 80 ? "sm:col-span-2" : ""}>
                          <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1">
                            {getQuestionLabel(app.applied_role, app.applicant_subtype, key)}
                          </dt>
                          <dd className="whitespace-pre-line text-sm text-navy bg-white/50 p-3 rounded-md border border-border/50">
                            {formatAnswerValue(value)}
                          </dd>
                        </div>
                      ))}
                    </dl>

                    {app.status === "pending" && (
                      <div className="mt-6 flex flex-wrap justify-end gap-3 border-t border-border pt-4">
                        <Button
                          variant="outline"
                          onClick={() => setFeedback({ id: app.id, action: "rejected" })}
                          disabled={decide.isPending}
                          className="border-rose-200 text-rose-600 hover:bg-rose-50"
                        >
                          <XCircle className="size-4 mr-2" /> Reject Application
                        </Button>
                        <Button
                          onClick={() => act(app.id, "approved")}
                          disabled={decide.isPending}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white"
                        >
                          <CheckCircle2 className="size-4 mr-2" /> Approve Application
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

const ENTITY_TABLE: Record<ApprovalEntityType, string> = {
  venture: "ventures",
  marketplace_listing: "marketplace_listings",
  mentor_profile: "mentor_profiles",
  complementor_profile: "complementor_profiles",
  opportunity: "opportunities",
  course: "courses",
  event: "events",
};

function PreviewDialog({
  item,
  onClose,
  onDecide,
  isPending,
}: {
  item: { id: string; type: ApprovalEntityType; title: string; status: string } | null;
  onClose: () => void;
  onDecide: (
    entityType: ApprovalEntityType,
    id: string,
    status: "approved" | "rejected" | "revision_requested" | "pending",
    notes?: string,
  ) => Promise<void>;
  isPending: boolean;
}) {
  const { data, isLoading } = useQuery({
    queryKey: ["admin", "preview", item?.type, item?.id],
    queryFn: async () => {
      if (!item) return null;
      const table = ENTITY_TABLE[item.type];
      const { data, error } = await supabase
        .from(table as any)
        .select("*")
        .eq("id", item.id)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: !!item,
  });

  const [feedback, setFeedback] = useState<{ action: "rejected" | "revision_requested" } | null>(
    null,
  );

  const handleDecide = async (
    status: "approved" | "rejected" | "revision_requested",
    notes?: string,
  ) => {
    if (!item) return;
    try {
      await onDecide(item.type, item.id, status, notes);
      toast.success(
        status === "revision_requested"
          ? "Revision requested — the submitter has been emailed"
          : `Marked as ${status.replace("_", " ")}`,
      );
      onClose();
    } catch (err) {
      // toast is handled in decide mutation
    }
  };

  return (
    <>
      <Dialog open={!!item && !feedback} onOpenChange={(open) => !open && onClose()}>
        <DialogContent className="max-h-[85vh] overflow-y-auto max-w-3xl flex flex-col">
          <DialogHeader className="shrink-0">
            <div className="flex items-center justify-between gap-4">
              <DialogTitle className="text-xl">Preview: {item?.title}</DialogTitle>
              {item && (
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
              )}
            </div>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto min-h-[200px]">
            {isLoading ? (
              <div className="py-12 text-center text-muted-foreground animate-pulse">
                Loading full details...
              </div>
            ) : data ? (
              <dl className="mt-2 grid gap-5 border-t border-border pt-6 sm:grid-cols-2">
                {Object.entries(data)
                  .filter(
                    ([k]) =>
                      ![
                        "id",
                        "owner_id",
                        "created_at",
                        "updated_at",
                        "approval_status",
                        "complementor_id",
                      ].includes(k),
                  )
                  .map(([key, value]) => {
                    if (value === null || value === "") return null;

                    if (
                      typeof value === "string" &&
                      (key.includes("logo") || key.includes("image")) &&
                      value.startsWith("http")
                    ) {
                      return (
                        <div key={key} className="sm:col-span-2">
                          <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">
                            {key.replace(/_/g, " ")}
                          </dt>
                          <dd>
                            <img
                              src={value}
                              alt={key}
                              className="h-24 w-auto object-contain rounded-md border border-border"
                            />
                          </dd>
                        </div>
                      );
                    }

                    const strVal =
                      typeof value === "object" ? JSON.stringify(value, null, 2) : String(value);
                    return (
                      <div
                        key={key}
                        className={
                          strVal.length > 100 || typeof value === "object" ? "sm:col-span-2" : ""
                        }
                      >
                        <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1">
                          {key.replace(/_/g, " ")}
                        </dt>
                        <dd className="whitespace-pre-wrap text-sm text-navy bg-muted/20 p-3 rounded-md border border-border/40">
                          {strVal}
                        </dd>
                      </div>
                    );
                  })}
              </dl>
            ) : (
              <div className="py-12 text-center text-muted-foreground">Could not load details.</div>
            )}
          </div>

          {item && (
            <DialogFooter className="sm:justify-between border-t border-border pt-4 mt-4 shrink-0 flex-wrap gap-3">
              <Button variant="ghost" onClick={onClose} disabled={isPending}>
                Close
              </Button>
              <div className="flex gap-2 flex-wrap">
                {item.status !== "rejected" && (
                  <Button
                    variant="outline"
                    onClick={() => setFeedback({ action: "rejected" })}
                    disabled={isPending}
                    className="border-rose-200 text-rose-600 hover:bg-rose-50"
                  >
                    <XCircle className="size-4 mr-2" /> Reject
                  </Button>
                )}
                {item.status !== "revision_requested" && (
                  <Button
                    variant="outline"
                    onClick={() => setFeedback({ action: "revision_requested" })}
                    disabled={isPending}
                  >
                    <RotateCcw className="size-4 mr-2" /> Request Revision
                  </Button>
                )}
                {item.status !== "approved" && (
                  <Button
                    onClick={() => handleDecide("approved")}
                    disabled={isPending}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white"
                  >
                    <CheckCircle2 className="size-4 mr-2" /> Approve
                  </Button>
                )}
              </div>
            </DialogFooter>
          )}
        </DialogContent>
      </Dialog>
      {feedback && (
        <FeedbackDialog
          action={feedback.action}
          onClose={() => setFeedback(null)}
          onConfirm={(notes) => {
            handleDecide(feedback.action, notes);
            setFeedback(null);
          }}
          isPending={isPending}
        />
      )}
    </>
  );
}

function FeedbackDialog({
  action,
  onClose,
  onConfirm,
  isPending,
}: {
  action: "rejected" | "revision_requested";
  onClose: () => void;
  onConfirm: (notes: string) => void;
  isPending: boolean;
}) {
  const [notes, setNotes] = useState("");
  return (
    <Dialog open={true} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {action === "rejected" ? "Reject Submission" : "Request Revision"}
          </DialogTitle>
        </DialogHeader>
        <div className="py-4">
          <label className="text-sm font-medium text-navy">Provide feedback (optional)</label>
          <p className="text-xs text-muted-foreground mb-3">
            This will be included in the notification sent to the user.
          </p>
          <Textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Explain what needs to be changed..."
            rows={4}
            className="w-full"
          />
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={onClose} disabled={isPending}>
            Cancel
          </Button>
          <Button
            variant={action === "rejected" ? "destructive" : "default"}
            onClick={() => onConfirm(notes)}
            disabled={isPending}
          >
            {action === "rejected" ? "Confirm Rejection" : "Send Feedback"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
