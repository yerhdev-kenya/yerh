import { useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Pill, EmptyHint, SectionTitle } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  useAdminMentorProfiles,
  useAdminEscalations,
  useResolveEscalation,
} from "@/hooks/useMentorship";
import {
  useIncubationPrograms,
  useIncubationMilestones,
  useCreateIncubationProgram,
  useAddMilestone,
  useIncubationCohort,
} from "@/hooks/useIncubation";
import { Plus, Users, Flag } from "lucide-react";
import { toast } from "sonner";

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

      <section className="mt-10">
        <SectionTitle
          title="Incubation cohort"
          subtitle="Ventures currently on the virtual incubation pathway."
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
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {cohort.map((c) => (
                  <tr key={c.id} className="hover:bg-muted/30">
                    <td className="px-4 py-3 font-medium text-navy">
                      {c.ventures?.business_name ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {c.mentee?.full_name ?? "—"}
                    </td>
                    <td className="px-4 py-3">
                      <Pill tone={c.status === "completed" ? "success" : "gold"}>{c.status}</Pill>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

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
