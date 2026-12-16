import { useState, useMemo } from "react";
import { toast } from "sonner";
import {
  ClipboardCheck,
  CheckCircle2,
  AlertCircle,
  Lightbulb,
  Clock,
  Building2,
  User,
  Search,
  Filter,
  Eye,
  ChevronDown,
  ChevronUp,
  Loader2,
  Sparkles,
  ExternalLink,
  RotateCcw,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Pill, EmptyHint, SectionTitle } from "@/components/shared";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useMentorSubmissionQueue, useValidateMilestone } from "@/hooks/useIncubation";
import { useMyMentorshipMatches, type MentorshipMatchWithProfiles } from "@/hooks/useMentorship";
import { useAuth } from "@/app/auth-context";
import { getMilestoneDetails, resolveStageNumber } from "@/lib/incubation-store";
import { DeliverablesViewer, parseDeliverable } from "@/components/yerh/DeliverablesViewer";
import type { IncubationSubmission } from "@/lib/rows";

interface MentorDeliverablesReviewProps {
  /** Optional filter to scope deliverables to a specific venture */
  ventureId?: string;
  /** Optional filter to scope deliverables to a specific mentorship match */
  matchId?: string;
  /** Optional title override */
  title?: string;
  /** Optional subtitle override */
  subtitle?: string;
  /** Compact mode (e.g. for inside workspace dialog) */
  compact?: boolean;
}

export function MentorDeliverablesReview({
  ventureId,
  matchId,
  title = "Deliverables Review Queue",
  subtitle = "Inspect and validate milestone deliverables submitted by your incubation founders.",
  compact = false,
}: MentorDeliverablesReviewProps) {
  const { user } = useAuth();
  const { data: queue = [], isLoading: queueLoading } = useMentorSubmissionQueue();
  const { data: matches = [], isLoading: matchesLoading } = useMyMentorshipMatches();
  const validate = useValidateMilestone();

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "pending" | "complete" | "needs_revision"
  >("all");
  const [ventureFilter, setVentureFilter] = useState<string>("all");
  const [stageFilter, setStageFilter] = useState<string>("all");

  // Per-submission review form state
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [recommendations, setRecommendations] = useState<Record<string, string>>({});
  const [historyOpen, setHistoryOpen] = useState<Record<string, boolean>>({});
  const [decidingId, setDecidingId] = useState<string | null>(null);
  const [decidingAction, setDecidingAction] = useState<"complete" | "needs_revision" | null>(null);

  // Full-screen / Modal inspector state
  const [inspectingSubmission, setInspectingSubmission] = useState<IncubationSubmission | null>(
    null,
  );

  const isLoading = queueLoading || matchesLoading;
  const myMatches = (matches ?? []).filter((m) => m.mentor_id === user?.id);

  // Filter raw queue by optional props (ventureId or matchId)
  const scopedQueue = useMemo(() => {
    let items = queue;
    if (ventureId) {
      items = items.filter((s) => s.venture_id === ventureId || s.ventures?.id === ventureId);
    }
    if (matchId) {
      const targetMatch = myMatches.find((m) => m.id === matchId);
      if (targetMatch) {
        items = items.filter(
          (s) =>
            s.venture_id === targetMatch.venture_id ||
            s.ventures?.owner_id === targetMatch.mentee_id ||
            s.ventures?.id === targetMatch.venture_id,
        );
      }
    }
    return items;
  }, [queue, ventureId, matchId, myMatches]);

  // Available unique ventures for filter dropdown
  const uniqueVentures = useMemo(() => {
    const map = new Map<string, string>();
    scopedQueue.forEach((s) => {
      const id = s.venture_id || s.ventures?.id;
      const name = s.ventures?.business_name || "Unknown Venture";
      if (id && !map.has(id)) {
        map.set(id, name);
      }
    });
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [scopedQueue]);

  // Overall metric counts
  const counts = useMemo(() => {
    return {
      pending: scopedQueue.filter((s) => s.status === "pending").length,
      complete: scopedQueue.filter((s) => s.status === "complete").length,
      needs_revision: scopedQueue.filter((s) => s.status === "needs_revision").length,
      total: scopedQueue.length,
    };
  }, [scopedQueue]);

  // Filtered queue based on active filters
  const filteredSubmissions = useMemo(() => {
    return scopedQueue.filter((sub) => {
      // Status filter
      if (statusFilter !== "all" && sub.status !== statusFilter) return false;

      // Venture filter
      if (ventureFilter !== "all") {
        const subVentureId = sub.venture_id || sub.ventures?.id;
        if (subVentureId !== ventureFilter) return false;
      }

      // Stage filter
      if (stageFilter !== "all") {
        const stageNum =
          sub.stage_number || sub.incubation_milestones?.stage_number || resolveStageNumber(sub);
        if (String(stageNum) !== stageFilter) return false;
      }

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const ventureName = (sub.ventures?.business_name || "").toLowerCase();
        const founderName = (sub.mentee?.full_name || "").toLowerCase();
        const stageName = (sub.incubation_milestones?.stage_name || "").toLowerCase();
        if (!ventureName.includes(q) && !founderName.includes(q) && !stageName.includes(q)) {
          return false;
        }
      }

      return true;
    });
  }, [scopedQueue, statusFilter, ventureFilter, stageFilter, searchQuery]);

  const handleDecision = async (submissionId: string, status: "complete" | "needs_revision") => {
    const feedback = notes[submissionId]?.trim() || "";
    const recs = recommendations[submissionId]?.trim() || "";

    if (status === "needs_revision" && !feedback) {
      toast.error("Feedback notes required", {
        description: "Please explain what the founder needs to revise before re-submitting.",
      });
      return;
    }

    setDecidingId(submissionId);
    setDecidingAction(status);

    try {
      await validate.mutateAsync({
        submissionId,
        status,
        mentorNotes: feedback || undefined,
        mentorRecommendations: recs || undefined,
      });

      toast.success(
        status === "complete"
          ? "Milestone approved and signed off! The founder has been notified."
          : "Deliverable requested for revision with your guidance notes.",
      );

      // Clear the local review draft
      setNotes((prev) => ({ ...prev, [submissionId]: "" }));
      setRecommendations((prev) => ({ ...prev, [submissionId]: "" }));

      // If viewing in modal, close or update it
      if (inspectingSubmission?.id === submissionId) {
        setInspectingSubmission(null);
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to record decision.";
      toast.error("Failed to submit review", { description: message });
    } finally {
      setDecidingId(null);
      setDecidingAction(null);
    }
  };

  const toggleHistory = (id: string) => {
    setHistoryOpen((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  if (isLoading) {
    return (
      <div className="space-y-4 py-6">
        <div className="h-6 w-48 bg-slate-200 animate-pulse rounded" />
        <div className="grid gap-3 sm:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-20 bg-slate-100 rounded-xl animate-pulse" />
          ))}
        </div>
        <div className="h-64 bg-slate-100 rounded-xl animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Title & Description Header */}
      {!compact && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <SectionTitle title={title} subtitle={subtitle} />
          </div>
          {counts.pending > 0 && (
            <div className="flex items-center gap-2 self-start sm:self-auto bg-amber-50 border border-amber-200 px-3.5 py-1.5 rounded-full text-xs font-semibold text-amber-900 shadow-2xs">
              <span className="relative flex size-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
                <span className="relative inline-flex rounded-full size-2 bg-amber-500" />
              </span>
              <span>
                {counts.pending} deliverable{counts.pending === 1 ? "" : "s"} awaiting review
              </span>
            </div>
          )}
        </div>
      )}

      {/* Metrics Banner */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div
          onClick={() => setStatusFilter(statusFilter === "pending" ? "all" : "pending")}
          className={`cursor-pointer rounded-xl border p-4 transition-all shadow-2xs ${
            statusFilter === "pending"
              ? "border-amber-400 bg-amber-50/80 ring-2 ring-amber-400/20"
              : "border-slate-200 bg-white hover:border-amber-300"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Awaiting Review
            </span>
            <Clock className="size-4 text-amber-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-display text-navy">{counts.pending}</span>
            {counts.pending > 0 && (
              <span className="text-[10px] text-amber-700 font-semibold bg-amber-100 px-1.5 py-0.5 rounded">
                Action required
              </span>
            )}
          </div>
        </div>

        <div
          onClick={() => setStatusFilter(statusFilter === "complete" ? "all" : "complete")}
          className={`cursor-pointer rounded-xl border p-4 transition-all shadow-2xs ${
            statusFilter === "complete"
              ? "border-emerald-400 bg-emerald-50/80 ring-2 ring-emerald-400/20"
              : "border-slate-200 bg-white hover:border-emerald-300"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Approved
            </span>
            <CheckCircle2 className="size-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-2xl font-bold font-display text-navy">{counts.complete}</div>
        </div>

        <div
          onClick={() =>
            setStatusFilter(statusFilter === "needs_revision" ? "all" : "needs_revision")
          }
          className={`cursor-pointer rounded-xl border p-4 transition-all shadow-2xs ${
            statusFilter === "needs_revision"
              ? "border-rose-400 bg-rose-50/80 ring-2 ring-rose-400/20"
              : "border-slate-200 bg-white hover:border-rose-300"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Revisions
            </span>
            <AlertCircle className="size-4 text-rose-600" />
          </div>
          <div className="mt-2 text-2xl font-bold font-display text-navy">
            {counts.needs_revision}
          </div>
        </div>

        <div
          onClick={() => setStatusFilter("all")}
          className={`cursor-pointer rounded-xl border p-4 transition-all shadow-2xs ${
            statusFilter === "all"
              ? "border-navy bg-navy/5 ring-2 ring-navy/10"
              : "border-slate-200 bg-white hover:border-navy/30"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Total Submissions
            </span>
            <ClipboardCheck className="size-4 text-navy" />
          </div>
          <div className="mt-2 text-2xl font-bold font-display text-navy">{counts.total}</div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center justify-between bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs">
        <div className="relative flex-1">
          <Search className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by venture, founder, or stage name..."
            className="pl-9 h-9 text-xs"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {uniqueVentures.length > 1 && (
            <Select value={ventureFilter} onValueChange={setVentureFilter}>
              <SelectTrigger className="h-9 text-xs min-w-[150px]">
                <SelectValue placeholder="All Ventures" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Ventures ({uniqueVentures.length})</SelectItem>
                {uniqueVentures.map((v) => (
                  <SelectItem key={v.id} value={v.id}>
                    {v.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          <Select value={stageFilter} onValueChange={setStageFilter}>
            <SelectTrigger className="h-9 text-xs min-w-[130px]">
              <SelectValue placeholder="All Stages" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Stages (1–8)</SelectItem>
              {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                <SelectItem key={s} value={String(s)}>
                  Stage {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={statusFilter}
            onValueChange={(val) => setStatusFilter(val as typeof statusFilter)}
          >
            <SelectTrigger className="h-9 text-xs min-w-[130px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="pending">Awaiting Review</SelectItem>
              <SelectItem value="complete">Approved</SelectItem>
              <SelectItem value="needs_revision">Needs Revision</SelectItem>
            </SelectContent>
          </Select>

          {(searchQuery ||
            statusFilter !== "all" ||
            ventureFilter !== "all" ||
            stageFilter !== "all") && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setSearchQuery("");
                setStatusFilter("all");
                setVentureFilter("all");
                setStageFilter("all");
              }}
              className="h-9 text-xs text-muted-foreground hover:text-navy"
            >
              Reset
            </Button>
          )}
        </div>
      </div>

      {/* Submissions List */}
      {filteredSubmissions.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-2xs space-y-3">
          <div className="grid size-12 place-items-center rounded-full bg-emerald-50 text-emerald-600 mx-auto">
            <CheckCircle2 className="size-6" />
          </div>
          <h3 className="font-display font-semibold text-lg text-navy">
            {statusFilter === "pending"
              ? "All caught up!"
              : "No milestone deliverables match your filters"}
          </h3>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            {statusFilter === "pending"
              ? "There are currently no deliverables awaiting your review. Founders will appear here as soon as they submit milestones."
              : "Try adjusting your search query, status filters, or venture selection."}
          </p>
          {statusFilter !== "all" && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => setStatusFilter("all")}
              className="mt-2"
            >
              View all submissions ({counts.total})
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredSubmissions.map((sub) => {
            const stageNum =
              sub.stage_number ||
              sub.incubation_milestones?.stage_number ||
              resolveStageNumber(sub);
            const stageMeta = getMilestoneDetails(stageNum);
            const parsed = parseDeliverable(sub.submission_file_url);
            const isPending = sub.status === "pending";
            const isCompleted = sub.status === "complete";
            const isRevision = sub.status === "needs_revision";
            const currentNotes = notes[sub.id] ?? (isPending ? "" : (sub.mentor_notes ?? ""));
            const currentRecommendations =
              recommendations[sub.id] ?? (isPending ? "" : (sub.mentor_recommendations ?? ""));

            return (
              <div
                key={sub.id}
                className={`rounded-2xl border bg-white shadow-2xs overflow-hidden transition-all ${
                  isPending
                    ? "border-amber-300 ring-1 ring-amber-200"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                {/* Header Strip with Venture & Stage */}
                <div className="p-4 sm:p-5 border-b border-slate-100 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-3.5">
                    <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-navy text-white font-display font-bold text-base shadow-2xs">
                      {sub.ventures?.business_name ? sub.ventures.business_name.charAt(0) : "V"}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="font-display font-bold text-navy text-base">
                          {sub.ventures?.business_name || "Venture"}
                        </h4>
                        <span className="text-slate-300">·</span>
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <User className="size-3.5" />
                          Founder: {sub.mentee?.full_name || "Entrepreneur"}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 mt-1 flex-wrap">
                        <span className="text-xs font-semibold text-navy">
                          Stage {stageNum}:{" "}
                          {sub.incubation_milestones?.stage_name ||
                            stageMeta?.stage_name ||
                            "Milestone"}
                        </span>
                        {sub.ventures?.sector && (
                          <Pill tone="navy" className="text-[10px] py-0 px-2 font-normal">
                            {sub.ventures.sector}
                          </Pill>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-start sm:self-center">
                    {isPending && (
                      <Pill tone="warning" className="font-semibold text-xs py-1 px-3">
                        <Clock className="size-3.5 mr-1 animate-pulse" /> Awaiting Review
                      </Pill>
                    )}
                    {isCompleted && (
                      <Pill tone="success" className="font-semibold text-xs py-1 px-3">
                        <CheckCircle2 className="size-3.5 mr-1" /> Approved
                      </Pill>
                    )}
                    {isRevision && (
                      <Pill tone="danger" className="font-semibold text-xs py-1 px-3">
                        <AlertCircle className="size-3.5 mr-1" /> Needs Revision
                      </Pill>
                    )}

                    <Button
                      size="sm"
                      variant="outline"
                      className="text-xs h-8 text-navy"
                      onClick={() => setInspectingSubmission(sub)}
                    >
                      <Eye className="size-3.5 mr-1.5" /> Full Inspection
                    </Button>
                  </div>
                </div>

                {/* Stage Requirement / Context Callout */}
                {stageMeta?.required_output_description && (
                  <div className="px-5 py-2.5 bg-blue-50/50 border-b border-blue-100/60 text-xs text-blue-950 flex items-center justify-between gap-3">
                    <span className="font-semibold text-blue-900 shrink-0">
                      Expected Deliverables:
                    </span>
                    <span className="text-blue-900/80 truncate">
                      {stageMeta.required_output_description}
                    </span>
                  </div>
                )}

                {/* Main Deliverables Body */}
                <div className="p-5 space-y-4">
                  {/* Attached Files & Live Links Viewer */}
                  <div>
                    <DeliverablesViewer deliverable={sub.submission_file_url} />
                  </div>

                  {/* Founder's Notes */}
                  {parsed.notes && (
                    <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 text-xs text-navy space-y-1">
                      <div className="font-semibold text-slate-700 flex items-center gap-1.5">
                        <User className="size-3.5 text-navy" />
                        Founder Submission Notes:
                      </div>
                      <p className="text-slate-700 whitespace-pre-wrap leading-relaxed pl-5">
                        {parsed.notes}
                      </p>
                    </div>
                  )}

                  {/* Decision & Feedback Form */}
                  <div className="pt-4 border-t border-slate-100 space-y-3.5">
                    {/* Constructive Feedback Input */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <Label
                          htmlFor={`feedback-${sub.id}`}
                          className="text-xs font-bold text-navy flex items-center gap-1.5"
                        >
                          Mentor Feedback
                          {isPending && (
                            <span className="text-rose-500 font-normal">
                              (Required if requesting revisions)
                            </span>
                          )}
                        </Label>
                        <span className="text-[11px] text-muted-foreground">
                          Visible to the founder
                        </span>
                      </div>
                      <Textarea
                        id={`feedback-${sub.id}`}
                        rows={2}
                        placeholder="Write feedback for the founder..."
                        value={notes[sub.id] ?? ""}
                        onChange={(e) =>
                          setNotes((prev) => ({ ...prev, [sub.id]: e.target.value }))
                        }
                        className="text-xs focus-visible:ring-navy"
                      />
                    </div>

                    {/* Optional Recommendations Input */}
                    <div className="rounded-xl border border-amber-200/80 bg-amber-50/30 p-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-900">
                          <Lightbulb className="size-4 text-amber-600" />
                          <span>Optional Recommendations & Growth Advice</span>
                        </div>
                        <Pill tone="gold" className="text-[10px] py-0 px-2 font-medium">
                          Optional for Founder
                        </Pill>
                      </div>
                      <p className="text-[11px] text-amber-900/80 leading-normal">
                        Share voluntary tips, partner introductions, recommended reading, or venture
                        opportunities. These suggestions will not block the founder from proceeding.
                      </p>
                      <Textarea
                        rows={2}
                        placeholder="Write optional recommendations or growth advice..."
                        value={recommendations[sub.id] ?? ""}
                        onChange={(e) =>
                          setRecommendations((prev) => ({
                            ...prev,
                            [sub.id]: e.target.value,
                          }))
                        }
                        className="text-xs border-amber-200 bg-white focus-visible:ring-amber-500"
                      />
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                      <div className="text-[11px] text-muted-foreground flex items-center gap-1.5">
                        <Clock className="size-3.5" />
                        Submitted on:{" "}
                        {sub.created_at
                          ? new Date(sub.created_at).toLocaleDateString(undefined, {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                          : "Recently"}
                      </div>

                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleDecision(sub.id, "needs_revision")}
                          disabled={decidingId !== null}
                          className="border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-semibold h-9 min-w-[155px]"
                        >
                          {decidingId === sub.id && decidingAction === "needs_revision" ? (
                            <>
                              <Loader2 className="size-3.5 mr-1.5 animate-spin" />
                              Sending revision...
                            </>
                          ) : (
                            <>
                              <RotateCcw className="size-3.5 mr-1.5" />
                              Request Revisions
                            </>
                          )}
                        </Button>

                        <Button
                          size="sm"
                          onClick={() => handleDecision(sub.id, "complete")}
                          disabled={decidingId !== null}
                          className="bg-emerald-600 text-white hover:bg-emerald-700 text-xs font-semibold h-9 min-w-[165px] shadow-xs"
                        >
                          {decidingId === sub.id && decidingAction === "complete" ? (
                            <>
                              <Loader2 className="size-3.5 mr-1.5 animate-spin" />
                              Signing off...
                            </>
                          ) : (
                            <>
                              <Check className="size-3.5 mr-1.5" />
                              Sign Off & Approve
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Full Inspection Modal */}
      {inspectingSubmission && (
        <DeliverableInspectionModal
          submission={inspectingSubmission}
          onClose={() => setInspectingSubmission(null)}
          onValidate={handleDecision}
          isDeciding={decidingId === inspectingSubmission.id}
          decidingAction={decidingAction}
        />
      )}
    </div>
  );
}

/** Focused Full Inspection Modal */
function DeliverableInspectionModal({
  submission,
  onClose,
  onValidate,
  isDeciding,
  decidingAction,
}: {
  submission: IncubationSubmission;
  onClose: () => void;
  onValidate: (id: string, status: "complete" | "needs_revision") => Promise<void>;
  isDeciding: boolean;
  decidingAction: "complete" | "needs_revision" | null;
}) {
  const stageNum =
    submission.stage_number ||
    submission.incubation_milestones?.stage_number ||
    resolveStageNumber(submission);
  const stageMeta = getMilestoneDetails(stageNum);
  const parsed = parseDeliverable(submission.submission_file_url);

  const [notes, setNotes] = useState("");
  const [recommendations, setRecommendations] = useState("");

  return (
    <Dialog open={true} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-3xl max-h-[92vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <Pill tone="navy" className="text-xs">
              Stage {stageNum}
            </Pill>
            {submission.status === "pending" && <Pill tone="warning">Awaiting Review</Pill>}
            {submission.status === "complete" && <Pill tone="success">Approved</Pill>}
            {submission.status === "needs_revision" && <Pill tone="danger">Needs Revision</Pill>}
          </div>
          <DialogTitle className="text-xl font-display text-navy">
            {submission.ventures?.business_name || "Venture"} —{" "}
            {stageMeta?.stage_name || "Milestone Deliverable"}
          </DialogTitle>
          <DialogDescription className="text-xs">
            Founder: <strong>{submission.mentee?.full_name || "Entrepreneur"}</strong> · Sector:{" "}
            {submission.ventures?.sector || "Youth Enterprise"}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 py-3">
          {/* Stage Objectives */}
          {stageMeta?.required_output_description && (
            <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3.5 text-xs text-blue-950 space-y-1">
              <span className="font-bold text-blue-900 uppercase tracking-wider text-[10px]">
                Stage Output Requirements:
              </span>
              <p className="text-blue-950/90 leading-relaxed">
                {stageMeta.required_output_description}
              </p>
            </div>
          )}

          {/* Submitted Deliverables Viewer */}
          <div className="space-y-2">
            <Label className="text-xs font-bold text-navy uppercase tracking-wider">
              Submitted Deliverables & Assets
            </Label>
            <DeliverablesViewer
              deliverable={submission.submission_file_url}
              className="bg-slate-50/70 border border-slate-200 p-4 rounded-xl"
            />
          </div>

          {/* Founder notes */}
          {parsed.notes && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs space-y-1">
              <div className="font-semibold text-navy">Founder's Context & Notes:</div>
              <p className="text-slate-700 whitespace-pre-wrap leading-relaxed">{parsed.notes}</p>
            </div>
          )}

          {/* Decision Form */}
          <div className="space-y-4 pt-3 border-t border-slate-200">
            <div>
              <Label className="text-xs font-bold text-navy flex items-center justify-between mb-1.5">
                <span>Feedback Notes</span>
                <span className="text-[11px] text-muted-foreground font-normal">
                  Required if requesting revision
                </span>
              </Label>
              <Textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Write feedback for the founder..."
                className="text-xs"
              />
            </div>

            <div className="rounded-xl border border-amber-200 bg-amber-50/40 p-3.5 space-y-1.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 font-semibold text-xs text-amber-900">
                  <Lightbulb className="size-4 text-amber-600" />
                  <span>Optional Recommendations</span>
                </div>
                <Pill tone="gold" className="text-[10px] py-0 px-2 font-medium">
                  Optional
                </Pill>
              </div>
              <Textarea
                rows={2}
                value={recommendations}
                onChange={(e) => setRecommendations(e.target.value)}
                placeholder="Write optional recommendations (voluntary for founder)..."
                className="text-xs bg-white border-amber-200 focus-visible:ring-amber-500"
              />
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2 border-t border-slate-100 pt-3">
          <Button variant="outline" onClick={onClose} disabled={isDeciding}>
            Cancel
          </Button>

          <Button
            variant="outline"
            className="border-rose-200 text-rose-700 hover:bg-rose-50"
            disabled={isDeciding}
            onClick={() => onValidate(submission.id, "needs_revision")}
          >
            {isDeciding && decidingAction === "needs_revision" ? (
              <>
                <Loader2 className="size-3.5 mr-1.5 animate-spin" />
                Requesting revisions...
              </>
            ) : (
              <>
                <RotateCcw className="size-3.5 mr-1.5" />
                Request Revisions
              </>
            )}
          </Button>

          <Button
            className="bg-emerald-600 text-white hover:bg-emerald-700"
            disabled={isDeciding}
            onClick={() => onValidate(submission.id, "complete")}
          >
            {isDeciding && decidingAction === "complete" ? (
              <>
                <Loader2 className="size-3.5 mr-1.5 animate-spin" />
                Signing off...
              </>
            ) : (
              <>
                <Check className="size-3.5 mr-1.5" />
                Sign Off & Approve
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
