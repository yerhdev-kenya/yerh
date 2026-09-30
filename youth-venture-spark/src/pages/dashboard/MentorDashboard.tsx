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
import { MentorshipWorkspace } from "@/components/mentorship/MentorshipWorkspace";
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
  Trash2,
  ExternalLink,
} from "lucide-react";

type MatchRow = MentorshipMatchWithProfiles;

export default function MentorDashboard() {
  const { user } = useAuth();
  const { data: profile, isLoading: profileLoading } = useMyMentorProfile();
  const { data: matches } = useMyMentorshipMatches();
  const { data: submissionQueue = [] } = useMentorSubmissionQueue();
  const [workspaceMatch, setWorkspaceMatch] = useState<MatchRow | null>(null);

  const myMatches = (matches ?? []).filter((m) => m.mentor_id === user?.id);
  const pending = myMatches.filter((m) => m.status === "pending");
  const active = myMatches.filter((m) => m.status === "active");
  const history = myMatches.filter((m) => m.status === "completed" || m.status === "terminated");
  const pendingSubmissions = submissionQueue.filter((s) => s.status === "pending");
  const [showPendingModal, setShowPendingModal] = useState(false);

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
      description: "Signing off the final milestone releases their incubation certificate.",
      onClick: () =>
        document.getElementById("milestones-section")?.scrollIntoView({ behavior: "smooth" }),
    },
    active.length > 0 && {
      key: "session",
      icon: <Calendar className="size-5" />,
      title: "Log a mentorship session",
      description: `You're supporting ${active.length} active mentee${active.length === 1 ? "" : "s"} right now.`,
      onClick: () => {
        if (active.length === 1) setWorkspaceMatch(active[0]);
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
        <Tabs defaultValue="requests" className="mt-6">
          <TabsList className="mb-8 flex w-full max-w-3xl bg-transparent gap-2 border-b-2 border-navy p-0 h-14 overflow-x-auto overflow-y-hidden no-scrollbar">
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
              {pending.length === 0 ? (
                <EmptyHint>No pending requests right now.</EmptyHint>
              ) : (
                <div className="space-y-3">
                  {pending.map((r) => (
                    <RequestRow
                      key={r.id}
                      match={r}
                      activeCount={active.length}
                      capacity={profile.mentorship_capacity}
                    />
                  ))}
                </div>
              )}
            </div>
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
                        onClick={() => setWorkspaceMatch(m)}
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
                      <Pill tone={m.status === "completed" ? "success" : "danger"}>{m.status}</Pill>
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
      )}

      <MentorshipWorkspace
        match={workspaceMatch}
        viewerId={user?.id ?? ""}
        onClose={() => setWorkspaceMatch(null)}
      />
      <Dialog open={showPendingModal} onOpenChange={setShowPendingModal}>
        <DialogContent className="sm:max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Pending Requests</DialogTitle>
            <DialogDescription>
              Review founders who have requested you as a mentor.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-4">
            {pending.map((r) => (
              <RequestRow
                key={r.id}
                match={r}
                activeCount={active.length}
                capacity={profile?.mentorship_capacity ?? 1}
              />
            ))}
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
}: {
  match: MatchRow;
  activeCount: number;
  capacity: number;
}) {
  const updateStatus = useUpdateMatchStatus();
  const wouldExceed = activeCount >= capacity;

  function accept() {
    if (wouldExceed) {
      const proceed = window.confirm(
        `You're already supporting ${activeCount} of your stated ${capacity}. Accepting this ` +
          `will put you over — you can still say yes, this is just making sure it's on purpose.`,
      );
      if (!proceed) return;
    }
    updateStatus.mutate(
      { matchId: match.id, status: "active" },
      {
        onSuccess: () =>
          toast.success(`You're now mentoring ${match.mentee?.full_name ?? "this founder"}.`),
        onError: (err: Error) => toast.error(err.message || "Could not accept this request."),
      },
    );
  }

  function decline() {
    updateStatus.mutate(
      { matchId: match.id, status: "terminated" },
      {
        onSuccess: () => toast.success("Request declined."),
        onError: (err: Error) => toast.error(err.message || "Could not decline this request."),
      },
    );
  }

  return (
    <div className="card-soft flex items-center justify-between p-4">
      <div>
        <div className="font-semibold text-navy">{match.mentee?.full_name ?? "Mentee"}</div>
        <div className="text-xs text-muted-foreground">
          {match.pathway === "virtual_incubation" ? "Virtual incubation" : "Career growth"}
        </div>
        <div
          className={`mt-0.5 text-xs ${wouldExceed ? "font-medium text-amber-700" : "text-muted-foreground"}`}
        >
          You're at {activeCount} of {capacity} stated capacity
        </div>
      </div>
      <div className="flex gap-2">
        <Button size="sm" variant="outline" onClick={decline} disabled={updateStatus.isPending}>
          <XCircle className="size-4" /> Decline
        </Button>
        <Button
          size="sm"
          className="bg-navy text-navy-foreground hover:bg-navy/90"
          onClick={accept}
          disabled={updateStatus.isPending}
        >
          <CheckCircle2 className="size-4" /> Accept
        </Button>
      </div>
    </div>
  );
}

function MilestoneReviewSection() {
  const { data: submissions = [], isLoading: submissionsLoading } = useMentorSubmissionQueue();
  const { data: matches = [], isLoading: matchesLoading } = useMyMentorshipMatches();
  const { user } = useAuth();
  const validate = useValidateMilestone();
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [historyOpen, setHistoryOpen] = useState<Record<string, boolean>>({});

  const isLoading = submissionsLoading || matchesLoading;
  const myMatches = matches.filter((m) => m.mentor_id === user?.id);

  // Group submissions creatively by venture
  const groups = useMemo(() => {
    const map = new Map<
      string,
      {
        ventureName: string;
        menteeName: string;
        pending: typeof submissions;
        reviewed: typeof submissions;
      }
    >();

    for (const sub of submissions) {
      // Find the specific mentorship match for this submission
      const match = myMatches.find((m) => {
        if (sub.venture_id && m.venture_id === sub.venture_id) return true;
        if (sub.ventures?.owner_id && m.mentee_id === sub.ventures.owner_id) return true;
        return false;
      });

      // Use a highly unique key to ensure orphaned/corrupted submissions don't pile into one area
      const groupKey = match?.id || `unbound_${sub.venture_id || sub.id}`;

      if (!map.has(groupKey)) {
        map.set(groupKey, {
          ventureName: sub.ventures?.business_name || "Unknown Venture",
          menteeName: match?.mentee?.full_name || sub.mentee?.full_name || "Mentee",
          pending: [],
          reviewed: [],
        });
      }

      if (sub.status === "pending") {
        map.get(groupKey)!.pending.push(sub);
      } else {
        map.get(groupKey)!.reviewed.push(sub);
      }
    }

    return Array.from(map.entries());
  }, [submissions, myMatches]);

  const decide = async (id: string, status: "complete" | "needs_revision") => {
    try {
      await validate.mutateAsync({ submissionId: id, status, mentorNotes: notes[id] });
      toast.success(status === "complete" ? "Milestone signed off" : "Sent back for revision");
      setNotes((n) => ({ ...n, [id]: "" }));
    } catch (err) {
      toast.error("Couldn't record your decision", { description: (err as Error).message });
    }
  };

  const toggleHistory = (groupId: string) => {
    setHistoryOpen((prev) => ({ ...prev, [groupId]: !prev[groupId] }));
  };

  if (!isLoading && submissions.length === 0) return null;

  return (
    <section id="milestones-section" className="mt-8">
      <SectionTitle
        title="Milestone Validation Queue"
        subtitle="Review and sign off on deliverables submitted by the ventures you are incubating."
      />

      {isLoading && <Skeleton className="h-28 rounded-xl" />}

      {!isLoading && submissions.length === 0 && (
        <EmptyHint>No submissions awaiting review.</EmptyHint>
      )}

      <div className="space-y-6">
        {groups.map(([groupId, group]) => {
          if (group.pending.length === 0 && group.reviewed.length === 0) return null;

          return (
            <div key={groupId} className="card-soft overflow-hidden">
              <div className="bg-navy p-4 text-white">
                <div className="flex items-center gap-2">
                  <Building2 className="size-5 text-gold" />
                  <h3 className="font-semibold text-lg">{group.ventureName}</h3>
                </div>
                <div className="text-sm text-white/70 mt-1 flex items-center gap-1.5">
                  <User className="size-4" /> Founder: {group.menteeName}
                </div>
              </div>

              <div className="p-4 bg-slate-50/50">
                {group.pending.length > 0 ? (
                  <div className="space-y-4">
                    {group.pending.map((sub) => (
                      <div
                        key={sub.id}
                        className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <div className="font-semibold text-navy">
                              Stage {sub.incubation_milestones?.stage_number ?? "?"}:{" "}
                              {sub.incubation_milestones?.stage_name ?? "Milestone"}
                            </div>
                            <div className="mt-1">
                              <Pill tone="warning">Awaiting Review</Pill>
                            </div>
                          </div>

                          {sub.submission_file_url && (
                            <a
                              href={sub.submission_file_url}
                              target="_blank"
                              rel="noreferrer"
                              className="text-sm font-semibold text-navy bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-md transition-colors flex items-center gap-1.5"
                            >
                              <ClipboardCheck className="size-4" />
                              View Deliverable
                            </a>
                          )}
                        </div>

                        <Textarea
                          rows={2}
                          className="mt-4 border-slate-200 focus-visible:ring-gold"
                          placeholder="Feedback for the founder (required if sending back for revision)"
                          value={notes[sub.id] ?? ""}
                          onChange={(e) => setNotes((n) => ({ ...n, [sub.id]: e.target.value }))}
                        />

                        <div className="mt-4 flex flex-wrap gap-2 pt-4 border-t border-slate-100">
                          <Button
                            size="sm"
                            onClick={() => decide(sub.id, "complete")}
                            disabled={validate.isPending}
                            className="bg-emerald-600 text-white hover:bg-emerald-700"
                          >
                            <CheckCircle2 className="size-4 mr-1.5" />
                            Sign off & Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => decide(sub.id, "needs_revision")}
                            disabled={validate.isPending}
                            className="text-rose-600 border-rose-200 hover:bg-rose-50"
                          >
                            <AlertCircle className="size-4 mr-1.5" />
                            Request Revision
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-sm text-slate-500 bg-white border border-slate-200 rounded-lg p-3 text-center">
                    All caught up! No pending deliverables.
                  </div>
                )}

                {group.reviewed.length > 0 && (
                  <div className="mt-4">
                    <button
                      onClick={() => toggleHistory(groupId)}
                      className="flex items-center justify-between w-full p-3 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
                    >
                      <div className="flex items-center gap-2 font-medium text-slate-700 text-sm">
                        <History className="size-4" />
                        Milestone History ({group.reviewed.length} Reviewed)
                      </div>
                      {historyOpen[groupId] ? (
                        <ChevronUp className="size-4" />
                      ) : (
                        <ChevronDown className="size-4" />
                      )}
                    </button>

                    {historyOpen[groupId] && (
                      <div className="mt-2 space-y-2 pl-4 border-l-2 border-slate-200 ml-2">
                        {group.reviewed.map((sub) => (
                          <div
                            key={sub.id}
                            className="bg-white border border-slate-200 rounded-lg p-3"
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-medium text-navy">
                                Stage {sub.incubation_milestones?.stage_number ?? "?"}:{" "}
                                {sub.incubation_milestones?.stage_name ?? "Milestone"}
                              </span>
                              <Pill tone={sub.status === "complete" ? "success" : "danger"}>
                                {sub.status === "complete" ? "Signed Off" : "Needs Revision"}
                              </Pill>
                            </div>
                            {sub.mentor_notes && (
                              <div className="mt-2 text-xs text-slate-600 bg-slate-50 p-2 rounded-md">
                                <strong>Your Feedback:</strong> {sub.mentor_notes}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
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
    } catch {}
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
    } catch {}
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
                        ? "green"
                        : c.approval_status === "rejected"
                          ? "red"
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
