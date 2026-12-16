import { useState, useMemo, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { AppShell } from "@/components/layout/AppShell";
import {
  StatCard,
  SectionTitle,
  Pill,
  EmptyHint,
  NextActionsCard,
  type NextAction,
} from "@/components/shared";
import { Skeleton } from "@/components/ui/skeleton";
import {
  COURSE_PRICING_TYPES,
  formatCoursePrice,
  type CoursePricingType,
} from "@/lib/types/learning";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useMentorSubmissionQueue, useValidateMilestone } from "@/hooks/useIncubation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { MentorGuidanceCard } from "@/components/guidance/MentorGuidanceCard";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  useMyMentorProfile,
  useCreateMentorProfile,
  useUpdateMentorProfile,
  useMyMentorshipMatches,
  useUpdateMatchStatus,
  type MentorshipMatchWithProfiles,
} from "@/hooks/useMentorship";
import { CreateMentorProfileForm } from "./MentorProfileSettings";
import { MentorDeliverablesReview } from "@/components/mentorship/MentorDeliverablesReview";
import { useAuth } from "@/app/auth-context";
import type { MentorProfile } from "@/lib/rows";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  useCreateCourse,
  useDeleteCourse,
  useMyCourses,
  useMyCourseEarnings,
} from "@/hooks/useCourses";
import {
  Users,
  Calendar,
  CheckCircle2,
  XCircle,
  Clock,
  MessageSquare,
  ClipboardCheck,
  BookOpen,
  Wallet,
  Building2,
  User,
  History,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  Lightbulb,
  Trash2,
  ExternalLink,
  Loader2,
} from "lucide-react";

type MatchRow = MentorshipMatchWithProfiles;

export default function MentorDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: profile, isLoading: profileLoading } = useMyMentorProfile();
  const { data: matches } = useMyMentorshipMatches();
  const { data: submissionQueue = [] } = useMentorSubmissionQueue();

  const myMatches = (matches ?? []).filter((m) => m.mentor_id === user?.id);
  const pending = myMatches.filter((m) => m.status === "pending" || m.status === "assigned");
  const active = myMatches.filter((m) => m.status === "active");
  const history = myMatches.filter(
    (m) => m.status === "completed" || m.status === "terminated" || m.status === "declined",
  );
  const pendingSubmissions = submissionQueue.filter((s) => s.status === "pending");
  const [activeTab, setActiveTab] = useState<string>("requests");
  const [showPendingModal, setShowPendingModal] = useState(false);
  const [handledMatches, setHandledMatches] = useState<
    Record<string, { status: "active" | "declined"; match: MatchRow }>
  >({});

  const displayedRequests = useMemo(() => {
    const list = [...pending];
    Object.values(handledMatches).forEach((h) => {
      const idx = list.findIndex((m) => m.id === h.match.id);
      if (idx >= 0) {
        list[idx] = { ...list[idx], status: h.status };
      } else {
        list.unshift({ ...h.match, status: h.status });
      }
    });
    return list;
  }, [pending, handledMatches]);

  const nextActions = [
    pending.length > 0 && {
      key: "requests",
      icon: <Users className="size-5" />,
      title: `Respond to ${pending.length} pending request${pending.length === 1 ? "" : "s"}`,
      description: "A founder is waiting to hear back from you.",
      onClick: () => setShowPendingModal(true),
    },
    pendingSubmissions.length > 0 && {
      key: "milestones",
      icon: <ClipboardCheck className="size-5" />,
      title: `Validate ${pendingSubmissions.length} milestone submission${pendingSubmissions.length === 1 ? "" : "s"}`,
      description: "Review deliverable files, links, and sign off to progress incubation.",
      onClick: () => setActiveTab("deliverables"),
    },
    active.length > 0 && {
      key: "session",
      icon: <Calendar className="size-5" />,
      title: "Log a mentorship session",
      description: `You're supporting ${active.length} active mentee${active.length === 1 ? "" : "s"} right now.`,
      onClick: () => {
        if (active.length === 1) navigate(`/workspace/${active[0].id}`);
        else document.getElementById("active-mentees")?.scrollIntoView({ behavior: "smooth" });
      },
    },
  ].filter(Boolean) as NextAction[];

  return (
    <AppShell>
      {profileLoading && (
        <div className="text-sm text-muted-foreground">Loading your mentor profile…</div>
      )}

      {!profileLoading && !profile && <CreateMentorProfileForm />}

      {!profileLoading && profile && (
        <>
          <MentorGuidanceCard />
          <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-6">
            <TabsList className="mb-8 flex w-full max-w-4xl bg-transparent gap-2 border-b-2 border-navy p-0 h-14 overflow-x-auto overflow-y-hidden no-scrollbar">
              <TabsTrigger
                value="requests"
                className="group relative flex-1 min-w-[120px] h-full rounded-none bg-transparent data-[state=active]:shadow-none overflow-visible"
              >
                <div className="absolute inset-0 -skew-x-12 border-2 border-b-0 border-navy bg-white group-data-[state=active]:bg-navy transition-colors rounded-tl-md rounded-tr-md origin-bottom"></div>
                <span className="relative z-10 text-navy font-semibold text-lg group-data-[state=active]:text-white transition-colors">
                  Requests {pending.length > 0 && `(${pending.length})`}
                </span>
              </TabsTrigger>

              <TabsTrigger
                value="deliverables"
                className="group relative flex-1 min-w-[150px] h-full rounded-none bg-transparent data-[state=active]:shadow-none overflow-visible"
              >
                <div className="absolute inset-0 -skew-x-12 border-2 border-b-0 border-navy bg-white group-data-[state=active]:bg-navy transition-colors rounded-tl-md rounded-tr-md origin-bottom"></div>
                <span className="relative z-10 text-navy font-semibold text-lg group-data-[state=active]:text-white transition-colors flex items-center justify-center gap-2">
                  Deliverables
                  {pendingSubmissions.length > 0 && (
                    <span className="size-5 rounded-full bg-amber-500 text-white text-xs font-bold flex items-center justify-center shadow-xs">
                      {pendingSubmissions.length}
                    </span>
                  )}
                </span>
              </TabsTrigger>

              <TabsTrigger
                value="founders"
                className="group relative flex-1 min-w-[120px] h-full rounded-none bg-transparent data-[state=active]:shadow-none overflow-visible"
              >
                <div className="absolute inset-0 -skew-x-12 border-2 border-b-0 border-navy bg-white group-data-[state=active]:bg-navy transition-colors rounded-tl-md rounded-tr-md origin-bottom"></div>
                <span className="relative z-10 text-navy font-semibold text-lg group-data-[state=active]:text-white transition-colors">
                  Founders
                </span>
              </TabsTrigger>

              <TabsTrigger
                value="mentees"
                className="group relative flex-1 min-w-[120px] h-full rounded-none bg-transparent data-[state=active]:shadow-none overflow-visible"
              >
                <div className="absolute inset-0 -skew-x-12 border-2 border-b-0 border-navy bg-white group-data-[state=active]:bg-navy transition-colors rounded-tl-md rounded-tr-md origin-bottom"></div>
                <span className="relative z-10 text-navy font-semibold text-lg group-data-[state=active]:text-white transition-colors">
                  Mentees
                </span>
              </TabsTrigger>

              <TabsTrigger
                value="courses"
                className="group relative flex-1 min-w-[160px] h-full rounded-none bg-transparent data-[state=active]:shadow-none overflow-visible"
              >
                <div className="absolute inset-0 -skew-x-12 border-2 border-b-0 border-navy bg-white group-data-[state=active]:bg-navy transition-colors rounded-tl-md rounded-tr-md origin-bottom"></div>
                <span className="relative z-10 text-navy font-semibold text-lg group-data-[state=active]:text-white transition-colors">
                  Courses & Bootcamps
                </span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="requests" className="space-y-8 mt-0 focus:outline-none">
              <NextActionsCard actions={nextActions.filter((a) => a.key === "requests")} />
              <div>
                <div id="incoming-requests">
                  <SectionTitle
                    title="Incoming requests"
                    subtitle="Founders requesting your mentorship"
                  />
                </div>
                {displayedRequests.length === 0 ? (
                  <EmptyHint>No pending requests right now.</EmptyHint>
                ) : (
                  <div className="space-y-3">
                    {displayedRequests.map((r) => (
                      <RequestRow
                        key={r.id}
                        match={r}
                        activeCount={active.length}
                        capacity={profile.mentorship_capacity}
                        onOpenWorkspace={(m) => navigate(`/mentorship/workspace/${m.id}`)}
                        onHandled={(id, status, m) =>
                          setHandledMatches((prev) => ({ ...prev, [id]: { status, match: m } }))
                        }
                        onDismiss={(id) =>
                          setHandledMatches((prev) => {
                            const n = { ...prev };
                            delete n[id];
                            return n;
                          })
                        }
                      />
                    ))}
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="deliverables" className="space-y-8 mt-0 focus:outline-none">
              <NextActionsCard actions={nextActions.filter((a) => a.key === "milestones")} />
              <MentorDeliverablesReview />
            </TabsContent>

            <TabsContent value="founders" className="space-y-8 mt-0 focus:outline-none">
              <NextActionsCard
                actions={nextActions.filter((a) => a.key === "session" || a.key === "milestones")}
              />

              <div className="grid grid-cols-2 gap-4 md:grid-cols-2 lg:max-w-2xl">
                <StatCard
                  label="Active founders"
                  value={active.length}
                  icon={<CheckCircle2 className="size-5" />}
                />
                <StatCard
                  label="Past mentorships"
                  value={history.length}
                  icon={<Clock className="size-5" />}
                />
              </div>

              <div id="active-mentees">
                <SectionTitle
                  title="Founders you support"
                  subtitle="Access workspaces and track progress"
                />
                {active.length === 0 ? (
                  <EmptyHint>No active founders yet.</EmptyHint>
                ) : (
                  <div className="space-y-3 lg:max-w-3xl">
                    {active.map((m) => (
                      <div key={m.id} className="card-soft flex items-center justify-between p-4">
                        <div className="flex items-center gap-4">
                          <div className="grid size-10 place-items-center rounded-none bg-accent text-navy">
                            <CheckCircle2 className="size-5" />
                          </div>
                          <div>
                            <div className="font-semibold text-navy">
                              {m.mentee?.full_name ?? "Founder"}
                            </div>
                            <div className="text-xs text-muted-foreground mt-0.5">
                              {m.pathway === "virtual_incubation"
                                ? "Virtual incubation"
                                : "Career growth"}
                            </div>
                          </div>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          className="rounded-none"
                          onClick={() => navigate(`/mentorship/workspace/${m.id}`)}
                        >
                          <MessageSquare className="size-4 mr-2" /> Workspace
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="mentees" className="space-y-8 mt-0 focus:outline-none">
              <div className="mb-6">
                <SectionTitle
                  title="Mentees Progress & Validation"
                  subtitle="Review your mentees' incubation milestones and track their progress"
                />
              </div>
              <MilestoneReviewSection />

              {history.length > 0 && (
                <section className="mt-8">
                  <SectionTitle title="Past mentorships" />
                  <div className="grid gap-3 md:grid-cols-2 lg:max-w-3xl">
                    {history.map((m) => (
                      <div key={m.id} className="card-soft flex items-center justify-between p-4">
                        <div>
                          <div className="font-semibold text-navy">
                            {m.mentee?.full_name ?? "Founder"}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {m.pathway === "virtual_incubation"
                              ? "Virtual incubation"
                              : "Career growth"}
                          </div>
                        </div>
                        <Pill tone={m.status === "completed" ? "success" : "danger"}>
                          {m.status}
                        </Pill>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </TabsContent>

            <TabsContent value="courses" className="space-y-8 mt-0 focus:outline-none">
              {profile.approval_status === "approved" ? (
                <MentorContentSection />
              ) : (
                <EmptyHint>
                  Your profile needs to be approved before you can propose courses or bootcamps.
                </EmptyHint>
              )}
            </TabsContent>
          </Tabs>
        </>
      )}

      <Dialog open={showPendingModal} onOpenChange={setShowPendingModal}>
        <DialogContent className="sm:max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Pending Requests</DialogTitle>
            <DialogDescription>
              Review founders who have requested you as a mentor.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-4">
            {displayedRequests.length === 0 ? (
              <div className="py-8 text-center space-y-2">
                <CheckCircle2 className="size-9 text-emerald-600 mx-auto" />
                <p className="text-sm font-semibold text-navy">All pending requests reviewed!</p>
                <p className="text-xs text-muted-foreground">
                  Your active mentees are listed on your dashboard.
                </p>
              </div>
            ) : (
              displayedRequests.map((r) => (
                <RequestRow
                  key={r.id}
                  match={r}
                  activeCount={active.length}
                  capacity={profile?.mentorship_capacity ?? 1}
                  onOpenWorkspace={(m) => {
                    setShowPendingModal(false);
                    navigate(`/mentorship/workspace/${m.id}`);
                  }}
                  onHandled={(id, status, m) =>
                    setHandledMatches((prev) => ({ ...prev, [id]: { status, match: m } }))
                  }
                  onDismiss={(id) =>
                    setHandledMatches((prev) => {
                      const n = { ...prev };
                      delete n[id];
                      return n;
                    })
                  }
                />
              ))
            )}
          </div>
          <DialogFooter className="flex items-center justify-between">
            <Button
              variant="ghost"
              onClick={() => {
                setShowPendingModal(false);
                document
                  .getElementById("incoming-requests")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              See all incoming requests
            </Button>
            <Button variant="outline" onClick={() => setShowPendingModal(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}

function RequestRow({
  match,
  activeCount,
  capacity,
  onOpenWorkspace,
  onHandled,
  onDismiss,
}: {
  match: MatchRow;
  activeCount: number;
  capacity: number;
  onOpenWorkspace?: (match: MatchRow) => void;
  onHandled?: (matchId: string, status: "active" | "declined", match: MatchRow) => void;
  onDismiss?: (matchId: string) => void;
}) {
  const updateStatus = useUpdateMatchStatus();
  const wouldExceed = activeCount >= capacity;
  const [showDeclineDialog, setShowDeclineDialog] = useState(false);
  const [showCapacityAlert, setShowCapacityAlert] = useState(false);
  const [declineReason, setDeclineReason] = useState("");
  const [actionState, setActionState] = useState<
    "idle" | "accepting" | "accepted" | "declining" | "declined"
  >("idle");

  const isWorking =
    actionState === "accepting" || actionState === "declining" || updateStatus.isPending;

  function doAccept() {
    setActionState("accepting");
    updateStatus.mutate(
      { matchId: match.id, status: "active" },
      {
        onSuccess: () => {
          setActionState("accepted");
          onHandled?.(match.id, "active", match);
          toast.success(`You are now mentoring ${match.mentee?.full_name ?? "this founder"}.`, {
            description: "Your mentorship workspace is now open.",
          });
        },
        onError: (err: Error) => {
          setActionState("idle");
          toast.error(err.message || "Could not accept this request. Please try again.");
        },
      },
    );
  }

  function handleAcceptClick() {
    if (wouldExceed) {
      setShowCapacityAlert(true);
      return;
    }
    doAccept();
  }

  function handleConfirmDecline() {
    if (!declineReason.trim()) {
      toast.error("Please provide a reason so our incubation team can reassign the founder.");
      return;
    }
    setActionState("declining");
    updateStatus.mutate(
      { matchId: match.id, status: "declined", reason: declineReason.trim() },
      {
        onSuccess: () => {
          setActionState("declined");
          setShowDeclineDialog(false);
          onHandled?.(match.id, "declined", match);
          toast.success("Request declined.", {
            description: "The founder has been returned to the programme team for reassignment.",
          });
        },
        onError: (err: Error) => {
          setActionState("idle");
          toast.error(err.message || "Could not decline this request. Please try again.");
        },
      },
    );
  }

  if (actionState === "accepted" || match.status === "active") {
    return (
      <div className="rounded-xl border border-emerald-300 bg-emerald-50/90 p-4 shadow-xs transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in fade-in duration-300">
        <div className="flex items-center gap-3">
          <div className="grid size-9 place-items-center rounded-full bg-emerald-600 text-white shrink-0 shadow-xs">
            <CheckCircle2 className="size-5" />
          </div>
          <div>
            <div className="font-semibold text-emerald-950 flex items-center gap-2">
              <span>Accepted — {match.mentee?.full_name ?? "Founder"}</span>
              <span className="text-[10px] bg-emerald-200 text-emerald-800 font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                Confirmed
              </span>
            </div>
            <div className="text-xs text-emerald-700 mt-0.5">
              Workspace unlocked! Ready in your Active Mentees list.
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
          {onOpenWorkspace && (
            <Button
              size="sm"
              className="bg-emerald-600 text-white hover:bg-emerald-700 text-xs shadow-xs font-semibold"
              onClick={() => onOpenWorkspace(match)}
            >
              Open Workspace
            </Button>
          )}
          {onDismiss && (
            <Button
              size="sm"
              variant="ghost"
              className="text-xs text-emerald-800 hover:bg-emerald-100/80"
              onClick={() => onDismiss(match.id)}
            >
              Dismiss
            </Button>
          )}
        </div>
      </div>
    );
  }

  if (actionState === "declined" || match.status === "declined") {
    return (
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 shadow-xs transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 opacity-90 animate-in fade-in duration-300">
        <div className="flex items-center gap-3">
          <div className="grid size-9 place-items-center rounded-full bg-slate-200 text-slate-600 shrink-0">
            <XCircle className="size-5" />
          </div>
          <div>
            <div className="font-semibold text-slate-800 line-through">
              {match.mentee?.full_name ?? "Founder"}
            </div>
            <div className="text-xs text-muted-foreground mt-0.5">
              Request declined. Returned to programme team for reassignment.
            </div>
          </div>
        </div>
        {onDismiss && (
          <Button
            size="sm"
            variant="ghost"
            className="text-xs text-muted-foreground hover:bg-slate-200 self-end sm:self-auto"
            onClick={() => onDismiss(match.id)}
          >
            Dismiss
          </Button>
        )}
      </div>
    );
  }

  return (
    <>
      <div className="card-soft flex flex-col sm:flex-row sm:items-center justify-between p-4 gap-3">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-navy text-base">
              {match.mentee?.full_name ?? "Mentee"}
            </span>
            {match.status === "assigned" && (
              <Pill tone="gold" className="text-[10px] uppercase font-bold">
                Assigned by Admin
              </Pill>
            )}
          </div>
          <div className="text-xs text-muted-foreground mt-0.5">
            {match.pathway === "virtual_incubation" ? "Virtual incubation" : "Career growth"}
            {match.ventures?.business_name ? ` · ${match.ventures.business_name}` : ""}
          </div>
          <div
            className={`mt-1 text-xs ${wouldExceed ? "font-medium text-amber-700" : "text-muted-foreground"}`}
          >
            You're at {activeCount} of {capacity} stated capacity
          </div>
        </div>
        <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
          <Button
            size="sm"
            variant="outline"
            onClick={() => setShowDeclineDialog(true)}
            disabled={isWorking}
            className="text-xs"
          >
            <XCircle className="size-3.5 mr-1 text-muted-foreground" /> Decline
          </Button>
          <Button
            size="sm"
            className="bg-navy text-navy-foreground hover:bg-navy/90 text-xs min-w-[100px]"
            onClick={handleAcceptClick}
            disabled={isWorking}
          >
            {actionState === "accepting" ? (
              <>
                <Loader2 className="size-3.5 mr-1.5 animate-spin" />
                Accepting...
              </>
            ) : (
              <>
                <CheckCircle2 className="size-3.5 mr-1 text-emerald-400" />
                Accept
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Decline Reason Dialog */}
      <Dialog open={showDeclineDialog} onOpenChange={setShowDeclineDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Decline Mentorship Request</DialogTitle>
            <DialogDescription>
              Please let us know why you cannot take on {match.mentee?.full_name ?? "this founder"}.
              This helps the admin team reassign them to another suitable mentor.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <Label htmlFor="decline-reason">
              Reason for declining <span className="text-rose-500">*</span>
            </Label>
            <Textarea
              id="decline-reason"
              placeholder="e.g. Schedule at full capacity, mismatch in domain expertise, on leave..."
              value={declineReason}
              onChange={(e) => setDeclineReason(e.target.value)}
              rows={3}
              className="text-xs"
            />
          </div>
          <div className="flex justify-end gap-2 mt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowDeclineDialog(false)}
              disabled={isWorking}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleConfirmDecline}
              disabled={isWorking || !declineReason.trim()}
              className="min-w-[125px]"
            >
              {actionState === "declining" ? (
                <>
                  <Loader2 className="size-3.5 mr-1.5 animate-spin" />
                  Declining...
                </>
              ) : (
                "Confirm Decline"
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* In-app Capacity Warning Dialog (no browser window.confirm!) */}
      <AlertDialog open={showCapacityAlert} onOpenChange={setShowCapacityAlert}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Capacity Headroom Warning</AlertDialogTitle>
            <AlertDialogDescription>
              You're already supporting {activeCount} of your stated {capacity} active mentee
              capacity. Accepting this request will put you over capacity. You can still accept if
              you have the bandwidth!
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Go Back</AlertDialogCancel>
            <AlertDialogAction
              className="bg-navy text-white hover:bg-navy/90"
              onClick={() => {
                setShowCapacityAlert(false);
                doAccept();
              }}
            >
              Accept Anyway
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

function MilestoneReviewSection() {
  return <MentorDeliverablesReview />;
}

/**
 * Lets an approved mentor propose a course or bootcamp — free or paid.
 * Submitting only creates the course record and sends it into the same
 * admin review queue as every other course (courses_update_own_or_admin +
 * admin_set_approval — see 20260827083000_mentor_course_monetization.sql);
 * it is never published by this action alone, whether it's free or paid.
 *
 * NOTE: this intentionally stops at proposing the course. Building out the
 * actual lesson/module content still requires the admin course editor
 * (/admin/courses), which isn't yet scoped for a non-admin owner to use
 * safely — it currently lists every course in the system, not just theirs.
 * Extending it to mentors is the natural next step once this is live.
 */
function MentorContentSection() {
  const navigate = useNavigate();
  const { data: myCourses = [], isLoading } = useMyCourses();
  const { data: earnings = [] } = useMyCourseEarnings();
  const createCourse = useCreateCourse();
  const deleteCourse = useDeleteCourse();
  const [courseToDelete, setCourseToDelete] = useState<{ id: string; title: string } | null>(null);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState(() => {
    try {
      return sessionStorage.getItem("yerh_mentor_draft_title") || "";
    } catch {
      return "";
    }
  });
  const [description, setDescription] = useState(() => {
    try {
      return sessionStorage.getItem("yerh_mentor_draft_desc") || "";
    } catch {
      return "";
    }
  });
  const [pricingType, setPricingType] = useState<CoursePricingType>(() => {
    try {
      return (sessionStorage.getItem("yerh_mentor_draft_pricing") as CoursePricingType) || "free";
    } catch {
      return "free";
    }
  });
  const [price, setPrice] = useState(() => {
    try {
      return sessionStorage.getItem("yerh_mentor_draft_price") || "";
    } catch {
      return "";
    }
  });
  const [discountPercent, setDiscountPercent] = useState(() => {
    try {
      return sessionStorage.getItem("yerh_mentor_draft_discount") || "";
    } catch {
      return "";
    }
  });
  const [discountEndsAt, setDiscountEndsAt] = useState(() => {
    try {
      return sessionStorage.getItem("yerh_mentor_draft_discount_end") || "";
    } catch {
      return "";
    }
  });
  const [stage, setStage] = useState(() => {
    try {
      return sessionStorage.getItem("yerh_mentor_draft_stage") || "all";
    } catch {
      return "all";
    }
  });
  const [sector, setSector] = useState(() => {
    try {
      return sessionStorage.getItem("yerh_mentor_draft_sector") || "";
    } catch {
      return "";
    }
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    try {
      sessionStorage.setItem("yerh_mentor_draft_title", title);
      sessionStorage.setItem("yerh_mentor_draft_desc", description);
      sessionStorage.setItem("yerh_mentor_draft_pricing", pricingType);
      sessionStorage.setItem("yerh_mentor_draft_price", price);
      sessionStorage.setItem("yerh_mentor_draft_discount", discountPercent);
      sessionStorage.setItem("yerh_mentor_draft_discount_end", discountEndsAt);
      sessionStorage.setItem("yerh_mentor_draft_stage", stage);
      sessionStorage.setItem("yerh_mentor_draft_sector", sector);
    } catch {
      // ignore storage access issues
    }
  }, [title, description, pricingType, price, discountPercent, discountEndsAt, stage, sector]);

  const clearFieldError = (key: string) => {
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const totalEarned = earnings
    .filter((p) => p.status === "completed")
    .reduce((sum, p) => sum + Number(p.mentor_payout_amount), 0);

  const reset = () => {
    setTitle("");
    setDescription("");
    setPricingType("free");
    setPrice("");
    setDiscountPercent("");
    setDiscountEndsAt("");
    setStage("all");
    setSector("");
    setErrors({});
    try {
      sessionStorage.removeItem("yerh_mentor_draft_title");
      sessionStorage.removeItem("yerh_mentor_draft_desc");
      sessionStorage.removeItem("yerh_mentor_draft_pricing");
      sessionStorage.removeItem("yerh_mentor_draft_price");
      sessionStorage.removeItem("yerh_mentor_draft_discount");
      sessionStorage.removeItem("yerh_mentor_draft_discount_end");
      sessionStorage.removeItem("yerh_mentor_draft_stage");
      sessionStorage.removeItem("yerh_mentor_draft_sector");
    } catch {
      // ignore storage access issues
    }
  };

  const submit = async () => {
    const list = Number(price) || 0;
    const pct = Number(discountPercent) || 0;
    const newErrors: Record<string, string> = {};

    if (!title.trim()) {
      newErrors.title = "Course title is required.";
    }
    if (!description.trim()) {
      newErrors.description = "Short course description is required.";
    }
    if (pricingType !== "free" && list <= 0) {
      newErrors.price = "Price must be greater than zero.";
    }
    if (pricingType === "discounted" && (pct <= 0 || pct >= 100)) {
      newErrors.discountPercent = "Discount percentage must be between 1% and 99%.";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      const firstMsg = Object.values(newErrors)[0];
      toast.error("Please fill in missing required fields", { description: firstMsg });
      return;
    }

    try {
      const created = await createCourse.mutateAsync({
        title: title.trim(),
        description: description.trim(),
        pass_mark_percentage: 70,
        pricing_type: pricingType,
        price_amount: pricingType === "free" ? null : list,
        discount_percent: pricingType === "discounted" ? pct : null,
        discount_ends_at:
          pricingType === "discounted" && discountEndsAt
            ? new Date(`${discountEndsAt}T23:59:59Z`).toISOString()
            : null,
        recommended_stage: stage === "all" ? [] : [stage],
        sector: sector || undefined,
        approval_status: "pending",
      });
      toast.success("Course proposed! Opening course editor...", {
        description:
          "You can now add curriculum modules, sub-topics, materials, and quizzes. Once ready, it will be reviewed by admin for publishing.",
      });
      setOpen(false);
      reset();
      if (created?.id) {
        navigate(`/dashboard/mentor/courses/${created.id}/edit`);
      }
    } catch (err) {
      toast.error("Couldn't submit course", { description: (err as Error).message });
    }
  };

  const handleDeleteCourse = async () => {
    if (!courseToDelete) return;
    try {
      await deleteCourse.mutateAsync(courseToDelete.id);
      toast.success("Course deleted", { description: courseToDelete.title });
      setCourseToDelete(null);
    } catch (err: any) {
      toast.error("Failed to delete course", { description: err.message });
    }
  };

  return (
    <section className="mt-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SectionTitle
          title="Courses & bootcamps"
          subtitle="Share what you know — free or paid. Everything goes through the same review as any other course."
        />
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="bg-navy text-navy-foreground hover:bg-navy/90">
              <BookOpen className="size-4" /> Propose a course
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Propose a course or bootcamp</DialogTitle>
              <DialogDescription>
                This submits it for admin review — it won't be visible to anyone until approved.
                Your draft is automatically saved as you type.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="mc-title" className="flex items-center gap-1 font-medium">
                  Title <span className="text-rose-500">*</span>
                </Label>
                <Input
                  id="mc-title"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    clearFieldError("title");
                  }}
                  placeholder="e.g. Scaling Agri-Ventures in East Africa"
                  className={errors.title ? "border-rose-500 ring-1 ring-rose-500/30" : ""}
                />
                {errors.title && (
                  <p className="text-xs text-rose-500 mt-1 flex items-center gap-1 font-medium">
                    <AlertCircle className="size-3.5 shrink-0" /> {errors.title}
                  </p>
                )}
              </div>
              <div>
                <Label htmlFor="mc-desc" className="flex items-center gap-1 font-medium">
                  Description <span className="text-rose-500">*</span>
                </Label>
                <Textarea
                  id="mc-desc"
                  rows={3}
                  value={description}
                  onChange={(e) => {
                    setDescription(e.target.value);
                    clearFieldError("description");
                  }}
                  placeholder="What will learners achieve in this course?"
                  className={errors.description ? "border-rose-500 ring-1 ring-rose-500/30" : ""}
                />
                {errors.description && (
                  <p className="text-xs text-rose-500 mt-1 flex items-center gap-1 font-medium">
                    <AlertCircle className="size-3.5 shrink-0" /> {errors.description}
                  </p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="stage">Recommended Stage</Label>
                <Select value={stage} onValueChange={setStage}>
                  <SelectTrigger id="stage">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Stages</SelectItem>
                    <SelectItem value="idea">Idea</SelectItem>
                    <SelectItem value="validation">Validation</SelectItem>
                    <SelectItem value="mvp">MVP</SelectItem>
                    <SelectItem value="early_growth">Early Growth</SelectItem>
                    <SelectItem value="scaling">Scaling</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="sector">Sector (Optional)</Label>
                <Input
                  id="sector"
                  placeholder="e.g. Fintech, Agtech..."
                  value={sector}
                  onChange={(e) => setSector(e.target.value)}
                />
              </div>
              <div>
                <Label>Pricing</Label>
                <Select
                  value={pricingType}
                  onValueChange={(v) => {
                    setPricingType(v as CoursePricingType);
                    clearFieldError("price");
                    clearFieldError("discountPercent");
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {COURSE_PRICING_TYPES.map((p) => (
                      <SelectItem key={p.value} value={p.value}>
                        {p.label} — {p.hint}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {pricingType !== "free" && (
                <div>
                  <Label htmlFor="mc-price" className="flex items-center gap-1 font-medium">
                    {pricingType === "discounted" ? "List price (KES)" : "Price (KES)"}{" "}
                    <span className="text-rose-500">*</span>
                  </Label>
                  <Input
                    id="mc-price"
                    type="number"
                    min="1"
                    value={price}
                    onChange={(e) => {
                      setPrice(e.target.value);
                      clearFieldError("price");
                    }}
                    placeholder="e.g. 2500"
                    className={errors.price ? "border-rose-500 ring-1 ring-rose-500/30" : ""}
                  />
                  {errors.price ? (
                    <p className="text-xs text-rose-500 mt-1 flex items-center gap-1 font-medium">
                      <AlertCircle className="size-3.5 shrink-0" /> {errors.price}
                    </p>
                  ) : (
                    <p className="mt-1 text-xs text-muted-foreground">
                      YERH takes a share of each payment to support the platform — the split is
                      shown on your earnings before anything is paid out, never a surprise
                      deduction.
                    </p>
                  )}
                </div>
              )}
              {pricingType === "discounted" && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="mc-discount" className="flex items-center gap-1 font-medium">
                      Discount % <span className="text-rose-500">*</span>
                    </Label>
                    <Input
                      id="mc-discount"
                      type="number"
                      min="1"
                      max="99"
                      value={discountPercent}
                      onChange={(e) => {
                        setDiscountPercent(e.target.value);
                        clearFieldError("discountPercent");
                      }}
                      placeholder="e.g. 20"
                      className={
                        errors.discountPercent ? "border-rose-500 ring-1 ring-rose-500/30" : ""
                      }
                    />
                    {errors.discountPercent && (
                      <p className="text-xs text-rose-500 mt-1 flex items-center gap-1 font-medium">
                        <AlertCircle className="size-3.5 shrink-0" /> {errors.discountPercent}
                      </p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="mc-discount-end">Offer ends (optional)</Label>
                    <Input
                      id="mc-discount-end"
                      type="date"
                      value={discountEndsAt}
                      onChange={(e) => setDiscountEndsAt(e.target.value)}
                    />
                  </div>
                  {Number(price) > 0 && Number(discountPercent) > 0 && (
                    <p className="col-span-2 text-xs text-muted-foreground">
                      Learners pay KES{" "}
                      {(
                        Math.round(Number(price) * (100 - Number(discountPercent))) / 100
                      ).toLocaleString()}{" "}
                      instead of KES {Number(price).toLocaleString()}.
                    </p>
                  )}
                </div>
              )}
            </div>
            <DialogFooter className="flex items-center justify-between sm:justify-between w-full pt-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={reset}
                className="text-xs text-muted-foreground hover:text-navy"
              >
                Clear draft
              </Button>
              <div className="flex items-center gap-2">
                <Button variant="outline" onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={submit}
                  disabled={createCourse.isPending}
                  className="bg-navy text-navy-foreground hover:bg-navy/90"
                >
                  {createCourse.isPending ? "Submitting..." : "Submit for review"}
                </Button>
              </div>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {earnings.some((p) => p.status === "completed") && (
        <div className="card-soft mt-4 flex items-center gap-3 p-4">
          <div className="grid size-9 place-items-center rounded-md bg-accent text-navy">
            <Wallet className="size-4" />
          </div>
          <div>
            <div className="text-xs text-muted-foreground">Your earnings so far</div>
            <div className="font-semibold text-navy">KES {totalEarned.toLocaleString()}</div>
          </div>
        </div>
      )}

      {isLoading && <Skeleton className="mt-4 h-16 rounded-xl" />}

      {!isLoading && myCourses.length === 0 && (
        <div className="mt-4">
          <EmptyHint>You haven't proposed any courses yet.</EmptyHint>
        </div>
      )}

      {myCourses.length > 0 && (
        <div className="mt-4 grid gap-2 md:grid-cols-2">
          {myCourses.map((c) => (
            <div
              key={c.id}
              className="card-soft flex flex-col items-start gap-4 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <div className="truncate text-sm font-medium text-navy">{c.title}</div>
                <div className="text-xs text-muted-foreground mt-1 flex items-center gap-1.5">
                  {(() => {
                    const p = formatCoursePrice(c);
                    return (
                      <>
                        <span className={p.isFree ? "text-emerald-600" : "text-navy font-medium"}>
                          {p.now}
                        </span>
                        {p.was && <span className="line-through opacity-60">{p.was}</span>}
                        {p.discountLabel && (
                          <span className="rounded-full bg-gold/20 px-2 py-0.5 text-[10px] font-semibold text-navy">
                            {p.discountLabel}
                          </span>
                        )}
                      </>
                    );
                  })()}
                </div>
                <div className="mt-2 flex items-center gap-1.5 flex-wrap">
                  <Pill
                    tone={
                      c.approval_status === "approved"
                        ? "success"
                        : c.approval_status === "rejected"
                          ? "danger"
                          : "gold"
                    }
                  >
                    {c.approval_status ? c.approval_status.toUpperCase() : "PENDING"}
                  </Pill>
                  <Pill tone={c.is_published ? "navy" : "default"}>
                    {c.is_published ? "Published" : "Draft"}
                  </Pill>
                </div>
              </div>

              <div className="shrink-0 flex items-center gap-2">
                <Button asChild size="sm" variant="outline" className="h-8">
                  <Link to={`/dashboard/mentor/courses/${c.id}/edit`}>Edit Content</Link>
                </Button>
                {c.is_published && (
                  <Button
                    asChild
                    size="sm"
                    variant="ghost"
                    className="h-8 text-xs text-navy"
                    title="View live course"
                  >
                    <Link to={`/courses/${c.id}`}>
                      <ExternalLink className="size-3.5 mr-1" /> View
                    </Link>
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-8 px-2 text-rose-600 hover:text-rose-700 hover:bg-rose-50"
                  onClick={() => setCourseToDelete({ id: c.id, title: c.title })}
                  title="Delete course"
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <AlertDialog
        open={!!courseToDelete}
        onOpenChange={(open) => !open && setCourseToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Course</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete <strong>{courseToDelete?.title}</strong>? All modules,
              lessons, and content will be permanently removed. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteCourse}
              disabled={deleteCourse.isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteCourse.isPending ? "Deleting…" : "Delete course"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
