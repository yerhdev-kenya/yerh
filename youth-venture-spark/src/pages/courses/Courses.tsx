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
  PlayCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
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
                  <div
                    key={m.id}
                    className="group flex flex-col justify-between overflow-hidden rounded-none border border-border bg-white shadow-sm transition-all hover:border-gold/40 hover:shadow-elevated"
                  >
                    <div>
                      {hasImage && imageUrl ? (
                        <img
                          src={imageUrl}
                          alt={m.stage_name}
                          className="h-40 w-full object-cover"
                        />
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
                        <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                          {textDesc}
                        </p>
                      </div>
                    </div>
                    <div className="p-6 pt-0 border-t border-border/40 mt-auto">
                      <Link to="/dashboard/incubation" className="block w-full">
                        <Button
                          size="sm"
                          className="w-full text-xs bg-navy text-white hover:bg-navy/90 font-medium flex items-center justify-center gap-1.5"
                        >
                          Explore stage deliverables <ArrowRight className="size-3.5" />
                        </Button>
                      </Link>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {filtered.length > 0 && (
        <div className="mb-8">
          <SectionTitle title="Browse Programmes & Masterclasses" />
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3 mt-4">
            {filtered.map((c) => {
              const enrollment = enrollments.find((e) => e.course_id === c.id);
              return <CourseCard key={c.id} course={c} enrollment={enrollment} />;
            })}
          </div>
        </div>
      )}
    </AppShell>
  );
}

function CourseCard({ course: c, enrollment }: { course: any; enrollment?: any }) {
  const progress = enrollment?.progress_percentage ?? 0;
  const isCompleted = enrollment?.status === "completed" || progress >= 100;
  const hasProgress = progress > 0 && !isCompleted;
  const hasNoContent = !c.lesson_count || c.lesson_count === 0;

  return (
    <div className="card-soft flex flex-col justify-between overflow-hidden rounded-none transition hover:shadow-elevated">
      <div>
        <Link to={`/courses/${c.id}${hasProgress ? "?resume=true" : ""}`} className="block">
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
              <GraduationCap className="size-4" /> {c.module_count} modules • {c.lesson_count}{" "}
              lectures
            </div>
          </div>
        </Link>
        <div className="p-5 pb-3">
          {(c.category || c.level) && (
            <div className="mb-2 flex flex-wrap items-center gap-1.5">
              {c.category && <Pill tone="navy">{c.category}</Pill>}
              {c.level && <Pill>{LEVEL_LABEL[c.level] ?? c.level}</Pill>}
            </div>
          )}
          <Link to={`/courses/${c.id}${hasProgress ? "?resume=true" : ""}`}>
            <h3 className="font-display text-lg font-semibold text-navy hover:text-gold transition-colors">
              {c.title}
            </h3>
          </Link>
          {c.instructor_name && (
            <p className="text-xs font-semibold text-gold mt-1">By Mentor: {c.instructor_name}</p>
          )}
          <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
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
                  <BookOpen className="size-3.5" /> {c.lesson_count} lectures
                </>
              )}
            </span>
            <span className="inline-flex items-center gap-1">
              <Award className="size-3.5" /> Certificate
            </span>
          </div>
        </div>
      </div>

      {/* Card Footer: Progress & Action Buttons */}
      <div className="p-5 pt-3 border-t border-border/60 bg-muted/10 mt-auto">
        {hasNoContent ? (
          <Button
            disabled
            variant="outline"
            size="sm"
            className="w-full text-xs text-muted-foreground opacity-60 rounded-none cursor-not-allowed"
          >
            No content uploaded yet
          </Button>
        ) : isCompleted ? (
          <div className="flex items-center gap-2 w-full">
            <Link to={`/courses/${c.id}?review=true`} className="flex-1">
              <Button
                variant="outline"
                size="sm"
                className="w-full text-xs border-navy/30 text-navy hover:bg-navy/5 rounded-none"
              >
                Review programme
              </Button>
            </Link>
            <Link to={`/courses/${c.id}?claimCertificate=true`} className="flex-1">
              <Button
                size="sm"
                className="w-full text-xs bg-gold text-navy font-semibold hover:bg-gold/90 rounded-none shadow-xs"
              >
                Get certificate
              </Button>
            </Link>
          </div>
        ) : hasProgress ? (
          <div className="w-full space-y-2">
            <div className="flex items-center justify-between text-xs font-medium">
              <span className="text-muted-foreground">Your progress</span>
              <span className="text-gold font-bold">{progress}%</span>
            </div>
            <Progress value={progress} tone="gold" className="h-1.5 rounded-none" />
            <Link to={`/courses/${c.id}?resume=true`} className="block w-full pt-1">
              <Button
                size="sm"
                className="w-full text-xs bg-gold hover:bg-gold/90 text-navy font-semibold rounded-none shadow-xs flex items-center justify-center gap-1.5"
              >
                <PlayCircle className="size-3.5" /> Continue learning
              </Button>
            </Link>
          </div>
        ) : (
          <Link to={`/courses/${c.id}`} className="block w-full">
            <Button
              size="sm"
              className="w-full text-xs bg-navy text-white hover:bg-navy/90 font-medium rounded-none flex items-center justify-center gap-1.5"
            >
              Start learning <ArrowRight className="size-3.5" />
            </Button>
          </Link>
        )}
      </div>
    </div>
  );
}
