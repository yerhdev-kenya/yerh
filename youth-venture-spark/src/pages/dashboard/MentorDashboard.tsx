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
import { useCreateCourse, useMyCourses, useMyCourseEarnings } from "@/hooks/useCourses";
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
      onClick: () => document.getElementById("milestones-section")?.scrollIntoView({ behavior: "smooth" }),
    },
    active.length > 0 && {
      key: "session",
      icon: <Calendar className="size-5" />,
      title: "Log a mentorship session",
      description: `You're supporting ${active.length} active mentee${active.length === 1 ? "" : "s"} right now.`,
      onClick: () => { if (active.length === 1) setWorkspaceMatch(active[0]); else document.getElementById("active-mentees")?.scrollIntoView({ behavior: "smooth" }); },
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
            
          </div>

          

          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <div>
              <div id="incoming-requests"><SectionTitle title="Incoming requests" /></div>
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
            <div id="active-mentees">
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

          {profile.approval_status === "approved" && <MentorContentSection />}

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
            <Button variant="ghost" onClick={() => {
              setShowPendingModal(false);
              document.getElementById("incoming-requests")?.scrollIntoView({ behavior: "smooth" });
            }}>
              See all incoming requests
            </Button>
            <Button variant="outline" onClick={() => setShowPendingModal(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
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
        <div className={`mt-0.5 text-xs ${wouldExceed ? "font-medium text-amber-700" : "text-muted-foreground"}`}>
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
    <section id="milestones-section" className="mt-8">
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
  const { data: myCourses = [], isLoading } = useMyCourses();
  const { data: earnings = [] } = useMyCourseEarnings();
  const createCourse = useCreateCourse();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [accessType, setAccessType] = useState<"free" | "paid">("free");
  const [price, setPrice] = useState("");

  const totalEarned = earnings
    .filter((p) => p.status === "completed")
    .reduce((sum, p) => sum + Number(p.mentor_payout_amount), 0);

  const reset = () => {
    setTitle("");
    setDescription("");
    setAccessType("free");
    setPrice("");
  };

  const submit = async () => {
    if (!title.trim() || !description.trim()) {
      toast.error("Give it a title and a short description first.");
      return;
    }
    if (accessType === "paid" && (!price || Number(price) <= 0)) {
      toast.error("Set a price for paid content, or switch it to free.");
      return;
    }
    try {
      await createCourse.mutateAsync({
        title: title.trim(),
        description: description.trim(),
        pass_mark_percentage: 70,
        pricing_type: accessType,
        price_amount: accessType === "paid" ? Number(price) : null,
      });
      toast.success("Submitted for review", {
        description: "An admin will review this before it's published, same as any other course.",
      });
      setOpen(false);
      reset();
    } catch (err) {
      toast.error("Couldn't submit that", { description: (err as Error).message });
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
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Propose a course or bootcamp</DialogTitle>
              <DialogDescription>
                This submits it for admin review — it won't be visible to anyone until approved.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="mc-title">Title</Label>
                <Input id="mc-title" value={title} onChange={(e) => setTitle(e.target.value)} />
              </div>
              <div>
                <Label htmlFor="mc-desc">Description</Label>
                <Textarea
                  id="mc-desc"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
              <div>
                <Label>Access</Label>
                <Select value={accessType} onValueChange={(v) => setAccessType(v as "free" | "paid")}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="free">Free — open to every learner</SelectItem>
                    <SelectItem value="paid">Paid — learners pay to enrol</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {accessType === "paid" && (
                <div>
                  <Label htmlFor="mc-price">Price (KES)</Label>
                  <Input
                    id="mc-price"
                    type="number"
                    min="1"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                  />
                  <p className="mt-1 text-xs text-muted-foreground">
                    YERH takes a share of each payment to support the platform — the split is
                    shown on your earnings before anything is paid out, never a surprise
                    deduction.
                  </p>
                </div>
              )}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={submit}
                disabled={createCourse.isPending}
                className="bg-navy text-navy-foreground hover:bg-navy/90"
              >
                Submit for review
              </Button>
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
            <div className="font-semibold text-navy">
              KES {totalEarned.toLocaleString()}
            </div>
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
            <div key={c.id} className="card-soft flex items-center justify-between gap-3 p-3">
              <div className="min-w-0">
                <div className="truncate text-sm font-medium text-navy">{c.title}</div>
                <div className="text-xs text-muted-foreground">
                  {c.pricing_type === "paid"
                    ? `KES ${c.price_amount} · paid`
                    : "Free"}
                </div>
              </div>
              <Pill tone={c.is_published ? "success" : "warning"}>
                {c.is_published ? "Live" : "Pending review"}
              </Pill>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
