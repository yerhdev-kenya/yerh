import { useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Pill, EmptyHint, SectionTitle } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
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
import {
  useAdminMentorProfiles,
  useAdminEscalations,
  useResolveEscalation,
  useDecideIncubationAdmission,
  useSetDemoDaySelection,
} from "@/hooks/useMentorship";
import {
  useIncubationPrograms,
  useIncubationMilestones,
  useCreateIncubationProgram,
  useAddMilestone,
  useIncubationCohort,
  useIncubationRollup,
  type IncubationCohortRow,
} from "@/hooks/useIncubation";
import { Plus, Users, Flag, Star, ClipboardCheck } from "lucide-react";
import { toast } from "sonner";

const ADMISSION_LABEL: Record<string, string> = {
  pending: "Pending review",
  active: "Admitted",
  waitlisted: "Waitlisted",
  needs_more_info: "More info requested",
  terminated: "Declined",
  completed: "Completed",
};

const ADMISSION_TONE: Record<string, "success" | "warning" | "danger" | "gold" | "navy"> = {
  pending: "warning",
  active: "success",
  waitlisted: "gold",
  needs_more_info: "warning",
  terminated: "danger",
  completed: "success",
};

export default function AdminMentorship() {
  const { data: mentors = [], isLoading: mentorsLoading } = useAdminMentorProfiles();
  const { data: programs = [] } = useIncubationPrograms();
  const program = programs[0];
  const { data: milestones = [] } = useIncubationMilestones(program?.id);
  const { data: cohort = [], isLoading: cohortLoading } = useIncubationCohort();

  const createProgram = useCreateIncubationProgram();
  const addMilestone = useAddMilestone();

  const [programDialogOpen, setProgramDialogOpen] = useState(false);
  const [newProgramTitle, setNewProgramTitle] = useState("");
  const [newProgramDesc, setNewProgramDesc] = useState("");

  const [milestoneDialogOpen, setMilestoneDialogOpen] = useState(false);
  const [stageName, setStageName] = useState("");
  const [stageDesc, setStageDesc] = useState("");

  const handleCreateProgram = async () => {
    try {
      await createProgram.mutateAsync({ title: newProgramTitle, description: newProgramDesc });
      toast.success("Incubation programme created");
      setProgramDialogOpen(false);
      setNewProgramTitle("");
      setNewProgramDesc("");
    } catch (err) {
      toast.error("Couldn't create programme", { description: (err as Error).message });
    }
  };

  const handleAddMilestone = async () => {
    if (!program) return;
    try {
      await addMilestone.mutateAsync({
        program_id: program.id,
        stage_number: milestones.length + 1,
        stage_name: stageName,
        required_output_description: stageDesc,
      });
      toast.success("Stage added");
      setMilestoneDialogOpen(false);
      setStageName("");
      setStageDesc("");
    } catch (err) {
      toast.error("Couldn't add stage", { description: (err as Error).message });
    }
  };

  return (
    <AppShell
      title="Admin · Mentorship & Incubation"
      subtitle="Mentor directory, the incubation curriculum, and cohort progress."
    >
      <section>
        <SectionTitle
          title="Mentor directory"
          subtitle="Approvals happen from the Approvals queue — this is a status overview."
        />
        {mentorsLoading ? (
          <Skeleton className="h-40 rounded-xl" />
        ) : mentors.length === 0 ? (
          <EmptyHint>No mentor profiles submitted yet.</EmptyHint>
        ) : (
          <div className="card-soft overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 text-left">Mentor</th>
                  <th className="px-4 py-3 text-left">Expertise</th>
                  <th className="px-4 py-3 text-left">Capacity</th>
                  <th className="px-4 py-3 text-left">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {mentors.map((m) => (
                  <tr key={m.id} className="hover:bg-muted/30">
                    <td className="px-4 py-3 font-medium text-navy">{m.profiles.full_name}</td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {(m.expertise ?? []).join(", ")}
                    </td>
                    <td className="px-4 py-3 text-navy">{m.mentorship_capacity}</td>
                    <td className="px-4 py-3">
                      <Pill
                        tone={
                          m.approval_status === "approved"
                            ? "success"
                            : m.approval_status === "rejected"
                              ? "danger"
                              : "warning"
                        }
                      >
                        {m.approval_status}
                      </Pill>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <EscalationsSection />

      <section className="mt-10">
        <SectionTitle
          title="Incubation curriculum"
          action={
            program ? (
              <Button size="sm" variant="outline" onClick={() => setMilestoneDialogOpen(true)}>
                <Plus className="size-3.5" /> Add stage
              </Button>
            ) : (
              <Button size="sm" onClick={() => setProgramDialogOpen(true)}>
                <Plus className="size-3.5" /> Create programme
              </Button>
            )
          }
        />
        {!program ? (
          <EmptyHint>
            No incubation programme defined yet — create one to start building the stage checklist.
          </EmptyHint>
        ) : (
          <div className="card-soft p-5">
            <div className="font-display text-lg font-semibold text-navy">{program.title}</div>
            <p className="mt-1 text-sm text-muted-foreground">{program.description}</p>
            <ol className="mt-4 space-y-2">
              {milestones.map((m) => (
                <li
                  key={m.id}
                  className="flex items-start gap-3 rounded-md border border-border p-3"
                >
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-gold/15 text-xs font-bold text-navy">
                    {m.stage_number}
                  </span>
                  <div>
                    <div className="text-sm font-semibold text-navy">{m.stage_name}</div>
                    <div className="text-xs text-muted-foreground">
                      {m.required_output_description}
                    </div>
                  </div>
                </li>
              ))}
              {milestones.length === 0 && (
                <p className="text-xs text-muted-foreground">No stages defined yet.</p>
              )}
            </ol>
          </div>
        )}
      </section>

      <IncubationRollupSection programId={program?.id} />

      <IncubationCohortSection cohort={cohort} cohortLoading={cohortLoading} mentors={mentors} />

      <Dialog open={programDialogOpen} onOpenChange={setProgramDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New incubation programme</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <Input
              placeholder="Programme title"
              value={newProgramTitle}
              onChange={(e) => setNewProgramTitle(e.target.value)}
            />
            <Input
              placeholder="Description"
              value={newProgramDesc}
              onChange={(e) => setNewProgramDesc(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button
              onClick={handleCreateProgram}
              disabled={!newProgramTitle.trim() || createProgram.isPending}
              className="bg-navy text-navy-foreground hover:bg-navy/90"
            >
              Create
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={milestoneDialogOpen} onOpenChange={setMilestoneDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add incubation stage</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <Input
              placeholder="Stage name"
              value={stageName}
              onChange={(e) => setStageName(e.target.value)}
            />
            <Input
              placeholder="Required output"
              value={stageDesc}
              onChange={(e) => setStageDesc(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button
              onClick={handleAddMilestone}
              disabled={!stageName.trim() || addMilestone.isPending}
              className="bg-navy text-navy-foreground hover:bg-navy/90"
            >
              Add stage
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}

/** MEN-008: "Admin receives and tracks mentor escalation." */
function EscalationsSection() {
  const { data: escalations = [], isLoading } = useAdminEscalations();
  const resolve = useResolveEscalation();
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});

  const open = escalations.filter((e) => e.status === "open");
  const resolved = escalations.filter((e) => e.status === "resolved");

  const handleResolve = (id: string) => {
    resolve.mutate(
      { id, adminNotes: notesDraft[id] },
      {
        onSuccess: () => toast.success("Marked resolved"),
        onError: (err: Error) => toast.error(err.message || "Could not resolve this."),
      },
    );
  };

  if (!isLoading && escalations.length === 0) return null;

  return (
    <section className="mt-10">
      <SectionTitle
        title="Mentor escalations"
        subtitle="Issues mentors have flagged for the incubation team."
      />

      {isLoading && <Skeleton className="h-28 rounded-xl" />}

      {!isLoading && open.length === 0 && (
        <EmptyHint>Nothing open — every escalation has been resolved.</EmptyHint>
      )}

      <div className="space-y-3">
        {open.map((e) => (
          <div key={e.id} className="card-soft p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 font-semibold text-navy">
                  <Flag className="size-4 text-rose-500" />
                  {e.mentorship_matches?.mentor?.full_name ?? "Mentor"} ·{" "}
                  {e.mentorship_matches?.mentee?.full_name ?? "Mentee"}
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{e.reason}</p>
                <div className="mt-1 text-xs text-muted-foreground">
                  {new Date(e.created_at).toLocaleString()}
                </div>
              </div>
              <Pill tone="warning">open</Pill>
            </div>

            <Textarea
              rows={2}
              className="mt-3"
              placeholder="Notes on how this was resolved (optional)"
              value={notesDraft[e.id] ?? ""}
              onChange={(ev) => setNotesDraft((n) => ({ ...n, [e.id]: ev.target.value }))}
            />
            <div className="mt-2 flex justify-end">
              <Button
                size="sm"
                onClick={() => handleResolve(e.id)}
                disabled={resolve.isPending}
                className="bg-navy text-navy-foreground hover:bg-navy/90"
              >
                Mark resolved
              </Button>
            </div>
          </div>
        ))}
      </div>

      {resolved.length > 0 && (
        <div className="mt-4">
          <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Resolved
          </h4>
          <div className="grid gap-2 md:grid-cols-2">
            {resolved.map((e) => (
              <div key={e.id} className="card-soft p-3">
                <div className="text-sm font-medium text-navy">
                  {e.mentorship_matches?.mentor?.full_name ?? "Mentor"} ·{" "}
                  {e.mentorship_matches?.mentee?.full_name ?? "Mentee"}
                </div>
                <p className="mt-1 truncate text-xs text-muted-foreground">{e.reason}</p>
                {e.admin_notes && (
                  <p className="mt-1 text-xs text-navy">
                    <span className="font-semibold">Resolution: </span>
                    {e.admin_notes}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

/** INC-006: per-stage completion rollup for the admitted cohort. */
function IncubationRollupSection({ programId }: { programId: string | undefined }) {
  const { data: rollup = [], isLoading } = useIncubationRollup(programId);

  if (!programId) return null;

  return (
    <section className="mt-10">
      <SectionTitle
        title="Programme rollup"
        subtitle="Completion by stage, across the admitted cohort (active or completed matches)."
      />
      {isLoading ? (
        <Skeleton className="h-32 rounded-xl" />
      ) : rollup.length === 0 ? (
        <EmptyHint>
          <ClipboardCheck className="mx-auto mb-2 size-6 text-muted-foreground" /> No stages defined
          yet.
        </EmptyHint>
      ) : (
        <div className="card-soft overflow-x-auto p-5">
          <div className="space-y-4">
            {rollup.map((r) => {
              const pct = r.total === 0 ? 0 : Math.round((r.complete / r.total) * 100);
              return (
                <div key={r.stage_number}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-navy">
                      {r.stage_number}. {r.stage_name}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {r.complete}/{r.total} complete
                      {r.needs_revision > 0 && ` · ${r.needs_revision} needs revision`}
                      {r.pending > 0 && ` · ${r.pending} pending review`}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-navy transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}

/** INC-003/INC-009: application admission decisions, and demo day selection. */
function IncubationCohortSection({
  cohort,
  cohortLoading,
  mentors,
}: {
  cohort: IncubationCohortRow[];
  cohortLoading: boolean;
  mentors: any[];
}) {
  const [reviewing, setReviewing] = useState<IncubationCohortRow | null>(null);
  const setDemoDay = useSetDemoDaySelection();

  const toggleDemoDay = (c: IncubationCohortRow) => {
    setDemoDay.mutate(
      { matchId: c.id, selected: !c.selected_for_demo_day },
      {
        onSuccess: () =>
          toast.success(
            c.selected_for_demo_day
              ? "Removed from demo day."
              : `${c.ventures?.business_name ?? "Venture"} selected for demo day.`,
          ),
        onError: (err: Error) => toast.error(err.message || "Could not update this."),
      },
    );
  };

  return (
    <section className="mt-10">
      <SectionTitle
        title="Incubation cohort"
        subtitle="Every application on the virtual incubation pathway — admit, waitlist, ask for more information, or select for demo day."
      />
      {cohortLoading ? (
        <Skeleton className="h-40 rounded-xl" />
      ) : cohort.length === 0 ? (
        <EmptyHint>
          <Users className="mx-auto mb-2 size-6 text-muted-foreground" /> No ventures are in the
          virtual incubation pathway yet.
        </EmptyHint>
      ) : (
        <div className="card-soft overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-4 py-3 text-left">Venture</th>
                <th className="px-4 py-3 text-left">Entrepreneur</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-left">Demo day</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {cohort.map((c) => (
                <tr key={c.id} className="hover:bg-muted/30">
                  <td className="px-4 py-3 font-medium text-navy">
                    {c.ventures?.business_name ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{c.mentee?.full_name ?? "—"}</td>
                  <td className="px-4 py-3">
                    <Pill
                      tone={ADMISSION_TONE[c.status] ?? "gold"}
                      title={c.admin_notes ?? undefined}
                    >
                      {ADMISSION_LABEL[c.status] ?? c.status}
                    </Pill>
                  </td>
                  <td className="px-4 py-3">
                    {c.status === "active" || c.status === "completed" ? (
                      <button
                        onClick={() => toggleDemoDay(c)}
                        disabled={setDemoDay.isPending}
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium transition ${
                          c.selected_for_demo_day
                            ? "border-gold bg-gold/15 text-navy"
                            : "border-border text-muted-foreground hover:border-gold/40"
                        }`}
                      >
                        <Star
                          className={`size-3.5 ${c.selected_for_demo_day ? "fill-gold" : ""}`}
                        />
                        {c.selected_for_demo_day ? "Selected" : "Select"}
                      </button>
                    ) : (
                      <span className="text-xs text-muted-foreground">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Button size="sm" variant="outline" onClick={() => setReviewing(c)}>
                      Review
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <AdmissionDecisionDialog
        match={reviewing}
        mentors={mentors}
        onClose={() => setReviewing(null)}
      />
    </section>
  );
}

const DECISION_OPTIONS: {
  value: "active" | "waitlisted" | "needs_more_info" | "terminated";
  label: string;
}[] = [
  { value: "active", label: "Admit" },
  { value: "waitlisted", label: "Waitlist" },
  { value: "needs_more_info", label: "Ask for more information" },
  { value: "terminated", label: "Decline" },
];

function AdmissionDecisionDialog({
  match,
  mentors,
  onClose,
}: {
  match: IncubationCohortRow | null;
  mentors: any[];
  onClose: () => void;
}) {
  const decide = useDecideIncubationAdmission();
  const [status, setStatus] = useState<"active" | "waitlisted" | "needs_more_info" | "terminated">(
    "active",
  );
  const [notes, setNotes] = useState("");
  const [selectedMentor, setSelectedMentor] = useState<string>("");

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      onClose();
      setStatus("active");
      setNotes("");
      setSelectedMentor("");
    } else if (match) {
      setStatus(
        match.status === "waitlisted" ||
          match.status === "needs_more_info" ||
          match.status === "terminated"
          ? match.status
          : "active",
      );
      setNotes(match.admin_notes ?? "");
    }
  };

  const handleSubmit = () => {
    if (!match) return;
    decide.mutate(
      {
        matchId: match.id,
        status,
        adminNotes: notes.trim() || undefined,
        mentorId: selectedMentor || undefined,
      },
      {
        onSuccess: () => {
          toast.success("Decision recorded and the applicant notified.");
          handleOpenChange(false);
        },
        onError: (err: Error) => toast.error(err.message || "Could not record this decision."),
      },
    );
  };

  return (
    <Dialog open={!!match} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Review {match?.ventures?.business_name ?? "application"}</DialogTitle>
          <DialogDescription>
            {match?.mentee?.full_name ?? "This applicant"} will be notified of your decision.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <Select value={status} onValueChange={(v) => setStatus(v as typeof status)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {DECISION_OPTIONS.map((o) => (
                  <SelectItem key={o.value} value={o.value}>
                    {o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {status === "active" && (
            <div className="space-y-2">
              <Label>Assign Mentor</Label>
              <Select value={selectedMentor} onValueChange={setSelectedMentor}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a mentor..." />
                </SelectTrigger>
                <SelectContent>
                  {mentors.map((m) => (
                    <SelectItem key={m.user_id} value={m.user_id}>
                      {m.profiles?.full_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="space-y-2">
            <Label>Notes (Optional)</Label>
            <Textarea
              placeholder="Internal notes or feedback for the applicant"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => handleOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={decide.isPending}>
            {decide.isPending ? "Saving..." : "Save decision"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
