import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AppShell } from "@/components/yerh/AppShell";
import { SectionTitle, Pill, Progress } from "@/components/yerh/ui-bits";
import { Button } from "@/components/ui/button";
import {
  PROJECTS,
  COURSES,
  KANBAN_COLUMNS,
  KANBAN_TASKS,
  type KanbanColumn,
  type KanbanTask,
} from "@/app/mock-data";
import { ArrowLeft, Calendar, FileText, MessageSquare, Plus, GraduationCap } from "lucide-react";

export default function ProjectDetail() {
  const { id } = useParams();
  const project = PROJECTS.find((p) => p.id === id) ?? PROJECTS[0];
  const relatedCourse = COURSES.find((c) => c.id === project.relatedCourseId);
  const [tasks, setTasks] = useState<KanbanTask[]>(KANBAN_TASKS);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [tab, setTab] = useState<"board" | "details" | "docs" | "discussion">("board");

  function dropTo(col: KanbanColumn) {
    if (!draggingId) return;
    setTasks((t) => t.map((x) => (x.id === draggingId ? { ...x, column: col } : x)));
    setDraggingId(null);
  }

  return (
    <AppShell
      title={project.name}
      subtitle={project.description}
      actions={
        <Link to="/projects">
          <Button size="sm" variant="outline">
            <ArrowLeft className="size-4" /> Back
          </Button>
        </Link>
      }
    >
      {project.imageGradient && (
        <div
          className={`mb-6 flex h-28 items-center justify-center rounded-lg bg-gradient-to-br text-white ${project.imageGradient}`}
        >
          <span className="font-display text-2xl font-bold tracking-tight">{project.name}</span>
        </div>
      )}

      <div className="card-soft mb-6 grid gap-4 p-5 md:grid-cols-4">
        <div>
          <div className="text-xs uppercase tracking-wider text-muted-foreground">Stage</div>
          <Pill tone="gold">{project.stage}</Pill>
        </div>
        <div>
          <div className="text-xs uppercase tracking-wider text-muted-foreground">Team</div>
          <div className="mt-1 text-sm font-medium text-navy">{project.team.join(", ")}</div>
        </div>
        <div>
          <div className="text-xs uppercase tracking-wider text-muted-foreground">Last update</div>
          <div className="mt-1 text-sm font-medium text-navy">{project.updatedAt}</div>
        </div>
        <div>
          <div className="text-xs uppercase tracking-wider text-muted-foreground">Progress</div>
          <div className="mt-2 flex items-center gap-2">
            <Progress value={project.progress} />
            <span className="text-sm font-semibold text-navy">{project.progress}%</span>
          </div>
        </div>
      </div>

      {relatedCourse && (
        <Link
          to={`/courses/${relatedCourse.id}`}
          className="card-soft mb-6 flex items-center gap-3 p-4 transition hover:border-gold/60"
        >
          <div className="grid size-9 shrink-0 place-items-center rounded-md bg-gold/15 text-gold-foreground">
            <GraduationCap className="size-5 text-gold" />
          </div>
          <div>
            <div className="text-xs uppercase tracking-wider text-muted-foreground">Related course / cohort</div>
            <div className="text-sm font-medium text-navy">{relatedCourse.title}</div>
          </div>
        </Link>
      )}

      <div className="mb-4 flex flex-wrap gap-2">
        {(
          [
            { k: "board", l: "Kanban board" },
            { k: "details", l: "Details" },
            { k: "docs", l: "Documents" },
            { k: "discussion", l: "Discussion" },
          ] as const
        ).map((t) => (
          <button
            key={t.k}
            onClick={() => setTab(t.k)}
            className={`rounded-md border px-3 py-1.5 text-sm transition ${
              tab === t.k
                ? "border-navy bg-navy text-navy-foreground"
                : "border-border text-muted-foreground hover:border-navy/30"
            }`}
          >
            {t.l}
          </button>
        ))}
      </div>

      {tab === "board" && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3 xl:grid-cols-5">
          {KANBAN_COLUMNS.map((col) => {
            const items = tasks.filter((t) => t.column === col);
            return (
              <div
                key={col}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => dropTo(col)}
                className="rounded-xl bg-muted/50 p-3"
              >
                <div className="mb-3 flex items-center justify-between">
                  <div className="text-xs font-semibold uppercase tracking-widest text-navy">
                    {col}
                  </div>
                  <div className="text-xs text-muted-foreground">{items.length}</div>
                </div>
                <div className="space-y-2">
                  {items.map((t) => (
                    <div
                      key={t.id}
                      draggable
                      onDragStart={() => setDraggingId(t.id)}
                      className="card-soft cursor-grab p-3 active:cursor-grabbing"
                    >
                      <div className="text-sm font-medium text-navy">{t.title}</div>
                      <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                        <span>{t.assignee}</span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="size-3" /> {t.due}
                        </span>
                      </div>
                    </div>
                  ))}
                  <button className="flex w-full items-center gap-1 rounded-md py-1.5 text-xs text-muted-foreground hover:text-navy">
                    <Plus className="size-3" /> Add task
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === "details" && (
        <div className="card-soft grid gap-5 p-6 md:grid-cols-2">
          <Detail label="Problem solved" value={project.problem} />
          <Detail label="Target users" value={project.targetUsers} />
          <Detail label="Business model" value={project.businessModel} />
          <Detail label="Team" value={project.team.join(", ")} />
        </div>
      )}

      {tab === "docs" && (
        <div className="card-soft p-6">
          <SectionTitle
            title="Project documents"
            action={
              <Button size="sm" variant="outline">
                <Plus className="size-4" /> Upload
              </Button>
            }
          />
          <ul className="divide-y divide-border">
            {[
              "Lean canvas v3.pdf",
              "User interview notes.docx",
              "Pitch deck — Series Seed.pdf",
            ].map((f) => (
              <li key={f} className="flex items-center justify-between py-3">
                <span className="inline-flex items-center gap-2 text-sm text-navy">
                  <FileText className="size-4 text-gold" /> {f}
                </span>
                <Button size="sm" variant="ghost">
                  Download
                </Button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {tab === "discussion" && (
        <div className="card-soft p-6">
          <SectionTitle title="Team discussion" />
          <div className="space-y-4">
            {[
              { who: "Mary K.", when: "2h", t: "Posted 4 customer interview summaries to docs." },
              { who: "Joseph M.", when: "1d", t: "Pricing test — option B is winning at 64%." },
            ].map((m, i) => (
              <div key={i} className="flex gap-3 rounded-md border border-border bg-muted/30 p-4">
                <div className="grid size-9 place-items-center rounded-full bg-navy text-sm font-bold text-navy-foreground">
                  {m.who.charAt(0)}
                </div>
                <div className="flex-1">
                  <div className="text-sm">
                    <b className="text-navy">{m.who}</b> ·{" "}
                    <span className="text-xs text-muted-foreground">{m.when} ago</span>
                  </div>
                  <div className="mt-1 text-sm text-foreground">{m.t}</div>
                </div>
              </div>
            ))}
            <div className="flex gap-2 border-t border-border pt-4">
              <input
                className="flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm"
                placeholder="Write a message…"
              />
              <Button className="bg-navy text-navy-foreground hover:bg-navy/90">
                <MessageSquare className="size-4" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-xs uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="mt-1 text-sm text-navy">{value}</div>
    </div>
  );
}
