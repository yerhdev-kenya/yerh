import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  GraduationCap,
  Compass,
  ArrowRight,
  Clock,
  BookOpen,
  Award,
  Info,
} from "lucide-react";
import { useCourses, useMyEnrollments } from "@/hooks/useCourses";
import { useIncubationPrograms, useIncubationMilestones } from "@/hooks/useIncubation";
import { AppShell } from "@/components/layout/AppShell";
import { Input } from "@/components/ui/input";
import { EmptyHint, Pill, Progress, SectionTitle } from "@/components/shared";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDuration } from "@/lib/types/learning";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const LEVEL_LABEL: Record<string, string> = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
};

export default function Courses() {
  const [q, setQ] = useState("");
  const { data: courses = [], isLoading } = useCourses();
  const { data: enrollments = [] } = useMyEnrollments();

  const { data: programs = [] } = useIncubationPrograms();
  const programId = programs[0]?.id;
  const { data: milestones = [], isLoading: milestonesLoading } =
    useIncubationMilestones(programId);

  const inProgress = enrollments.filter((e) => e.status !== "completed");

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

  const mentorPrograms = filtered.filter((c) => !!c.instructor_name);

  const filteredMilestones = useMemo(() => {
    const query = q.trim().toLowerCase();
    return milestones.filter((m) => {
      const matchesSearch =
        !query ||
        m.stage_name.toLowerCase().includes(query) ||
        (m.required_output_description ?? "").toLowerCase().includes(query);
      return matchesSearch;
    });
  }, [milestones, q]);

  return (
    <AppShell
      title="Courses"
      subtitle="Practical, KCA University-backed entrepreneurship learning."
    >
      <section className="relative mb-8 overflow-hidden rounded-none bg-navy p-6 text-white md:p-8">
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
            className="inline-flex shrink-0 items-center gap-2 rounded-none bg-gold px-4 py-2.5 text-sm font-semibold text-navy transition hover:bg-gold/90"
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
                className="card-soft overflow-hidden rounded-none"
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
        <Dialog>
          <DialogTrigger asChild>
            <button className="inline-flex items-center gap-1 text-sm font-semibold text-navy hover:text-gold focus:outline-none">
              Stage guide <ArrowRight className="size-4" />
            </button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md rounded-none">
            <DialogHeader>
              <DialogTitle className="font-display text-xl">
                Your Incubation Stage Guide
              </DialogTitle>
            </DialogHeader>
            <div className="py-4">
              <div className="bg-navy/5 p-4 border border-navy/10 rounded-none mb-4">
                <h4 className="font-bold text-navy mb-1 text-sm">Recommended for You</h4>
                <p className="text-sm text-muted-foreground">
                  Based on your current progress, we recommend focusing on the{" "}
                  <strong>Idea Validation</strong> and <strong>Customer Discovery</strong> stages.
                  Begin with the core Incubation Pathway programs.
                </p>
              </div>
              <ul className="space-y-3 text-sm">
                <li className="flex items-start gap-2">
                  <Info className="size-4 text-gold shrink-0 mt-0.5" />
                  <span>
                    Start with <strong>Core Incubation Programs</strong> to build your foundation.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <Info className="size-4 text-gold shrink-0 mt-0.5" />
                  <span>
                    Once your idea is validated, explore <strong>Mentor Masterclasses</strong> for
                    advanced niche skills.
                  </span>
                </li>
              </ul>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="card-soft mb-6 flex flex-wrap items-center gap-3 p-3 rounded-none">
        <div className="relative flex-1 min-w-60">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search courses..."
            className="pl-9 rounded-none"
          />
        </div>
      </div>

      {isLoading && (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-64 rounded-none" />
          ))}
        </div>
      )}

      {!isLoading && filtered.length === 0 && (
        <EmptyHint>
          <GraduationCap className="mx-auto mb-2 size-6 text-muted-foreground" />
          No courses match your search. Try a different keyword, or check back soon.
        </EmptyHint>
      )}

      {filteredMilestones.length > 0 && (
        <div className="mb-8">
          <SectionTitle title="Core Incubation Pathway" />
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3 mt-4">
            {filteredMilestones
              .sort((a, b) => a.stage_number - b.stage_number)
              .map((m) => {
                const parts = (m.required_output_description || "").split("|||");
                const hasImage = parts.length > 1;
                const imageUrl = hasImage ? parts[0] : "";
                const textDesc = hasImage ? parts[1] : m.required_output_description || "";

                return (
                  <Link
                    key={m.id}
                    to="/dashboard/incubation"
                    className="group flex flex-col overflow-hidden rounded-none border border-border bg-white shadow-sm transition-all hover:border-gold/40 hover:shadow-elevated"
                  >
                    {hasImage && imageUrl ? (
                      <img src={imageUrl} alt={m.stage_name} className="h-40 w-full object-cover" />
                    ) : (
                      <div className="h-40 w-full bg-gradient-to-br from-navy to-[#1e3a5f] flex items-center justify-center p-6 text-center">
                        <h4 className="font-display text-2xl font-bold text-white">
                          Stage {m.stage_number}
                        </h4>
                      </div>
                    )}
                    <div className="flex flex-1 flex-col p-6">
                      <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gold">
                        <GraduationCap className="size-3.5" /> Core Stage {m.stage_number}
                      </div>
                      <h3 className="mb-2 font-display text-xl font-bold leading-tight text-navy">
                        {m.stage_name}
                      </h3>
                      <p className="line-clamp-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                        {textDesc}
                      </p>
                    </div>
                  </Link>
                );
              })}
          </div>
        </div>
      )}

      {mentorPrograms.length > 0 && (
        <div className="mb-8">
          <SectionTitle title="Mentor Masterclasses & Additional Courses" />
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3 mt-4">
            {mentorPrograms.map((c) => (
              <CourseCard key={c.id} course={c} />
            ))}
          </div>
        </div>
      )}
    </AppShell>
  );
}

function CourseCard({ course: c }: { course: any }) {
  return (
    <Link
      to={`/courses/${c.id}`}
      className="card-soft block overflow-hidden rounded-none transition hover:shadow-elevated"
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
          <GraduationCap className="size-4" /> {c.module_count} modules • {c.lesson_count} lessons
        </div>
      </div>
      <div className="p-5">
        {(c.category || c.level) && (
          <div className="mb-2 flex flex-wrap items-center gap-1.5">
            {c.category && <Pill tone="navy">{c.category}</Pill>}
            {c.level && <Pill>{LEVEL_LABEL[c.level] ?? c.level}</Pill>}
          </div>
        )}
        <h3 className="font-display text-lg font-semibold text-navy">{c.title}</h3>
        {c.instructor_name && (
          <p className="text-xs font-semibold text-gold mt-1">By Mentor: {c.instructor_name}</p>
        )}
        <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
          {c.summary || c.description}
        </p>

        {c.instructor_name && c.learning_outcomes && c.learning_outcomes.length > 0 && (
          <div className="mt-3 bg-muted/30 p-2 border-l-2 border-gold text-xs text-muted-foreground">
            <span className="font-semibold text-navy">What this covers:</span>
            <ul className="list-disc pl-4 mt-1 space-y-0.5">
              {c.learning_outcomes.slice(0, 2).map((outcome: string, idx: number) => (
                <li key={idx} className="line-clamp-1">
                  {outcome}
                </li>
              ))}
            </ul>
          </div>
        )}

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
  );
}
