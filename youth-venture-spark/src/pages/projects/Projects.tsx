import { useState } from "react";
import { Link } from "react-router-dom";
import { AppShell } from "@/components/yerh/AppShell";
import { SectionTitle, Pill, Progress } from "@/components/yerh/ui-bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PROJECTS, JOURNEY_STAGES, type JourneyStage } from "@/app/mock-data";
import { Plus, Search, FolderKanban } from "lucide-react";

export default function Projects() {
  const [q, setQ] = useState("");
  const [stage, setStage] = useState<"All" | JourneyStage>("All");
  const filtered = PROJECTS.filter(
    (p) => (stage === "All" || p.stage === stage) && p.name.toLowerCase().includes(q.toLowerCase()),
  );

  return (
    <AppShell
      title="Projects"
      subtitle="Your startup workspaces — from idea to scale."
      actions={
        <Button size="sm" className="bg-navy text-navy-foreground hover:bg-navy/90">
          <Plus className="size-4" /> New project
        </Button>
      }
    >
      <div className="card-soft mb-6 flex flex-wrap items-center gap-3 p-3">
        <div className="relative flex-1 min-w-60">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search projects…"
            className="pl-9"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(["All", ...JOURNEY_STAGES] as const).map((s) => (
            <button
              key={s}
              onClick={() => setStage(s)}
              className={`rounded-full border px-3 py-1 text-xs transition ${
                stage === s
                  ? "border-gold bg-gold/15 text-navy"
                  : "border-border text-muted-foreground hover:border-navy/30"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((p) => (
          <Link
            to={`/projects/${p.id}`}
            key={p.id}
            className="card-soft block p-5 transition hover:shadow-elevated"
          >
            <div className="grid size-10 place-items-center rounded-md bg-accent text-navy">
              <FolderKanban className="size-5" />
            </div>
            <div className="mt-4 flex items-center gap-2">
              <h3 className="font-display text-lg font-semibold text-navy">{p.name}</h3>
              <Pill tone="gold">{p.stage}</Pill>
            </div>
            <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{p.description}</p>
            <div className="mt-4 flex items-center gap-3">
              <div className="flex-1">
                <Progress value={p.progress} />
              </div>
              <div className="text-sm font-semibold text-navy">{p.progress}%</div>
            </div>
            <div className="mt-3 flex -space-x-2">
              {p.team.map((t) => (
                <div
                  key={t}
                  className="grid size-7 place-items-center rounded-full border-2 border-card bg-navy text-[10px] font-bold text-navy-foreground"
                >
                  {t.charAt(0)}
                </div>
              ))}
            </div>
          </Link>
        ))}
      </div>
    </AppShell>
  );
}
