import { useState } from "react";
import { Link } from "react-router-dom";
import { useQueries } from "@tanstack/react-query";
import { AppShell } from "@/components/layout/AppShell";
import { Pill, Progress, EmptyHint } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/app/auth-context";
import { useMyVentures } from "@/hooks/useMarketplace";
import { useMyMentorshipMatches } from "@/hooks/useMentorship";
import { useIncubationPrograms, useIncubationMilestones } from "@/hooks/useIncubation";
import { supabase } from "@/lib/client";
import type { IncubationSubmission } from "@/lib/rows";
import { Plus, Search, FolderKanban, Rocket } from "lucide-react";

export default function Projects() {
  const { user } = useAuth();
  const [q, setQ] = useState("");
  const [stage, setStage] = useState<string>("All");

  const { data: ventures, isLoading } = useMyVentures();
  const { data: matches } = useMyMentorshipMatches();
  const { data: programs } = useIncubationPrograms();
  const program = programs?.[0];
  const { data: milestones } = useIncubationMilestones(program?.id);

  const submissionQueries = useQueries({
    queries: (ventures ?? []).map((v) => ({
      queryKey: ["incubation_submissions", v.id],
      queryFn: async (): Promise<IncubationSubmission[]> => {
        const { data, error } = await supabase
          .from("incubation_submissions")
          .select("*")
          .eq("venture_id", v.id);
        if (error) throw error;
        return data ?? [];
      },
      enabled: !!v.id,
    })),
  });

  const stages = ["All", ...Array.from(new Set((ventures ?? []).map((v) => v.stage)))];
  const filtered = (ventures ?? []).filter(
    (v) =>
      (stage === "All" || v.stage === stage) &&
      v.business_name.toLowerCase().includes(q.toLowerCase()),
  );

  return (
    <AppShell
      title="Projects"
      subtitle="Your venture workspaces — from idea to incubation."
      actions={
        <Link to="/dashboard/marketplace">
          <Button size="sm" className="bg-navy text-navy-foreground hover:bg-navy/90">
            <Plus className="size-4" /> New venture
          </Button>
        </Link>
      }
    >
      <div className="card-soft mb-6 flex flex-wrap items-center gap-3 p-3">
        <div className="relative flex-1 min-w-60">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search your ventures…"
            className="pl-9"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {stages.map((s) => (
            <button
              key={s}
              onClick={() => setStage(s)}
              className={`rounded-full border px-3 py-1 text-xs capitalize transition ${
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

      {isLoading && <div className="text-sm text-muted-foreground">Loading your ventures…</div>}

      {!isLoading && filtered.length === 0 && (
        <EmptyHint>
          {ventures && ventures.length === 0 ? (
            <>
              You don't have a venture profile yet.{" "}
              <Link to="/dashboard/marketplace" className="font-medium text-navy underline">
                Create one on the marketplace
              </Link>{" "}
              to get started.
            </>
          ) : (
            "No ventures match your search."
          )}
        </EmptyHint>
      )}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((v) => {
          const idx = (ventures ?? []).findIndex((x) => x.id === v.id);
          const submissions = submissionQueries[idx]?.data ?? [];
          const match = matches?.find(
            (m) =>
              m.venture_id === v.id &&
              m.mentee_id === user?.id &&
              m.pathway === "virtual_incubation",
          );
          const total = milestones?.length ?? 0;
          const complete = submissions.filter((s) => s.status === "complete").length;
          const inIncubation =
            !!match && (match.status === "active" || match.status === "completed") && total > 0;

          return (
            <Link
              to={`/projects/${v.id}`}
              key={v.id}
              className="card-soft block p-5 transition hover:shadow-elevated"
            >
              <div className="grid size-10 place-items-center rounded-md bg-accent text-navy">
                <FolderKanban className="size-5" />
              </div>
              <div className="mt-4 flex items-center gap-2">
                <h3 className="font-display text-lg font-semibold text-navy">{v.business_name}</h3>
                <Pill tone="gold" className="capitalize">
                  {v.stage}
                </Pill>
              </div>
              <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                {v.description ?? v.sector}
              </p>

              {inIncubation ? (
                <div className="mt-4 flex items-center gap-3">
                  <div className="flex-1">
                    <Progress value={(complete / total) * 100} />
                  </div>
                  <div className="text-sm font-semibold text-navy">
                    {complete} of {total}
                  </div>
                </div>
              ) : match?.status === "pending" ? (
                <div className="mt-4 inline-flex items-center gap-1 text-xs text-muted-foreground">
                  <Rocket className="size-3.5" /> Incubation request pending
                </div>
              ) : (
                <div className="mt-4 text-xs text-muted-foreground">
                  Not enrolled in the incubation pathway
                </div>
              )}
            </Link>
          );
        })}
      </div>
    </AppShell>
  );
}
