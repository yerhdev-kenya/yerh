import { useState } from "react";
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
import { useMentorSubmissionQueue, useValidateMilestone } from "@/hooks/useIncubation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
  useMentorshipSessions,
  useScheduleSession,
  useUpdateSession,
} from "@/hooks/useMentorship";
import { useAuth } from "@/app/auth-context";
import type { MentorProfile, MentorshipMatch, MentorshipSession, Profile } from "@/lib/rows";
import {
  Users,
  Calendar,
  CheckCircle2,
  XCircle,
  Clock,
  MessageSquare,
  ClipboardCheck,
} from "lucide-react";

type MatchRow = MentorshipMatch & { mentor: Profile | null; mentee: Profile | null };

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

  const nextActions = [
    pending.length > 0 && {
      key: "requests",
      icon: <Users className="size-5" />,
      title: `Respond to ${pending.length} pending request${pending.length === 1 ? "" : "s"}`,
      description: "A founder is waiting to hear back from you.",
      to: "/mentor",
    },
    pendingSubmissions.length > 0 && {
      key: "milestones",
      icon: <ClipboardCheck className="size-5" />,
      title: `Validate ${pendingSubmissions.length} milestone submission${pendingSubmissions.length === 1 ? "" : "s"}`,
      description: "Signing off the final milestone releases their incubation certificate.",
      to: "/mentor",
    },
    active.length > 0 && {
      key: "session",
      icon: <Calendar className="size-5" />,
      title: "Log a mentorship session",
      description: `You're supporting ${active.length} active mentee${active.length === 1 ? "" : "s"} right now.`,
      to: "/mentor",
    },
  ].filter(Boolean) as NextAction[];

  return (
    <AppShell title="Mentor hub" subtitle="Sessions, requests and the founders you're supporting.">
      {profileLoading && (
        <div className="text-sm text-muted-foreground">Loading your mentor profile…</div>
      )}

      {!profileLoading && !profile && <CreateMentorProfileForm />}

      {!profileLoading && profile && (
        <>
          <MentorProfileCard profile={profile} />

          <NextActionsCard actions={nextActions} />

          <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
            <StatCard
              label="Pending requests"
              value={pending.length}
              icon={<Users className="size-5" />}
              accent
            />
            <StatCard
              label="Active mentees"
              value={active.length}
              icon={<CheckCircle2 className="size-5" />}
            />
            <StatCard
              label="Past mentorships"
              value={history.length}
              icon={<Clock className="size-5" />}
            />
            <StatCard
              label="Profile status"
              value={profile.approval_status === "approved" ? "Approved" : profile.approval_status}
              icon={<Users className="size-5" />}
            />
          </div>

          {profile.approval_status !== "approved" && (
            <div className="mt-6">
              <EmptyHint>
                Your mentor profile is <b>{profile.approval_status}</b>. Once an administrator
                approves it, you'll appear in the public mentor directory and can be matched with
                mentees.
              </EmptyHint>
            </div>
          )}

          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <div>
              <SectionTitle title="Incoming requests" />
              {pending.length === 0 ? (
                <EmptyHint>No pending requests right now.</EmptyHint>
              ) : (
                <div className="space-y-3">
                  {pending.map((r) => (
                    <RequestRow key={r.id} match={r} />
                  ))}
                </div>
              )}
            </div>
            <div>
              <SectionTitle title="Founders you support" />
              {active.length === 0 ? (
                <EmptyHint>No active mentees yet.</EmptyHint>
              ) : (
                <div className="space-y-3">
                  {active.map((m) => (
                    <div key={m.id} className="card-soft flex items-center justify-between p-4">
                      <div className="flex items-center gap-3">
                        <div className="grid size-9 place-items-center rounded-md bg-accent text-navy">
                          <CheckCircle2 className="size-4" />
                        </div>
                        <div>
                          <div className="font-semibold text-navy">
                            {m.mentee?.full_name ?? "Mentee"}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {m.pathway === "virtual_incubation"
                              ? "Virtual incubation"
                              : "Career growth"}
                          </div>
                        </div>
                      </div>
                      <Button size="sm" variant="outline" onClick={() => setWorkspaceMatch(m)}>
                        <MessageSquare className="size-4" /> Workspace
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <MilestoneReviewSection />

          {history.length > 0 && (
            <section className="mt-8">
              <SectionTitle title="Past mentorships" />
              <div className="grid gap-3 md:grid-cols-2">
                {history.map((m) => (
                  <div key={m.id} className="card-soft flex items-center justify-between p-4">
                    <div>
                      <div className="font-semibold text-navy">
                        {m.mentee?.full_name ?? "Mentee"}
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
        </>
      )}

      <MentorshipWorkspaceDialog match={workspaceMatch} onClose={() => setWorkspaceMatch(null)} />
    </AppShell>
  );
}

function MentorProfileCard({ profile }: { profile: MentorProfile }) {
  const [editing, setEditing] = useState(false);

  if (editing) {
    return <CreateMentorProfileForm existing={profile} onDone={() => setEditing(false)} />;
  }

  return (
    <div className="card-soft flex flex-wrap items-start justify-between gap-4 p-5">
      <div>
        <div className="flex items-center gap-2">
          <h3 className="font-display text-lg font-semibold text-navy">Your mentor profile</h3>
          <Pill
            tone={
              profile.approval_status === "approved"
                ? "success"
                : profile.approval_status === "rejected"
                  ? "danger"
                  : "warning"
            }
          >
            {profile.approval_status}
          </Pill>
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {profile.industry_sectors.map((s) => (
            <Pill key={s} tone="navy">
              {s}
            </Pill>
          ))}
          {profile.expertise.map((s) => (
            <Pill key={s}>{s}</Pill>
          ))}
        </div>
        <div className="mt-2 text-xs text-muted-foreground">
          {profile.years_experience} yrs experience · capacity for {profile.mentorship_capacity}{" "}
          mentees
        </div>
      </div>
      <Button size="sm" variant="outline" onClick={() => setEditing(true)}>
        Edit profile
      </Button>
    </div>
  );
}

function CreateMentorProfileForm({
  existing,
  onDone,
}: {
  existing?: MentorProfile;
  onDone?: () => void;
}) {
  const [expertise, setExpertise] = useState(existing?.expertise.join(", ") ?? "");
  const [industrySectors, setIndustrySectors] = useState(
    existing?.industry_sectors.join(", ") ?? "",
  );
  const [yearsExperience, setYearsExperience] = useState(String(existing?.years_experience ?? ""));
  const [capacity, setCapacity] = useState(String(existing?.mentorship_capacity ?? 3));

  const createProfile = useCreateMentorProfile();
  const updateProfile = useUpdateMentorProfile();
  const pending = createProfile.isPending || updateProfile.isPending;

  function handleSubmit() {
    const expertiseArr = expertise
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const sectorsArr = industrySectors
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const years = Number(yearsExperience);
    const cap = Number(capacity);

    if (expertiseArr.length === 0 || sectorsArr.length === 0) {
      toast.error("Add at least one expertise area and one industry sector.");
      return;
    }
    if (!Number.isFinite(years) || years < 0) {
      toast.error("Enter a valid number of years of experience.");
      return;
    }
    if (!Number.isFinite(cap) || cap < 1) {
      toast.error("Mentorship capacity must be at least 1.");
      return;
    }

    if (existing) {
      updateProfile.mutate(
        {
          expertise: expertiseArr,
          industry_sectors: sectorsArr,
          years_experience: years,
          mentorship_capacity: cap,
        },
        {
          onSuccess: () => {
            toast.success("Mentor profile updated.");
            onDone?.();
          },
          onError: (err: Error) => toast.error(err.message || "Could not update your profile."),
        },
      );
    } else {
      createProfile.mutate(
        {
          expertise: expertiseArr,
          industry_sectors: sectorsArr,
          years_experience: years,
          mentorship_capacity: cap,
        },
        {
          onSuccess: () => toast.success("Mentor profile submitted. It's pending admin approval."),
          onError: (err: Error) => toast.error(err.message || "Could not create your profile."),
        },
      );
    }
  }

  return (
    <div className="card-soft p-6">
      <SectionTitle
        title={existing ? "Edit your mentor profile" : "Create your mentor profile"}
        subtitle={
          existing
            ? undefined
            : "Profiles start pending and are reviewed by an admin before you appear in the public directory."
        }
      />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="md:col-span-2">
          <Label htmlFor="expertise">Expertise (comma-separated)</Label>
          <Input
            id="expertise"
            value={expertise}
            onChange={(e) => setExpertise(e.target.value)}
            placeholder="e.g. Go-to-market, Pricing, Fundraising"
            className="mt-1.5"
          />
        </div>
        <div className="md:col-span-2">
          <Label htmlFor="sectors">Industry sectors (comma-separated)</Label>
          <Input
            id="sectors"
            value={industrySectors}
            onChange={(e) => setIndustrySectors(e.target.value)}
            placeholder="e.g. Agritech, Fintech, Health"
            className="mt-1.5"
          />
        </div>
        <div>
          <Label htmlFor="years">Years of experience</Label>
          <Input
            id="years"
            type="number"
            min={0}
            value={yearsExperience}
            onChange={(e) => setYearsExperience(e.target.value)}
            className="mt-1.5"
          />
        </div>
        <div>
          <Label htmlFor="capacity">Mentorship capacity</Label>
          <Input
            id="capacity"
            type="number"
            min={1}
            value={capacity}
            onChange={(e) => setCapacity(e.target.value)}
            className="mt-1.5"
          />
        </div>
      </div>
      <div className="mt-5 flex gap-2">
        <Button
          className="bg-navy text-navy-foreground hover:bg-navy/90"
          onClick={handleSubmit}
          disabled={pending}
        >
          {pending ? "Saving…" : existing ? "Save changes" : "Submit profile"}
        </Button>
        {existing && (
          <Button variant="outline" onClick={onDone} disabled={pending}>
            Cancel
          </Button>
        )}
      </div>
    </div>
  );
}

function RequestRow({ match }: { match: MatchRow }) {
  const updateStatus = useUpdateMatchStatus();

  function accept() {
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

function MentorshipWorkspaceDialog({
  match,
  onClose,
}: {
  match: MatchRow | null;
  onClose: () => void;
}) {
  const { data: sessions } = useMentorshipSessions(match?.id);
  const scheduleSession = useScheduleSession();
  const [when, setWhen] = useState("");

  function handleSchedule() {
    if (!match || !when) return;
    const iso = new Date(when).toISOString();
    scheduleSession.mutate(
      { match_id: match.id, scheduled_at: iso },
      {
        onSuccess: () => {
          toast.success("Session scheduled.");
          setWhen("");
        },
        onError: (err: Error) => toast.error(err.message || "Could not schedule the session."),
      },
    );
  }

  return (
    <Dialog open={!!match} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Mentorship with {match?.mentee?.full_name ?? "founder"}</DialogTitle>
          <DialogDescription>Schedule sessions and keep notes as you go.</DialogDescription>
        </DialogHeader>

        <div className="max-h-[60vh] space-y-4 overflow-y-auto pr-1">
          <div className="flex items-end gap-2 rounded-md border border-border bg-muted/30 p-3">
            <div className="flex-1">
              <Label htmlFor="sched">Schedule a new session</Label>
              <Input
                id="sched"
                type="datetime-local"
                value={when}
                onChange={(e) => setWhen(e.target.value)}
                className="mt-1.5"
              />
            </div>
            <Button
              className="bg-navy text-navy-foreground hover:bg-navy/90"
              onClick={handleSchedule}
              disabled={scheduleSession.isPending || !when}
            >
              <Calendar className="size-4" />{" "}
              {scheduleSession.isPending ? "Scheduling…" : "Schedule"}
            </Button>
          </div>

          {(!sessions || sessions.length === 0) && (
            <EmptyHint>No sessions yet. Schedule the first one above.</EmptyHint>
          )}

          {sessions?.map((s) => (
            <SessionEditor key={s.id} session={s} />
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function SessionEditor({ session }: { session: MentorshipSession }) {
  const [notes, setNotes] = useState(session.notes ?? "");
  const [actionItems, setActionItems] = useState(session.action_items ?? "");
  const [feedback, setFeedback] = useState(session.mentor_feedback ?? "");
  const [status, setStatus] = useState(session.status);
  const updateSession = useUpdateSession();

  function save() {
    updateSession.mutate(
      { id: session.id, notes, action_items: actionItems, mentor_feedback: feedback, status },
      {
        onSuccess: () => toast.success("Session updated."),
        onError: (err: Error) => toast.error(err.message || "Could not update the session."),
      },
    );
  }

  return (
    <div className="rounded-md border border-border p-3">
      <div className="flex items-center justify-between">
        <div className="text-sm font-medium text-navy">
          {new Date(session.scheduled_at).toLocaleString(undefined, {
            dateStyle: "medium",
            timeStyle: "short",
          })}
        </div>
        <Select value={status} onValueChange={(v) => setStatus(v as MentorshipSession["status"])}>
          <SelectTrigger className="h-7 w-32 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="scheduled">Scheduled</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="mt-3 grid gap-2">
        <div>
          <Label className="text-xs">Notes</Label>
          <Textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="mt-1"
            rows={2}
          />
        </div>
        <div>
          <Label className="text-xs">Action items</Label>
          <Textarea
            value={actionItems}
            onChange={(e) => setActionItems(e.target.value)}
            className="mt-1"
            rows={2}
          />
        </div>
        <div>
          <Label className="text-xs">Your feedback</Label>
          <Textarea
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            className="mt-1"
            rows={2}
          />
        </div>
        {session.mentee_feedback && (
          <div>
            <Label className="text-xs">Mentee feedback</Label>
            <p className="mt-1 rounded-md bg-muted/40 p-2 text-sm text-muted-foreground">
              {session.mentee_feedback}
            </p>
          </div>
        )}
      </div>

      <div className="mt-3 flex justify-end">
        <Button
          size="sm"
          className="bg-navy text-navy-foreground hover:bg-navy/90"
          onClick={save}
          disabled={updateSession.isPending}
        >
          {updateSession.isPending ? "Saving…" : "Save"}
        </Button>
      </div>
    </div>
  );
}

/**
 * Milestone submissions from the founders this mentor supports.
 *
 * This is the platform's real assessment step: course quizzes score themselves
 * against a pass mark, so a mentor signing off a milestone is the only place a
 * human judges a learner's work. Course authoring — questions, answers and pass
 * marks — belongs to platform_admin.
 */
function MilestoneReviewSection() {
  const { data: submissions = [], isLoading } = useMentorSubmissionQueue();
  const validate = useValidateMilestone();
  const [notes, setNotes] = useState<Record<string, string>>({});

  const pending = submissions.filter((s) => s.status === "pending");
  const reviewed = submissions.filter((s) => s.status !== "pending");

  const decide = async (id: string, status: "complete" | "needs_revision") => {
    try {
      await validate.mutateAsync({ submissionId: id, status, mentorNotes: notes[id] });
      toast.success(status === "complete" ? "Milestone signed off" : "Sent back for revision");
      setNotes((n) => ({ ...n, [id]: "" }));
    } catch (err) {
      toast.error("Couldn't record your decision", { description: (err as Error).message });
    }
  };

  if (!isLoading && submissions.length === 0) return null;

  return (
    <section className="mt-8">
      <SectionTitle
        title="Milestones to validate"
        subtitle="Work submitted by the founders you support. Signing off the final milestone releases their incubation certificate."
      />

      {isLoading && <Skeleton className="h-28 rounded-xl" />}

      {!isLoading && pending.length === 0 && (
        <EmptyHint>Nothing waiting on you — every submission has been reviewed.</EmptyHint>
      )}

      <div className="space-y-3">
        {pending.map((sub) => (
          <div key={sub.id} className="card-soft p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="font-semibold text-navy">
                  {sub.ventures?.business_name ?? "Venture"}
                </div>
                <div className="mt-0.5 text-xs text-muted-foreground">
                  Stage {sub.incubation_milestones?.stage_number ?? "?"} ·{" "}
                  {sub.incubation_milestones?.stage_name ?? "Milestone"}
                </div>
              </div>
              <Pill tone="warning">awaiting review</Pill>
            </div>

            {sub.submission_file_url && (
              <a
                href={sub.submission_file_url}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-block text-sm font-semibold text-navy underline underline-offset-2 hover:text-gold"
              >
                Open submitted file
              </a>
            )}

            <Textarea
              rows={2}
              className="mt-3"
              placeholder="Notes for the founder (optional for a sign-off, expected when sending back)"
              value={notes[sub.id] ?? ""}
              onChange={(e) => setNotes((n) => ({ ...n, [sub.id]: e.target.value }))}
            />

            <div className="mt-3 flex flex-wrap gap-2">
              <Button
                size="sm"
                onClick={() => decide(sub.id, "complete")}
                disabled={validate.isPending}
                className="bg-navy text-navy-foreground hover:bg-navy/90"
              >
                Sign off
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => decide(sub.id, "needs_revision")}
                disabled={validate.isPending}
              >
                Send back for revision
              </Button>
            </div>
          </div>
        ))}
      </div>

      {reviewed.length > 0 && (
        <div className="mt-4">
          <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Already reviewed
          </h4>
          <div className="grid gap-2 md:grid-cols-2">
            {reviewed.map((sub) => (
              <div key={sub.id} className="card-soft flex items-center justify-between gap-3 p-3">
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium text-navy">
                    {sub.ventures?.business_name ?? "Venture"}
                  </div>
                  <div className="truncate text-xs text-muted-foreground">
                    {sub.incubation_milestones?.stage_name ?? "Milestone"}
                  </div>
                </div>
                <Pill tone={sub.status === "complete" ? "success" : "warning"}>
                  {sub.status === "complete" ? "signed off" : "needs revision"}
                </Pill>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
