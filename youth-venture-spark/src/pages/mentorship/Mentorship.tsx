import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { AppShell } from "@/components/layout/AppShell";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { EmptyHint, Pill } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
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
import { useAuth } from "@/app/auth-context";
import { ROLE_HOME } from "@/config/roles";
import {
  useMentors,
  useMentorActiveLoad,
  useMyMentorshipMatches,
  useRequestMentor,
  useResubmitIncubationApplication,
  useAdminNoteHistory,
  useTransitionMatch,
  type MentorshipMatchWithProfiles,
} from "@/hooks/useMentorship";
import { useMyVentures } from "@/hooks/useMarketplace";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { useCourses, useMyEnrollments } from "@/hooks/useCourses";
import type { MentorProfile, Profile } from "@/lib/rows";
import {
  Search,
  Clock,
  Briefcase,
  UserCheck,
  UserMinus,
  MessageSquare,
  AlertCircle,
  XCircle,
  Sparkles,
  RefreshCw,
  ArrowRight,
  Loader2,
} from "lucide-react";

type MentorRow = MentorProfile & { profiles: Profile };
type Pathway = "career_growth" | "virtual_incubation";

export default function Mentorship() {
  const { user } = useAuth();
  const requireAuth = useRequireAuth();
  const [q, setQ] = useState("");
  const [sector, setSector] = useState<string>("All");
  const navigate = useNavigate();
  const [requesting, setRequesting] = useState<MentorRow | null>(null);
  const [viewingPrograms, setViewingPrograms] = useState<MentorRow | null>(null);

  const { data: ventures = [] } = useMyVentures();
  const { data: enrollments = [] } = useMyEnrollments();
  const hasVenture = ventures.length > 0;

  const { data: allCourses } = useCourses();

  const { data: mentors, isLoading } = useMentors();
  const { data: activeLoad = {} } = useMentorActiveLoad();
  const { data: myMatches } = useMyMentorshipMatches();

  const sectors = [
    "All",
    ...Array.from(new Set((mentors ?? []).flatMap((m) => m.industry_sectors))),
  ];

  const filtered = (mentors ?? []).filter((m) => {
    const name = m.profiles?.full_name ?? "";
    const haystack =
      `${name} ${m.expertise.join(" ")} ${m.industry_sectors.join(" ")}`.toLowerCase();
    return (
      (sector === "All" || m.industry_sectors.includes(sector)) &&
      haystack.includes(q.toLowerCase())
    );
  });

  function existingMatch(mentor: MentorRow) {
    return myMatches?.find(
      (mm) =>
        mm.mentor_id === mentor.user_id &&
        mm.mentee_id === user?.id &&
        ["pending", "active", "waitlisted", "needs_more_info"].includes(mm.status),
    );
  }

  const assignedOrActiveMatch = myMatches?.find((mm) => ["active", "assigned"].includes(mm.status));
  const hasAssignedMentor = !!assignedOrActiveMatch;
  const [droppingMatch, setDroppingMatch] = useState<MentorshipMatchWithProfiles | null>(null);

  const myMentors = filtered.filter((m) => existingMatch(m));
  // All approved mentors not already matched to this entrepreneur.
  // Split into two groups for display: those with courses (richer profiles)
  // and those without (still available, just haven't published courses yet).
  const otherMentors = filtered.filter((m) => !existingMatch(m));
  const mentorsWithCourses = otherMentors.filter((m) =>
    (allCourses ?? []).some((c) => c.created_by === m.user_id),
  );
  const mentorsWithoutCourses = otherMentors.filter(
    (m) => !(allCourses ?? []).some((c) => c.created_by === m.user_id),
  );

  return (
    <AppShell title="Mentorship" subtitle="Find an experienced operator to guide your next step.">
      <div className="mb-6">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href={user ? ROLE_HOME[user.role] : "/"}>
                {user?.role === "mentor" ? "Mentor Hub" : "Dashboard"}
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Mentorship</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      {!hasVenture && user?.role === "youth_entrepreneur" ? (
        <div className="mb-8 border border-rose-200 bg-rose-50 p-6 shadow-sm">
          <div className="flex items-start gap-4">
            <AlertCircle className="size-8 text-rose-600 mt-1 shrink-0" />
            <div>
              <h2 className="font-display text-xl font-bold text-rose-900">
                Venture Profile Required
              </h2>
              <p className="mt-2 text-sm text-rose-800/90 leading-relaxed max-w-3xl">
                Before you can connect with mentors and access their exclusive programs, you must
                create a venture profile.
              </p>
              <div className="mt-5">
                <Link to="/marketplace">
                  <Button className="bg-rose-600 text-white hover:bg-rose-700 font-bold uppercase tracking-wider rounded-none">
                    Create Venture Profile <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <>
          <div className="card-soft mb-6 flex flex-wrap items-center gap-3 p-3">
            <div className="relative flex-1 min-w-60">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search by name or expertise…"
                className="pl-9"
              />
            </div>
            <div className="w-full sm:w-64">
              <Select value={sector} onValueChange={setSector}>
                <SelectTrigger className="w-full bg-surface border-navy/20 focus:ring-navy rounded-none">
                  <SelectValue placeholder="Filter by Sector" />
                </SelectTrigger>
                <SelectContent className="rounded-none">
                  {sectors.map((s) => (
                    <SelectItem key={s} value={s} className="rounded-none cursor-pointer">
                      {s === "All" ? "All Sectors" : s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {isLoading && <div className="text-sm text-muted-foreground">Loading mentors…</div>}

          {!isLoading && filtered.length === 0 && (
            <EmptyHint>No mentors match your search yet. Try a different filter.</EmptyHint>
          )}

          {myMentors.length > 0 && (
            <div className="mb-10">
              <h2 className="font-display text-xl font-bold text-navy mb-4">My Mentors</h2>
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {myMentors.map((m) => {
                  const match = existingMatch(m)!;
                  return (
                    <div key={m.id} className="card-soft p-5">
                      <div className="flex items-start gap-3">
                        <div className="grid size-12 shrink-0 place-items-center rounded-full bg-navy font-display text-lg font-bold text-navy-foreground">
                          {(m.profiles?.full_name ?? "?").charAt(0)}
                        </div>
                        <div className="min-w-0 flex-1">
                          <Link
                            to={`/mentorship/mentor/${m.user_id}`}
                            className="truncate font-display text-lg font-semibold text-navy hover:underline block"
                          >
                            {m.profiles?.full_name ?? "Mentor"}
                          </Link>
                          <div className="mt-1 inline-flex items-center gap-1 text-xs text-muted-foreground">
                            <Briefcase className="size-3.5" /> {m.years_experience} yrs experience
                          </div>
                        </div>
                      </div>
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {m.industry_sectors.map((s) => (
                          <Pill key={s} tone="navy">
                            {s}
                          </Pill>
                        ))}
                      </div>

                      <div className="mt-4 border-t border-border/50 pt-4">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
                          My Progress
                        </h4>
                        <div className="space-y-2">
                          {enrollments
                            .filter(
                              (e) =>
                                allCourses?.find((c) => c.id === e.course_id)?.created_by ===
                                m.user_id,
                            )
                            .slice(0, 2)
                            .map((e) => (
                              <div
                                key={e.id}
                                className="text-xs bg-surface border p-2 flex justify-between items-center rounded-none"
                              >
                                <span className="truncate max-w-[150px] font-medium text-navy">
                                  {allCourses?.find((c) => c.id === e.course_id)?.title}
                                </span>
                                <span className="text-gold font-bold">
                                  {e.progress_percentage}%
                                </span>
                              </div>
                            ))}
                          {enrollments.filter(
                            (e) =>
                              allCourses?.find((c) => c.id === e.course_id)?.created_by ===
                              m.user_id,
                          ).length === 0 && (
                            <div className="text-xs text-muted-foreground italic">
                              No courses started yet.
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="mt-4">
                        <MatchStatusAction
                          match={match}
                          onOpenWorkspace={() => navigate(`/mentorship/workspace/${match.id}`)}
                          onDropMentor={() => setDroppingMatch(match)}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {hasAssignedMentor && assignedOrActiveMatch && (
            <div className="mb-6 rounded-lg border border-amber-200 bg-amber-50/80 p-4 text-amber-950 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="size-5 text-amber-600 mt-0.5 shrink-0" />
                <div className="text-sm">
                  <span className="font-semibold text-amber-900">
                    Active Mentor Assigned: {assignedOrActiveMatch.mentor?.full_name ?? "Mentor"}
                  </span>
                  <p className="text-xs text-amber-800 mt-0.5">
                    You currently have an assigned mentor (
                    {assignedOrActiveMatch.pathway === "virtual_incubation"
                      ? "Virtual Incubation"
                      : "Career Growth"}
                    ). Each entrepreneur can work with one assigned mentor at a time.
                  </p>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="shrink-0 border-amber-300 text-amber-900 hover:bg-amber-100"
                onClick={() => setDroppingMatch(assignedOrActiveMatch)}
              >
                <UserMinus className="size-4 mr-1.5 text-rose-600" />
                Change / Drop Mentor
              </Button>
            </div>
          )}

          <div>
            <h2 className="font-display text-xl font-bold text-navy mb-4">Available Mentors</h2>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {mentorsWithCourses.map((m) => {
                return (
                  <div key={m.id} className="card-soft p-5">
                    <div className="flex items-start gap-3">
                      <div className="grid size-12 shrink-0 place-items-center rounded-full bg-navy font-display text-lg font-bold text-navy-foreground">
                        {(m.profiles?.full_name ?? "?").charAt(0)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="truncate font-display text-lg font-semibold text-navy">
                          {m.profiles?.full_name ?? "Mentor"}
                        </h3>
                        <div className="mt-1 inline-flex items-center gap-1 text-xs text-muted-foreground">
                          <Briefcase className="size-3.5" /> {m.years_experience} yrs experience
                        </div>
                        <div className="mt-1 inline-flex items-center gap-1 text-xs text-muted-foreground">
                          <Clock className="size-3.5" />
                          <span
                            className={
                              (activeLoad[m.user_id] ?? 0) >= m.mentorship_capacity
                                ? "font-medium text-amber-700"
                                : undefined
                            }
                          >
                            {activeLoad[m.user_id] ?? 0}/{m.mentorship_capacity} spots filled
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {m.industry_sectors.map((s) => (
                        <Pill key={s} tone="navy">
                          {s}
                        </Pill>
                      ))}
                      {m.expertise.map((s) => (
                        <Pill key={s}>{s}</Pill>
                      ))}
                    </div>
                    <div className="mt-4 space-y-2">
                      <Button
                        size="sm"
                        variant="outline"
                        className="w-full"
                        onClick={() => setViewingPrograms(m)}
                      >
                        View Programs
                      </Button>
                      {hasAssignedMentor ? (
                        <div className="space-y-1">
                          <Button
                            size="sm"
                            disabled
                            className="w-full bg-slate-100 text-slate-500 cursor-not-allowed border border-slate-200"
                          >
                            Mentor assigned
                          </Button>
                          <p className="text-[11px] text-center text-muted-foreground">
                            1 active mentor allowed. Drop current mentor to request.
                          </p>
                        </div>
                      ) : (
                        <Button
                          size="sm"
                          className="w-full bg-navy text-navy-foreground hover:bg-navy/90"
                          onClick={() =>
                            requireAuth(`/mentorship?mentor=${m.user_id}`) && setRequesting(m)
                          }
                        >
                          Request mentor
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {mentorsWithoutCourses.length > 0 && (
              <>
                <h3 className="font-display text-lg font-semibold text-navy mt-8 mb-3">
                  Expert Mentors
                  <span className="ml-2 text-sm font-normal text-muted-foreground">
                    Available for 1:1 guidance — programmes coming soon
                  </span>
                </h3>
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {mentorsWithoutCourses.map((m) => {
                    return (
                      <div key={m.id} className="card-soft p-5 opacity-90">
                        <div className="flex items-start gap-3">
                          <div className="grid size-12 shrink-0 place-items-center rounded-full bg-navy font-display text-lg font-bold text-navy-foreground">
                            {(m.profiles?.full_name ?? "?").charAt(0)}
                          </div>
                          <div className="min-w-0 flex-1">
                            <h3 className="truncate font-display text-lg font-semibold text-navy">
                              {m.profiles?.full_name ?? "Mentor"}
                            </h3>
                            <div className="mt-1 inline-flex items-center gap-1 text-xs text-muted-foreground">
                              <Briefcase className="size-3.5" /> {m.years_experience} yrs experience
                            </div>
                            <div className="mt-1 inline-flex items-center gap-1 text-xs text-muted-foreground">
                              <Clock className="size-3.5" />
                              <span
                                className={
                                  (activeLoad[m.user_id] ?? 0) >= m.mentorship_capacity
                                    ? "font-medium text-amber-700"
                                    : undefined
                                }
                              >
                                {activeLoad[m.user_id] ?? 0}/{m.mentorship_capacity} spots filled
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {m.industry_sectors.map((s) => (
                            <Pill key={s} tone="navy">
                              {s}
                            </Pill>
                          ))}
                        </div>
                        <div className="mt-4">
                          {hasAssignedMentor ? (
                            <div className="space-y-1">
                              <Button
                                size="sm"
                                disabled
                                className="w-full bg-slate-100 text-slate-500 cursor-not-allowed border border-slate-200"
                              >
                                Mentor assigned
                              </Button>
                              <p className="text-[11px] text-center text-muted-foreground">
                                1 active mentor allowed. Drop current mentor to request.
                              </p>
                            </div>
                          ) : (
                            <Button
                              size="sm"
                              className="w-full bg-navy text-navy-foreground hover:bg-navy/90"
                              onClick={() =>
                                requireAuth(`/mentorship?mentor=${m.user_id}`) && setRequesting(m)
                              }
                            >
                              Request mentor
                            </Button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>

          <RequestMentorDialog
            mentor={requesting}
            onClose={() => setRequesting(null)}
            hasAssignedMentor={hasAssignedMentor}
            assignedMentorName={assignedOrActiveMatch?.mentor?.full_name}
            onDropCurrentMentor={() => {
              if (assignedOrActiveMatch) setDroppingMatch(assignedOrActiveMatch);
            }}
          />

          <DropMentorDialog match={droppingMatch} onClose={() => setDroppingMatch(null)} />

          <Dialog
            open={!!viewingPrograms}
            onOpenChange={(open) => !open && setViewingPrograms(null)}
          >
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{viewingPrograms?.profiles?.full_name}'s Programs</DialogTitle>
                <DialogDescription>Courses and programs offered by this mentor.</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 max-h-[60vh] overflow-y-auto">
                {allCourses?.filter((c) => c.created_by === viewingPrograms?.user_id).length ===
                0 ? (
                  <EmptyHint>No programs published yet.</EmptyHint>
                ) : (
                  allCourses
                    ?.filter((c) => c.created_by === viewingPrograms?.user_id)
                    .map((course) => (
                      <div key={course.id} className="p-3 border rounded-md">
                        <h4 className="font-semibold">{course.title}</h4>
                        <p className="text-sm text-muted-foreground">
                          {course.summary || course.description}
                        </p>
                      </div>
                    ))
                )}
              </div>
            </DialogContent>
          </Dialog>
        </>
      )}
    </AppShell>
  );
}

/** INC-003: reflects the admission decision on an incubation application (or a plain pending mentor request). */
function MatchStatusAction({
  match,
  onOpenWorkspace,
  onDropMentor,
}: {
  match: MentorshipMatchWithProfiles;
  onOpenWorkspace: () => void;
  onDropMentor?: () => void;
}) {
  const resubmit = useResubmitIncubationApplication();

  if (match.status === "active" || match.status === "completed") {
    return (
      <div className="space-y-2">
        {match.selected_for_demo_day && (
          <Pill tone="gold" className="w-full justify-center py-1.5">
            <Sparkles className="mr-1 size-3.5" /> Selected for demo day
          </Pill>
        )}
        <Button size="sm" variant="outline" className="w-full" onClick={onOpenWorkspace}>
          <MessageSquare className="size-4" /> Open workspace
        </Button>
        {match.status === "active" && onDropMentor && (
          <Button
            size="sm"
            variant="ghost"
            className="w-full text-xs text-rose-600 hover:text-rose-700 hover:bg-rose-50"
            onClick={onDropMentor}
          >
            <UserMinus className="size-3.5 mr-1.5" /> Request to change / drop mentor
          </Button>
        )}
      </div>
    );
  }

  if (match.status === "waitlisted") {
    return (
      <div className="space-y-1">
        <Pill
          tone="gold"
          className="w-full justify-center py-1.5 text-center"
          title={match.admin_notes ?? undefined}
        >
          <Clock className="mr-1 size-3.5" /> Waitlisted
        </Pill>
        {onDropMentor && (
          <Button
            size="sm"
            variant="ghost"
            className="w-full text-xs text-muted-foreground hover:text-rose-600 hover:bg-rose-50"
            onClick={onDropMentor}
          >
            <UserMinus className="size-3 mr-1" /> Withdraw request
          </Button>
        )}
      </div>
    );
  }

  if (match.status === "needs_more_info") {
    return <NeedsMoreInfoAction match={match} resubmit={resubmit} />;
  }

  if (match.status === "assigned") {
    return (
      <div className="space-y-1">
        <Pill tone="gold" className="w-full justify-center py-1.5">
          <Clock className="mr-1 size-3.5" /> Mentor Assigned — Confirming
        </Pill>
        <p className="text-[11px] text-muted-foreground text-center">
          Waiting for {match.mentor?.full_name ?? "mentor"} to confirm acceptance.
        </p>
        {onDropMentor && (
          <Button
            size="sm"
            variant="ghost"
            className="w-full text-xs text-rose-600 hover:text-rose-700 hover:bg-rose-50"
            onClick={onDropMentor}
          >
            <UserMinus className="size-3.5 mr-1.5" /> Cancel / Drop mentor
          </Button>
        )}
      </div>
    );
  }

  if (match.status === "declined") {
    return (
      <div className="space-y-1">
        <Pill tone="warning" className="w-full justify-center py-1.5">
          <RefreshCw className="mr-1 size-3.5" /> Reassigning Mentor
        </Pill>
        <p className="text-[11px] text-muted-foreground text-center">
          Finding a new mentor match for your venture.
        </p>
      </div>
    );
  }

  if (match.status === "paused") {
    return (
      <div className="space-y-1">
        <Pill tone="navy" className="w-full justify-center py-1.5">
          <Clock className="mr-1 size-3.5" /> Mentorship On Hold
        </Pill>
        {onDropMentor && (
          <Button
            size="sm"
            variant="ghost"
            className="w-full text-xs text-rose-600 hover:text-rose-700 hover:bg-rose-50"
            onClick={onDropMentor}
          >
            <UserMinus className="size-3.5 mr-1.5" /> Request to change / drop mentor
          </Button>
        )}
      </div>
    );
  }

  if (match.status === "terminated" || match.status === "cancelled") {
    return (
      <Pill
        tone="danger"
        className="w-full justify-center py-1.5"
        title={match.admin_notes ?? undefined}
      >
        <XCircle className="mr-1 size-3.5" /> Not approved / Ended
      </Pill>
    );
  }

  return (
    <div className="space-y-1">
      <Pill tone="warning" className="w-full justify-center py-1.5">
        <UserCheck className="mr-1 size-3.5" />
        Request pending
      </Pill>
      {onDropMentor && (
        <Button
          size="sm"
          variant="ghost"
          className="w-full text-xs text-muted-foreground hover:text-rose-600 hover:bg-rose-50"
          onClick={onDropMentor}
        >
          <UserMinus className="size-3 mr-1" /> Withdraw request
        </Button>
      )}
    </div>
  );
}

function NeedsMoreInfoAction({
  match,
  resubmit,
}: {
  match: MentorshipMatchWithProfiles;
  resubmit: ReturnType<typeof useResubmitIncubationApplication>;
}) {
  const { data: noteHistory = [] } = useAdminNoteHistory(match.id);
  const [showHistory, setShowHistory] = useState(false);

  return (
    <div className="space-y-2">
      <Pill
        tone="warning"
        className="w-full justify-center py-1.5 text-center"
        title={match.admin_notes ?? undefined}
      >
        <AlertCircle className="mr-1 size-3.5" /> More info requested
      </Pill>
      {match.admin_notes && <p className="text-xs text-muted-foreground">{match.admin_notes}</p>}
      {noteHistory.length > 0 && (
        <div>
          <button
            type="button"
            onClick={() => setShowHistory((v) => !v)}
            className="text-xs text-navy underline underline-offset-2 hover:text-gold"
          >
            {showHistory ? "Hide" : "Show"} previous feedback ({noteHistory.length})
          </button>
          {showHistory && (
            <ul className="mt-2 space-y-1">
              {noteHistory.map((h) => (
                <li key={h.id} className="rounded border border-border/60 bg-surface p-2 text-xs">
                  <span className="text-muted-foreground">Previously noted: </span>
                  {h.note}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      <Button
        size="sm"
        variant="outline"
        className="w-full"
        disabled={resubmit.isPending}
        onClick={() =>
          resubmit.mutate(match.id, {
            onSuccess: () => toast.success("Resubmitted — the incubation team will review again."),
            onError: (err: Error) => toast.error(err.message || "Could not resubmit."),
          })
        }
      >
        <RefreshCw className="size-4" /> {resubmit.isPending ? "Resubmitting…" : "Resubmit"}
      </Button>
    </div>
  );
}

function RequestMentorDialog({
  mentor,
  onClose,
  hasAssignedMentor = false,
  assignedMentorName,
  onDropCurrentMentor,
}: {
  mentor: MentorRow | null;
  onClose: () => void;
  hasAssignedMentor?: boolean;
  assignedMentorName?: string;
  onDropCurrentMentor?: () => void;
}) {
  const [pathway, setPathway] = useState<Pathway>("career_growth");
  const [ventureId, setVentureId] = useState<string>("");
  const { data: myVentures } = useMyVentures();
  const { data: activeLoad = {} } = useMentorActiveLoad();
  const requestMentor = useRequestMentor();
  const atCapacity = !!mentor && (activeLoad[mentor.user_id] ?? 0) >= mentor.mentorship_capacity;

  function handleOpenChange(open: boolean) {
    if (!open) {
      onClose();
      setPathway("career_growth");
      setVentureId("");
    }
  }

  function handleSubmit() {
    if (!mentor || hasAssignedMentor) return;
    if (pathway === "virtual_incubation" && !ventureId) {
      toast.error("Pick a venture for the incubation pathway.");
      return;
    }
    requestMentor.mutate(
      {
        mentorId: mentor.user_id,
        pathway,
        ventureId: pathway === "virtual_incubation" ? ventureId : undefined,
      },
      {
        onSuccess: () => {
          toast.success(`Request sent to ${mentor.profiles?.full_name ?? "the mentor"}.`);
          handleOpenChange(false);
        },
        onError: (err: Error) => {
          toast.error(err.message || "Could not send the request. Please try again.");
        },
      },
    );
  }

  return (
    <Dialog open={!!mentor} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Request {mentor?.profiles?.full_name ?? "mentor"}</DialogTitle>
          <DialogDescription>Choose the track you'd like to work on together.</DialogDescription>
        </DialogHeader>

        {hasAssignedMentor ? (
          <div className="rounded-md border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900 space-y-2.5">
            <div className="flex items-start gap-2">
              <AlertCircle className="size-4 text-amber-700 mt-0.5 shrink-0" />
              <div>
                <p className="font-semibold text-amber-950">Active Mentorship Limit</p>
                <p className="mt-0.5 leading-relaxed text-amber-900">
                  You already have an active mentorship with{" "}
                  <span className="font-bold">{assignedMentorName ?? "an assigned mentor"}</span>.
                  Entrepreneurs can only have one assigned mentor at a time to ensure focused
                  guidance.
                </p>
              </div>
            </div>
            {onDropCurrentMentor && (
              <div className="pt-1">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="w-full text-xs text-rose-700 border-rose-300 hover:bg-rose-50"
                  onClick={() => {
                    handleOpenChange(false);
                    onDropCurrentMentor();
                  }}
                >
                  <UserMinus className="size-3.5 mr-1.5" /> Request to change / drop current mentor
                </Button>
              </div>
            )}
          </div>
        ) : null}

        {atCapacity && (
          <EmptyHint>
            This mentor is already at their stated capacity. You can still send a request — they may
            choose to take you on anyway — but expect it to take longer to hear back.
          </EmptyHint>
        )}

        {pathway === "virtual_incubation" && (
          <div className="rounded-md border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
            <strong>Note:</strong> Virtual incubation requests are reviewed by the programme team
            before your mentor begins working with you. You will be notified once your application
            is approved.
          </div>
        )}

        <div className="space-y-4">
          <div>
            <Label>Pathway</Label>
            <Select value={pathway} onValueChange={(v) => setPathway(v as Pathway)}>
              <SelectTrigger className="mt-1.5">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="career_growth">Career growth</SelectItem>
                <SelectItem value="virtual_incubation">Virtual business incubation</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {pathway === "virtual_incubation" && (
            <div>
              <Label>Venture</Label>
              {myVentures && myVentures.length > 0 ? (
                <Select value={ventureId} onValueChange={setVentureId}>
                  <SelectTrigger className="mt-1.5">
                    <SelectValue placeholder="Select a venture…" />
                  </SelectTrigger>
                  <SelectContent>
                    {myVentures.map((v) => (
                      <SelectItem key={v.id} value={v.id}>
                        {v.business_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : (
                <div className="mt-1.5">
                  <EmptyHint>
                    You need a venture profile before applying for incubation.{" "}
                    <Link to="/projects" className="font-medium text-navy underline">
                      Create one first
                    </Link>
                    .
                  </EmptyHint>
                </div>
              )}
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => handleOpenChange(false)}>
            Cancel
          </Button>
          <Button
            className="bg-navy text-navy-foreground hover:bg-navy/90"
            onClick={handleSubmit}
            disabled={
              hasAssignedMentor ||
              requestMentor.isPending ||
              (pathway === "virtual_incubation" && (!myVentures || myVentures.length === 0))
            }
          >
            {hasAssignedMentor ? (
              "Mentor already assigned"
            ) : requestMentor.isPending ? (
              <>
                <Loader2 className="size-3.5 mr-1.5 animate-spin" />
                Sending request...
              </>
            ) : (
              "Send request"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function DropMentorDialog({
  match,
  onClose,
}: {
  match: MentorshipMatchWithProfiles | null;
  onClose: () => void;
}) {
  const [reasonCategory, setReasonCategory] = useState<string>("schedule_conflict");
  const [notes, setNotes] = useState<string>("");
  const transitionMatch = useTransitionMatch();

  function handleClose() {
    onClose();
    setReasonCategory("schedule_conflict");
    setNotes("");
  }

  async function handleConfirmDrop() {
    if (!match) return;

    const REASON_LABELS: Record<string, string> = {
      schedule_conflict: "Scheduling / availability conflict",
      domain_mismatch: "Need different industry/domain expertise",
      scope_changed: "Venture direction or project scope changed",
      communication_style: "Communication cadence or style mismatch",
      personal_or_other: "Personal / other reasons",
    };

    const label = REASON_LABELS[reasonCategory] || reasonCategory;
    const finalReason = notes.trim() ? `${label}: ${notes.trim()}` : label;

    try {
      await transitionMatch.mutateAsync({
        matchId: match.id,
        toStatus: "cancelled",
        reason: finalReason,
      });
      toast.success("Mentor released. You can now request another mentor.");
      handleClose();
    } catch (err: any) {
      toast.error(err.message || "Failed to drop mentor. Please try again.");
    }
  }

  const mentorName = match?.mentor?.full_name ?? "your mentor";
  const isPending = match?.status === "pending";

  return (
    <Dialog open={!!match} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-rose-900 flex items-center gap-2">
            <UserMinus className="size-5 text-rose-600" />
            {isPending ? "Withdraw Mentor Request" : `Request to Drop ${mentorName}`}
          </DialogTitle>
          <DialogDescription>
            {isPending
              ? "Are you sure you want to withdraw this mentor request? You will be able to request a different mentor immediately."
              : `Ending this match will release ${mentorName} and immediately allow you to select and connect with another mentor from the directory.`}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label htmlFor="drop-reason">Reason for dropping / changing mentor</Label>
            <Select value={reasonCategory} onValueChange={setReasonCategory}>
              <SelectTrigger id="drop-reason">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="schedule_conflict">
                  Scheduling / availability conflict
                </SelectItem>
                <SelectItem value="domain_mismatch">
                  Need different industry / domain expertise
                </SelectItem>
                <SelectItem value="scope_changed">
                  Venture direction or project scope changed
                </SelectItem>
                <SelectItem value="communication_style">
                  Communication cadence or style mismatch
                </SelectItem>
                <SelectItem value="personal_or_other">Other / Personal reasons</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="drop-notes">
              Additional context or feedback{" "}
              <span className="text-muted-foreground font-normal">(optional)</span>
            </Label>
            <Textarea
              id="drop-notes"
              rows={3}
              placeholder="Provide any feedback for the administration team..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div className="rounded-md border border-rose-200 bg-rose-50/60 p-3 text-xs text-rose-900">
            <strong>Important:</strong> Once confirmed, this action cannot be undone. Any scheduled
            sessions will be marked as ended.
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={handleClose} disabled={transitionMatch.isPending}>
            Keep Mentor
          </Button>
          <Button
            variant="destructive"
            onClick={handleConfirmDrop}
            disabled={transitionMatch.isPending}
          >
            {transitionMatch.isPending ? (
              <>
                <Loader2 className="size-3.5 mr-1.5 animate-spin" />
                Releasing mentor...
              </>
            ) : isPending ? (
              "Withdraw Request"
            ) : (
              "Confirm & Release Mentor"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
