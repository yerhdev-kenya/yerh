import { useState } from "react";
import { AppShell } from "@/components/yerh/AppShell";
import { Pill } from "@/components/yerh/ui-bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RESOURCES } from "@/app/mock-data";
import {
  Search,
  Download,
  BookOpen,
  FileText,
  Wrench,
  Presentation,
  Video,
  Newspaper,
} from "lucide-react";

const TYPES = [
  "All",
  "Template",
  "Pitch Deck",
  "Business Plan",
  "Guide",
  "Tool",
  "Video",
  "Article",
] as const;
const LEVELS = ["All", "Beginner", "Intermediate", "Advanced"] as const;

const iconFor = (t: string) => {
  const map: Record<string, React.ReactNode> = {
    Template: <FileText className="size-5" />,
    "Pitch Deck": <Presentation className="size-5" />,
    "Business Plan": <BookOpen className="size-5" />,
    Guide: <BookOpen className="size-5" />,
    Tool: <Wrench className="size-5" />,
    Video: <Video className="size-5" />,
    Article: <Newspaper className="size-5" />,
  };
  return map[t] ?? <FileText className="size-5" />;
};

export default function Resources() {
  const [q, setQ] = useState("");
  const [type, setType] = useState<(typeof TYPES)[number]>("All");
  const [level, setLevel] = useState<(typeof LEVELS)[number]>("All");

  const filtered = RESOURCES.filter(
    (r) =>
      (type === "All" || r.type === type) &&
      (level === "All" || r.level === level) &&
      r.title.toLowerCase().includes(q.toLowerCase()),
  );

  return (
    <AppShell title="Resource Library" subtitle="Templates, guides, tools and curated reading.">
      <div className="card-soft mb-6 grid gap-3 p-3 md:grid-cols-[1fr_auto_auto]">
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
          value={type}
          onChange={(e) => setType(e.target.value as (typeof TYPES)[number])}
          className="h-9 rounded-md border border-input bg-background px-3 text-sm"
        >
          {TYPES.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
        <select
          value={level}
          onChange={(e) => setLevel(e.target.value as (typeof LEVELS)[number])}
          className="h-9 rounded-md border border-input bg-background px-3 text-sm"
        >
          {LEVELS.map((l) => (
            <option key={l}>{l}</option>
          ))}
        </select>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((r) => (
          <div key={r.id} className="card-soft p-5">
            <div className="flex items-start justify-between">
              <div className="grid size-10 place-items-center rounded-md bg-accent text-navy">
                {iconFor(r.type)}
              </div>
              <Pill tone="gold">{r.type}</Pill>
            </div>
            <h3 className="mt-4 font-display text-lg font-semibold text-navy">{r.title}</h3>
            <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{r.description}</p>
            <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
              <span>
                {r.category} · {r.level}
              </span>
              <Button size="sm" variant="ghost">
                <Download className="size-4" /> Get
              </Button>
            </div>
          </div>
        ))}
      </div>
    </AppShell>
  );
}
