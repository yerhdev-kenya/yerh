// @ts-nocheck
import { useState } from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DateTimePicker } from "@/components/ui/date-time-picker";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Pill, EmptyHint } from "@/components/shared";
import {
  useMentorshipSessions,
  useScheduleSession,
  useUpdateSession,
  useUpdateMatchGoals,
  useMentorshipDocuments,
  useUploadMentorshipDocument,
  useDeleteMentorshipDocument,
  useMentorshipEscalations,
  useRaiseEscalation,
  useCreateDemoDay,
  useMyDemoDays,
  useMarkDemoDayComplete,
  type MentorshipMatchWithProfiles,
} from "@/hooks/useMentorship";
import { resolveDocumentUrl } from "@/hooks/useUpload";
import { useMyCourses } from "@/hooks/useCourses";
import { useCreateEvent } from "@/hooks/useEvents";
import { useMentorSubmissionQueue, useValidateMilestone } from "@/hooks/useIncubation";
import { DeliverablesViewer } from "@/components/yerh/DeliverablesViewer";
import type { MentorshipSession } from "@/lib/rows";
import {
  Calendar,
  FileText,
  Upload,
  Trash2,
  Flag,
  Target,
  CheckCircle2,
  Video,
  Rocket,
} from "lucide-react";

interface MentorshipWorkspaceProps {
  match: MentorshipMatchWithProfiles | null;
  viewerId: string;
  onClose: () => void;
}

/**
 * MEN-004: the shared workspace both mentor and mentee use — goals, agreed
 * schedule, session notes, action items and document uploads. MEN-005/006
 * (scheduling with notifications, mutual feedback) and MEN-008 (mentor
 * escalation) live here too rather than as separate screens, since they're
 * all facets of the same match.
 */
export function MentorshipWorkspace({ match, viewerId, onClose }: MentorshipWorkspaceProps) {
  const isMentor = match?.mentor_id === viewerId;
  const counterpart = isMentor ? match?.mentee : match?.mentor;

  return (
    <Dialog open={!!match} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[85vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Mentorship with {counterpart?.full_name ?? "—"}</DialogTitle>
          <DialogDescription>
            {match?.pathway === "virtual_incubation" ? "Virtual incubation" : "Career growth"} ·
            Goals, sessions, documents — shared by both of you.
          </DialogDescription>
        </DialogHeader>

        {match && (
          <div className="space-y-6">
            <GoalsSection match={match} />
            {match.pathway === "virtual_incubation" && isMentor && (
              <IncubationReviewSection match={match} />
            )}
            <SessionsSection match={match} />
            <DocumentsSection matchId={match.id} />
            {isMentor && <EscalationSection matchId={match.id} />}
            {isMentor && <DemoDaysSection match={match} />}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function GoalsSection({ match }: { match: MentorshipMatchWithProfiles }) {
  const [goals, setGoals] = useState(match.goals ?? "");
  const [editing, setEditing] = useState(false);
  const updateGoals = useUpdateMatchGoals();

  function save() {
    updateGoals.mutate(
      { matchId: match.id, goals },
      {
        onSuccess: () => {
          toast.success("Goals updated");
          setEditing(false);
        },
        onError: (e) => toast.error(e.message),
      },
    );
  }

  return (
    <section>
      <div className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-navy">
        <Target className="size-4" /> Goals
      </div>
      {editing ? (
        <div className="space-y-2">
          <Textarea
            rows={3}
            value={goals}
            onChange={(e) => setGoals(e.target.value)}
            placeholder="What are you working towards together?"
          />
          <div className="flex gap-2">
            <Button size="sm" onClick={save} disabled={updateGoals.isPending}>
              Save
            </Button>
            <Button size="sm" variant="outline" onClick={() => setEditing(false)}>
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setEditing(true)}
          className="w-full rounded-md border border-border p-3 text-left text-sm text-muted-foreground transition hover:border-navy/30"
        >
          {match.goals || "No goals set yet — click to add some."}
        </button>
      )}
    </section>
  );
}

function SessionsSection({ match }: { match: MentorshipMatchWithProfiles }) {
  const { data: sessions } = useMentorshipSessions(match.id);
  const scheduleSession = useScheduleSession();
  const [when, setWhen] = useState("");
  const [link, setLink] = useState("");

  function handleSchedule() {
    if (!when) return;
    scheduleSession.mutate(
      {
        match_id: match.id,
        scheduled_at: new Date(when).toISOString(),
        meeting_link: link.trim() || undefined,
      },
      {
        onSuccess: () => {
          toast.success("Session scheduled — you'll both be notified.");
          setWhen("");
          setLink("");
        },
        onError: (err: Error) => toast.error(err.message || "Could not schedule the session."),
      },
    );
  }

  return (
    <section>
      <div className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-navy">
        <Calendar className="size-4" /> Sessions
      </div>
      <div className="flex flex-wrap items-end gap-2 rounded-md border border-border bg-muted/30 p-3">
        <div className="flex-1 min-w-40">
          <Label htmlFor="sched" className="text-xs">
            Schedule a new session
          </Label>
          <DateTimePicker
            id="sched"
            value={when}
            onChange={setWhen}
            placeholder="Select date, day & time..."
            className="mt-1"
          />
        </div>
        <div className="flex-1 min-w-40">
          <Label htmlFor="link" className="text-xs">
            Meeting link (optional)
          </Label>
          <Input
            id="link"
            placeholder="https://meet.google.com/…"
            value={link}
            onChange={(e) => setLink(e.target.value)}
            className="mt-1"
          />
        </div>
        <Button
          className="bg-navy text-navy-foreground hover:bg-navy/90"
          onClick={handleSchedule}
          disabled={scheduleSession.isPending || !when}
        >
          {scheduleSession.isPending ? "Scheduling…" : "Schedule"}
        </Button>
      </div>

      {(!sessions || sessions.length === 0) && (
        <div className="mt-3">
          <EmptyHint>No sessions yet. Schedule the first one above.</EmptyHint>
        </div>
      )}

      <div className="mt-3 space-y-3">
        {sessions?.map((s) => (
          <SessionCard key={s.id} session={s} match={match} />
        ))}
      </div>
    </section>
  );
}

function SessionCard({
  session,
  match,
}: {
  session: MentorshipSession;
  match: MentorshipMatchWithProfiles;
}) {
  const [notes, setNotes] = useState(session.notes ?? "");
  const [actionItems, setActionItems] = useState(session.action_items ?? "");
  const [myFeedback, setMyFeedback] = useState("");
  const updateSession = useUpdateSession();

  function saveNotes() {
    updateSession.mutate(
      { id: session.id, notes, action_items: actionItems },
      {
        onSuccess: () => toast.success("Session updated."),
        onError: (err: Error) => toast.error(err.message || "Could not update the session."),
      },
    );
  }

  function saveFeedback(field: "mentor_feedback" | "mentee_feedback") {
    updateSession.mutate(
      { id: session.id, [field]: myFeedback },
      {
        onSuccess: () => toast.success("Feedback saved."),
        onError: (err: Error) => toast.error(err.message || "Could not save your feedback."),
      },
    );
  }

  return (
    <div className="rounded-md border border-border p-3">
      <div className="flex items-center justify-between gap-2">
        <div className="text-sm font-medium text-navy">
          {new Date(session.scheduled_at).toLocaleString(undefined, {
            dateStyle: "medium",
            timeStyle: "short",
          })}
        </div>
        <Pill tone={session.status === "completed" ? "success" : "gold"}>{session.status}</Pill>
      </div>

      {session.status === "scheduled" && (
        <Button
          size="sm"
          variant="outline"
          className="mt-2 w-fit"
          disabled={updateSession.isPending}
          onClick={() =>
            updateSession.mutate(
              { id: session.id, status: "completed" },
              {
                onSuccess: () => toast.success("Session marked complete."),
                onError: (err: Error) =>
                  toast.error(err.message || "Could not update the session."),
              },
            )
          }
        >
          <CheckCircle2 className="size-3.5" /> Mark completed
        </Button>
      )}

      {session.meeting_link && (
        <a
          href={session.meeting_link}
          target="_blank"
          rel="noreferrer"
          className="mt-1 inline-block text-xs font-medium text-navy underline underline-offset-2 hover:text-gold"
        >
          Join meeting link
        </a>
      )}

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
        <Button
          size="sm"
          variant="outline"
          className="w-fit"
          onClick={saveNotes}
          disabled={updateSession.isPending}
        >
          Save notes
        </Button>
      </div>

      <div className="mt-3 grid gap-2 border-t border-border pt-3 sm:grid-cols-2">
        <FeedbackField
          label="Mentor feedback"
          value={session.mentor_feedback}
          onEdit={() => setMyFeedback(session.mentor_feedback ?? "")}
          onSave={() => saveFeedback("mentor_feedback")}
          draft={myFeedback}
          onChange={setMyFeedback}
        />
        <FeedbackField
          label="Mentee feedback"
          value={session.mentee_feedback}
          onEdit={() => setMyFeedback(session.mentee_feedback ?? "")}
          onSave={() => saveFeedback("mentee_feedback")}
          draft={myFeedback}
          onChange={setMyFeedback}
        />
      </div>
      <p className="mt-2 text-[11px] text-muted-foreground">
        Feedback from {match.mentor?.full_name ?? "the mentor"} and{" "}
        {match.mentee?.full_name ?? "the mentee"} is shared with the incubation team for mentorship
        quality reporting.
      </p>
    </div>
  );
}

function FeedbackField({
  label,
  value,
  draft,
  onChange,
  onEdit,
  onSave,
}: {
  label: string;
  value: string | null;
  draft: string;
  onChange: (v: string) => void;
  onEdit: () => void;
  onSave: () => void;
}) {
  const [editing, setEditing] = useState(false);
  return (
    <div>
      <Label className="text-xs">{label}</Label>
      {editing ? (
        <div className="mt-1 space-y-1.5">
          <Textarea value={draft} onChange={(e) => onChange(e.target.value)} rows={2} />
          <div className="flex gap-1.5">
            <Button
              size="sm"
              className="h-7 text-xs"
              onClick={() => {
                onSave();
                setEditing(false);
              }}
            >
              Save
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="h-7 text-xs"
              onClick={() => setEditing(false)}
            >
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => {
            onEdit();
            setEditing(true);
          }}
          className="mt-1 w-full rounded-md bg-muted/40 p-2 text-left text-xs text-muted-foreground hover:bg-muted/60"
        >
          {value || "Add feedback…"}
        </button>
      )}
    </div>
  );
}

function DocumentsSection({ matchId }: { matchId: string }) {
  const { data: documents } = useMentorshipDocuments(matchId);
  const uploadDoc = useUploadMentorshipDocument();
  const deleteDoc = useDeleteMentorshipDocument();

  async function open(path: string) {
    const url = await resolveDocumentUrl(path);
    window.open(url, "_blank", "noreferrer");
  }

  function handleFile(file: File | undefined) {
    if (!file) return;
    uploadDoc.mutate(
      { matchId, file },
      { onError: (err: Error) => toast.error(err.message || "Upload failed.") },
    );
  }

  return (
    <section>
      <div className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-navy">
        <FileText className="size-4" /> Documents
      </div>
      <label className="flex cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed border-border bg-muted/20 p-3 text-sm text-muted-foreground hover:border-gold">
        <Upload className="size-4" />
        {uploadDoc.isPending ? "Uploading…" : "Upload a document"}
        <input
          type="file"
          className="hidden"
          disabled={uploadDoc.isPending}
          onChange={(e) => {
            handleFile(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </label>

      {documents && documents.length > 0 && (
        <div className="mt-2 space-y-1.5">
          {documents.map((d) => (
            <div
              key={d.id}
              className="flex items-center justify-between gap-2 rounded-md bg-muted/30 px-3 py-1.5 text-sm"
            >
              <button
                onClick={() => open(d.file_path)}
                className="min-w-0 flex-1 truncate text-left text-navy hover:text-gold"
              >
                {d.file_name}
              </button>
              <button
                onClick={() => deleteDoc.mutate(d.id)}
                className="shrink-0 text-muted-foreground hover:text-rose-500"
                title="Delete"
              >
                <Trash2 className="size-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function EscalationSection({ matchId }: { matchId: string }) {
  const { data: escalations } = useMentorshipEscalations(matchId);
  const raiseEscalation = useRaiseEscalation();
  const [reason, setReason] = useState("");
  const [open, setOpen] = useState(false);

  function submit() {
    if (!reason.trim()) return;
    raiseEscalation.mutate(
      { matchId, reason: reason.trim() },
      {
        onSuccess: () => {
          toast.success("Flagged for the incubation team.");
          setReason("");
          setOpen(false);
        },
        onError: (err: Error) => toast.error(err.message || "Could not raise this."),
      },
    );
  }

  const hasOpen = escalations?.some((e) => e.status === "open");

  return (
    <section className="border-t border-border pt-4">
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-sm font-semibold text-navy">
          <Flag className="size-4" /> Escalation
        </div>
        {!open && (
          <Button size="sm" variant="outline" onClick={() => setOpen(true)}>
            Flag an issue
          </Button>
        )}
      </div>

      {open && (
        <div className="space-y-2 rounded-md border border-border bg-muted/30 p-3">
          <Textarea
            rows={2}
            placeholder="What's going on? The incubation team will follow up."
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
          <div className="flex gap-2">
            <Button size="sm" onClick={submit} disabled={raiseEscalation.isPending}>
              Send to admin
            </Button>
            <Button size="sm" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
          </div>
        </div>
      )}

      {escalations && escalations.length > 0 && (
        <div className="mt-2 space-y-1.5">
          {escalations.map((e) => (
            <div key={e.id} className="rounded-md bg-muted/30 p-2.5 text-xs">
              <div className="flex items-center justify-between">
                <Pill tone={e.status === "open" ? "warning" : "success"}>{e.status}</Pill>
                <span className="text-muted-foreground">
                  {new Date(e.created_at).toLocaleDateString()}
                </span>
              </div>
              <p className="mt-1 text-muted-foreground">{e.reason}</p>
              {e.admin_notes && (
                <p className="mt-1 text-navy">
                  <span className="font-semibold">Admin: </span>
                  {e.admin_notes}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
      {hasOpen && (
        <p className="mt-2 text-[11px] text-muted-foreground">
          The incubation team has been notified and is tracking this.
        </p>
      )}
    </section>
  );
}

function DemoDaysSection({ match }: { match: MentorshipMatchWithProfiles }) {
  const { data: myCourses = [] } = useMyCourses();
  const { data: demoDays = [] } = useMyDemoDays();
  const createEvent = useCreateEvent();
  const createDemoDay = useCreateDemoDay();
  const completeDemoDay = useMarkDemoDayComplete();

  const [when, setWhen] = useState("");
  const [link, setLink] = useState("");
  const [courseId, setCourseId] = useState("");
  const [loading, setLoading] = useState(false);

  const relevantDemoDays = demoDays.filter(
    (d) => d.mentor_id === match.mentor_id && d.mentee_id === match.mentee_id,
  );
  const approvedCourses = myCourses.filter((c) => c.approval_status === "approved");

  async function handleSchedule() {
    if (!when || !courseId) return;
    setLoading(true);
    try {
      const selectedCourse = myCourses.find((c) => c.id === courseId);
      // 1. Create the event
      const event = await createEvent.mutateAsync({
        title: `Demo Day: ${selectedCourse?.title}`,
        start_time: new Date(when).toISOString(),
        end_time: new Date(new Date(when).getTime() + 60 * 60 * 1000).toISOString(),
        location_type: "online",
        meeting_url: link.trim() || undefined,
        description: `Mandatory Demo Day for ${match.mentee?.full_name}`,
        is_published: true,
        visibility: "public",
      });

      // 1.5 Register mentor and mentee to the event
      const { supabase } = await import("@/lib/client");
      await supabase.from("event_registrations").insert([
        { event_id: event.id, user_id: match.mentor_id },
        { event_id: event.id, user_id: match.mentee_id },
      ]);

      // 2. Link the event to demo_days
      await createDemoDay.mutateAsync({
        mentor_id: match.mentor_id,
        mentee_id: match.mentee_id,
        course_id: courseId,
        event_id: event.id,
      });

      toast.success("Demo Day scheduled");
      setWhen("");
      setLink("");
      setCourseId("");
    } catch (err: any) {
      toast.error("Failed to schedule", { description: err.message });
    } finally {
      setLoading(false);
    }
  }

  async function markComplete(id: string) {
    try {
      await completeDemoDay.mutateAsync(id);
      toast.success("Demo Day completed", {
        description: "The entrepreneur's certificate is now unlocked.",
      });
    } catch (err: any) {
      toast.error("Failed to complete", { description: err.message });
    }
  }

  return (
    <section>
      <div className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-navy">
        <Video className="size-4 text-gold" /> Demo Days
      </div>
      <div className="flex flex-col gap-3 rounded-md border border-border bg-muted/30 p-3">
        <p className="text-xs text-muted-foreground">
          Schedule a mandatory Demo Day for a completed stage course. After completion, mark it done
          to unlock their certificate.
        </p>

        <div className="grid grid-cols-2 gap-3">
          <div className="flex-1">
            <Label htmlFor="dd-course" className="text-xs">
              Course
            </Label>
            <Select value={courseId} onValueChange={setCourseId}>
              <SelectTrigger id="dd-course" className="h-9">
                <SelectValue placeholder="Select course..." />
              </SelectTrigger>
              <SelectContent>
                {approvedCourses.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex-1">
            <Label htmlFor="dd-sched" className="text-xs">
              When
            </Label>
            <DateTimePicker
              id="dd-sched"
              value={when}
              onChange={setWhen}
              placeholder="Select date, day & time..."
              className="h-9"
            />
          </div>
        </div>
        <div className="flex gap-3 items-end">
          <div className="flex-1">
            <Label htmlFor="dd-link" className="text-xs">
              Meeting Link
            </Label>
            <Input
              id="dd-link"
              placeholder="https://meet.google.com/..."
              value={link}
              onChange={(e) => setLink(e.target.value)}
              className="h-9"
            />
          </div>
          <Button
            onClick={handleSchedule}
            disabled={loading || !when || !courseId}
            className="bg-navy text-navy-foreground"
          >
            {loading ? "Scheduling..." : "Schedule Demo Day"}
          </Button>
        </div>
      </div>

      <div className="mt-3 space-y-2">
        {relevantDemoDays.map((dd) => (
          <div key={dd.id} className="card-soft p-3 flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold text-navy">Demo Day</div>
              <div className="text-xs text-muted-foreground">Event ID: {dd.event_id}</div>
            </div>
            {dd.completed ? (
              <Pill tone="success">Completed</Pill>
            ) : (
              <Button size="sm" onClick={() => markComplete(dd.id)} variant="outline">
                Mark Complete
              </Button>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

function IncubationReviewSection({ match }: { match: MentorshipMatchWithProfiles }) {
  const { data: submissions = [] } = useMentorSubmissionQueue();
  const validate = useValidateMilestone();
  const [notes, setNotes] = useState<Record<string, string>>({});

  const pending = submissions.filter(
    (s) =>
      s.status === "pending" &&
      (s.venture_id === match.venture_id ||
        (s.ventures as any)?.owner_id === match.mentee_id ||
        s.ventures?.id === match.venture_id),
  );

  const decide = async (id: string, status: "complete" | "needs_revision") => {
    const feedback = notes[id]?.trim() || "";
    if (status === "needs_revision" && !feedback) {
      toast.error("Feedback notes required", {
        description: "Please provide constructive guidance when requesting revisions.",
      });
      return;
    }

    try {
      await validate.mutateAsync({ submissionId: id, status, mentorNotes: feedback || undefined });
      toast.success(
        status === "complete"
          ? "Milestone signed off! The founder has been notified."
          : "Deliverable sent back for revision with your notes.",
      );
      setNotes((n) => ({ ...n, [id]: "" }));
    } catch (err) {
      toast.error("Couldn't record your decision", { description: (err as Error).message });
    }
  };

  if (pending.length === 0) return null;

  return (
    <section className="rounded-xl border border-gold/40 bg-gold/5 p-4 shadow-xs">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2 font-display text-base font-bold text-navy">
          <Rocket className="size-4 text-gold" /> Pending Incubation Deliverables
        </div>
        <span className="rounded-full bg-gold/20 px-2.5 py-0.5 text-xs font-bold text-navy">
          {pending.length} to review
        </span>
      </div>
      <div className="space-y-3">
        {pending.map((sub) => (
          <div
            key={sub.id}
            className="card-soft bg-white p-4 text-sm border border-border rounded-lg shadow-xs"
          >
            <div className="flex items-center justify-between font-medium text-navy">
              <span className="font-semibold">
                Stage {sub.incubation_milestones?.stage_number}:{" "}
                {sub.incubation_milestones?.stage_name}
              </span>
              <Pill tone="warning">Awaiting your review</Pill>
            </div>

            {sub.submission_file_url && (
              <DeliverablesViewer
                deliverable={sub.submission_file_url}
                className="mt-3 bg-muted/20 p-3 rounded-lg border border-border"
              />
            )}

            <div className="mt-4 space-y-2">
              <Label className="text-xs font-semibold text-navy">
                Feedback notes (required if requesting revision)
              </Label>
              <Textarea
                placeholder="Give constructive feedback for the founder..."
                className="min-h-[80px] text-xs focus-visible:ring-navy"
                value={notes[sub.id] || ""}
                onChange={(e) => setNotes({ ...notes, [sub.id]: e.target.value })}
              />
              <div className="flex items-center gap-2 pt-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1 border-rose-200 text-rose-700 hover:bg-rose-50 rounded-sm font-semibold"
                  onClick={() => decide(sub.id, "needs_revision")}
                  disabled={validate.isPending}
                >
                  Send back for revision
                </Button>
                <Button
                  size="sm"
                  className="flex-1 bg-emerald-600 text-white hover:bg-emerald-700 rounded-sm font-semibold"
                  onClick={() => decide(sub.id, "complete")}
                  disabled={validate.isPending}
                >
                  Sign off & Approve
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
