import { useState } from "react";
import { Link } from "react-router-dom";
import { AppShell } from "@/components/yerh/AppShell";
import { Pill, Progress } from "@/components/yerh/ui-bits";
import { Input } from "@/components/ui/input";
import { COURSES, COURSE_CATEGORIES } from "@/app/mock-data";
import { Search, GraduationCap, BookOpen, Clock, Award } from "lucide-react";

export default function Courses() {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string>("All");
  const enrolled = COURSES.filter((c) => c.progress != null);
  const filtered = COURSES.filter(
    (c) => (cat === "All" || c.category === cat) && c.title.toLowerCase().includes(q.toLowerCase()),
  );

  return (
    <AppShell title="Courses" subtitle="Practical, founder-taught learning paths.">
      {enrolled.length > 0 && (
        <section className="mb-8">
          <h2 className="font-display text-base font-semibold text-navy">Continue learning</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {enrolled.map((c) => (
              <Link to={`/courses/${c.id}`} key={c.id} className="card-soft overflow-hidden">
                <div className="aspect-[16/9] bg-gradient-to-br from-navy to-[oklch(0.34_0.08_264)]" />
                <div className="p-4">
                  <div className="text-xs text-gold">{c.category}</div>
                  <div className="mt-1 font-display font-semibold text-navy">{c.title}</div>
                  <div className="mt-3 flex items-center gap-2">
                    <Progress value={c.progress!} tone="gold" />
                    <span className="text-xs font-medium text-navy">{c.progress}%</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <div className="card-soft mb-6 flex flex-wrap items-center gap-3 p-3">
        <div className="relative flex-1 min-w-60">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search courses…"
            className="pl-9"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {["All", ...COURSE_CATEGORIES].map((c) => (
            <button
              key={c}
              onClick={() => setCat(c)}
              className={`rounded-full border px-3 py-1 text-xs transition ${
                cat === c
                  ? "border-gold bg-gold/15 text-navy"
                  : "border-border text-muted-foreground hover:border-navy/30"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((c) => (
          <Link
            to={`/courses/${c.id}`}
            key={c.id}
            className="card-soft block overflow-hidden transition hover:shadow-elevated"
          >
            <div className="relative aspect-[16/9] bg-gradient-to-br from-navy via-[oklch(0.28_0.08_264)] to-[oklch(0.4_0.1_264)]">
              <div className="absolute right-3 top-3">
                <Pill tone="gold">{c.level}</Pill>
              </div>
              <div className="absolute bottom-3 left-3 flex items-center gap-2 text-xs text-navy-foreground/80">
                <GraduationCap className="size-4" /> {c.modules} modules · {c.lessons} lessons
              </div>
            </div>
            <div className="p-5">
              <div className="text-xs font-semibold uppercase tracking-widest text-gold">
                {c.category}
              </div>
              <h3 className="mt-1 font-display text-lg font-semibold text-navy">{c.title}</h3>
              <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{c.description}</p>
              <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <Clock className="size-3.5" /> {c.duration}
                </span>
                <span className="inline-flex items-center gap-1">
                  <BookOpen className="size-3.5" /> {c.enrolled} enrolled
                </span>
                <span className="inline-flex items-center gap-1">
                  <Award className="size-3.5" /> Certificate
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </AppShell>
  );
}
