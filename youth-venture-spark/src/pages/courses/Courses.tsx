import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import { Pill, Progress, EmptyHint } from "@/components/shared";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useCourses, useMyEnrollments } from "@/hooks/useCourses";
import { formatDuration } from "@/lib/types/learning";
import { Search, GraduationCap, BookOpen, Award, Clock, Compass, ArrowRight } from "lucide-react";

const LEVEL_LABEL: Record<string, string> = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
};

export default function Courses() {
  const [q, setQ] = useState("");
  const { data: courses = [], isLoading } = useCourses();
  const { data: enrollments = [] } = useMyEnrollments();

  const inProgress = enrollments.filter((e) => e.status !== "completed");

  // `useCourses` returns drafts too for anyone who can author them (RLS lets a
  // course's creator and admins see unpublished rows) — the catalogue only
  // ever lists what a learner can actually take.
  const filtered = useMemo(
    () =>
      courses.filter(
        (c) =>
          c.is_published &&
          (c.title.toLowerCase().includes(q.toLowerCase()) ||
            (c.category ?? "").toLowerCase().includes(q.toLowerCase())),
      ),
    [courses, q],
  );

  return (
    <AppShell
      title="Courses"
      subtitle="Practical, KCA University-backed entrepreneurship learning."
    >
      <section className="relative mb-8 overflow-hidden rounded-2xl bg-navy p-6 text-white md:p-8">
        <div className="absolute -right-16 -top-20 size-56 rounded-full bg-gold/15 blur-3xl" />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-gold">
              <GraduationCap className="size-4" /> Your learning hub
            </div>
            <h1 className="mt-3 font-display text-2xl font-bold md:text-3xl">
              Build the next version of your venture.
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/75">
              Pick up where you left off or explore practical programmes matched to the stage you
              are in right now.
            </p>
          </div>
          <a
            href="#browse-programmes"
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-gold px-4 py-2.5 text-sm font-semibold text-navy transition hover:bg-gold/90"
          >
            <Compass className="size-4" /> Explore all programmes <ArrowRight className="size-4" />
          </a>
        </div>
      </section>

      {inProgress.length > 0 && (
        <section className="mb-8">
          <h2 className="font-display text-base font-semibold text-navy">Continue learning</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {inProgress.map((e) => (
              <Link
                to={`/courses/${e.courses.id}`}
                key={e.id}
                className="card-soft overflow-hidden"
              >
                <div className="aspect-[16/9] bg-gradient-to-br from-navy to-[#1a2e4a]" />
                <div className="p-4">
                  <div className="mt-1 font-display font-semibold text-navy">{e.courses.title}</div>
                  <div className="mt-3 flex items-center gap-2">
                    <Progress value={e.progress_percentage} tone="gold" />
                    <span className="text-xs font-medium text-navy">{e.progress_percentage}%</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <div
        id="browse-programmes"
        className="scroll-mt-24 mb-4 flex items-center justify-between gap-3"
      >
        <div>
          <a
            href="#browse-programmes"
            className="font-display text-xl font-semibold text-navy hover:text-gold"
          >
            Browse programmes
          </a>
          <p className="mt-1 text-sm text-muted-foreground">Find your next useful skill.</p>
        </div>
        <Link
          to="/education"
          className="inline-flex items-center gap-1 text-sm font-semibold text-navy hover:text-gold"
        >
          Stage guide <ArrowRight className="size-4" />
        </Link>
      </div>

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
      </div>

      {isLoading && (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-64 rounded-xl" />
          ))}
        </div>
      )}

      {!isLoading && filtered.length === 0 && (
        <EmptyHint>
          <GraduationCap className="mx-auto mb-2 size-6 text-muted-foreground" />
          No courses match your search. Try a different keyword, or check back soon — new courses
          are added regularly.
        </EmptyHint>
      )}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((c) => (
          <Link
            to={`/courses/${c.id}`}
            key={c.id}
            className="card-soft block overflow-hidden transition hover:shadow-elevated"
          >
            <div className="relative aspect-[16/9] bg-gradient-to-br from-navy via-[#152244] to-[#1e3a5f]">
              {c.cover_image_url && (
                <>
                  <img
                    src={c.cover_image_url}
                    alt=""
                    aria-hidden="true"
                    className="absolute inset-0 size-full object-cover opacity-70"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy/90 to-navy/20" />
                </>
              )}
              <div className="absolute right-3 top-3">
                <Pill tone="gold">Pass mark {c.pass_mark_percentage}%</Pill>
              </div>
              <div className="absolute bottom-3 left-3 flex items-center gap-2 text-xs text-navy-foreground/80">
                <GraduationCap className="size-4" /> {c.module_count} modules · {c.lesson_count}{" "}
                lessons
              </div>
            </div>
            <div className="p-5">
              {(c.category || c.level) && (
                <div className="mb-2 flex flex-wrap items-center gap-1.5">
                  {c.category && <Pill tone="navy">{c.category}</Pill>}
                  {c.level && <Pill>{LEVEL_LABEL[c.level] ?? c.level}</Pill>}
                </div>
              )}
              {c.recommended_stage?.length > 0 && (
                <div className="mb-2 flex flex-wrap gap-1.5">
                  {c.recommended_stage.map((courseStage) => (
                    <Pill key={courseStage}>{courseStage.replace("_", " ")}</Pill>
                  ))}
                </div>
              )}
              <h3 className="font-display text-lg font-semibold text-navy">{c.title}</h3>
              <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                {c.summary || c.description}
              </p>
              <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  {formatDuration(c.estimated_minutes) ? (
                    <>
                      <Clock className="size-3.5" /> {formatDuration(c.estimated_minutes)}
                    </>
                  ) : (
                    <>
                      <BookOpen className="size-3.5" /> {c.lesson_count} lessons
                    </>
                  )}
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
