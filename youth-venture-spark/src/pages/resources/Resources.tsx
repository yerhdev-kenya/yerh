import { useMemo, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Pill, EmptyHint } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useResources, useSuccessStories } from "@/hooks/useResources";
import { Search, Download, FileText, Sparkles } from "lucide-react";

export default function Resources() {
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("All");
  const { data: resources = [], isLoading } = useResources();
  const { data: stories = [] } = useSuccessStories();

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(resources.map((r) => r.category)))],
    [resources],
  );

  const filtered = resources.filter(
    (r) =>
      (category === "All" || r.category === category) &&
      r.title.toLowerCase().includes(q.toLowerCase()),
  );

  return (
    <AppShell title="Resource Library" subtitle="Templates, guides, toolkits and success stories.">
      <div className="card-soft mb-6 grid gap-3 p-3 md:grid-cols-[1fr_auto]">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search resources…"
            className="pl-9"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="h-9 rounded-md border border-input bg-background px-3 text-sm"
        >
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </div>

      {isLoading && (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-40 rounded-xl" />
          ))}
        </div>
      )}

      {!isLoading && filtered.length === 0 && (
        <EmptyHint>No resources match your search yet.</EmptyHint>
      )}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((r) => (
          <div key={r.id} className="card-soft p-5">
            <div className="flex items-start justify-between">
              <div className="grid size-10 place-items-center rounded-md bg-accent text-navy">
                <FileText className="size-5" />
              </div>
              <Pill tone="gold">{r.category}</Pill>
            </div>
            <h3 className="mt-4 font-display text-lg font-semibold text-navy">{r.title}</h3>
            {r.sdg_tags && r.sdg_tags.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1">
                {r.sdg_tags.map((tag) => (
                  <Pill key={tag}>{tag}</Pill>
                ))}
              </div>
            )}
            <div className="mt-4 flex items-center justify-end text-xs text-muted-foreground">
              <a href={r.file_url} target="_blank" rel="noopener noreferrer">
                <Button size="sm" variant="ghost">
                  <Download className="size-4" /> Get
                </Button>
              </a>
            </div>
          </div>
        ))}
      </div>

      {stories.length > 0 && (
        <section className="mt-10">
          <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-navy">
            <Sparkles className="size-4 text-gold" /> Success stories
          </h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {stories.map((s) => (
              <div key={s.id} className="card-soft p-5">
                <h3 className="font-display text-base font-semibold text-navy">{s.title}</h3>
                <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">{s.body}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </AppShell>
  );
}
