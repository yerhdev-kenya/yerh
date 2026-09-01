import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Navbar as PublicNav, Footer as PublicFooter } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { AppImage } from "@/components/shared";
import { ScrollReveal } from "@/components/yerh/ScrollReveal";
import { useCourses } from "@/hooks/useCourses";
import { useIncubationPrograms, useIncubationMilestones } from "@/hooks/useIncubation";
import { useAuth } from "@/app/auth-context";
import { cn } from "@/lib/utils";
import { usePageHeroImages } from "@/hooks/useSiteContent";
import { HeroMedia } from "@/components/shared/HeroMedia";
import { Award, BookOpen, ChevronDown, GraduationCap, HelpCircle, Search, X } from "lucide-react";

/**
 * Mirrors `ventures.stage` / `courses.recommended_stage`.
 *
 * Selecting a stage shows only courses explicitly tagged for it. Untagged
 * courses appear under "All stages" only â€” previously they matched every
 * stage, which meant that while no course had tags (all of them, in practice)
 * the filter silently did nothing.
 */
const STAGES = [
  {
    value: "idea",
    label: "Idea",
    blurb:
      "You have a concept but haven't tested it yet â€” you're still shaping what the business could be.",
  },
  {
    value: "validation",
    label: "Validation",
    blurb:
      "You're talking to real potential customers to find out whether the problem is real and whether they'd pay.",
  },
  {
    value: "mvp",
    label: "MVP",
    blurb:
      "You've built a first working version â€” a product, a service, a pilot â€” and people are starting to use it.",
  },
  {
    value: "early_growth",
    label: "Early growth",
    blurb:
      "You have paying customers coming back and you're working out how to sell repeatably and keep up with demand.",
  },
  {
    value: "scaling",
    label: "Scaling",
    blurb:
      "The model works. Now you're growing the team, expanding into new markets, or raising to go faster.",
  },
] as const;

type StageValue = (typeof STAGES)[number]["value"];

export default function EducationHub() {
  const { data: courses = [], isLoading } = useCourses();
  const { data: programs = [] } = useIncubationPrograms();
  const programId = programs[0]?.id;
  const { data: milestones = [], isLoading: milestonesLoading } =
    useIncubationMilestones(programId);
  const { user } = useAuth();

  const [search, setSearch] = useState("");
  const [stage, setStage] = useState<StageValue | "all">("all");
  const heroImages = usePageHeroImages();
  const [helperOpen, setHelperOpen] = useState(false);

  const published = useMemo(() => courses.filter((c) => c.is_published), [courses]);
  const mentorPrograms = useMemo(() => published.filter((c) => !!c.instructor_name), [published]);

  const filteredMentorCourses = useMemo(() => {
    const q = search.trim().toLowerCase();
    return mentorPrograms.filter((c) => {
      const matchesSearch =
        !q || c.title.toLowerCase().includes(q) || (c.description ?? "").toLowerCase().includes(q);
      const stages = c.recommended_stage ?? [];
      const matchesStage = stage === "all" || stages.includes(stage);
      return matchesSearch && matchesStage;
    });
  }, [mentorPrograms, search, stage]);

  const filteredMilestones = useMemo(() => {
    const q = search.trim().toLowerCase();
    return milestones.filter((m) => {
      const matchesSearch =
        !q ||
        m.stage_name.toLowerCase().includes(q) ||
        (m.required_output_description ?? "").toLowerCase().includes(q);
      return matchesSearch;
    });
  }, [milestones, search]);

  const activeStage = STAGES.find((s) => s.value === stage);
  const hasFilters = search.trim().length > 0 || stage !== "all";

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <PublicNav />

      {/* Hero */}
      <section className="hero-reveal relative overflow-hidden bg-navy py-20 text-white lg:py-24 mt-16">
        <div className="hero-reveal-media absolute inset-0 z-0">
          <HeroMedia
            src={heroImages.education}
            alt=""
            className="size-full object-cover opacity-60 mix-blend-overlay"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/80 to-navy/50" />
        </div>
        <div className="absolute -right-24 -top-24 z-0 size-96 rounded-full bg-gold/15 blur-[100px]" />
        <div className="hero-reveal-content relative z-10 mx-auto max-w-5xl px-4 lg:px-8">
          <div className="text-xs font-semibold uppercase tracking-widest text-gold">
            Education Hub
          </div>
          <h1 className="mt-3 font-display text-3xl font-bold leading-tight md:text-5xl">
            Learn the thing you need this month.
          </h1>
          <p className="mt-5 max-w-2xl text-white/80 leading-relaxed">
            Short, practical programmes built with KCA University for Kenyan founders â€” from
            testing a first idea to running a growing business. Browse everything below, or filter
            to the stage you're actually at. Every programme ends in a verifiable certificate.
          </p>
        </div>
      </section>

      <main className="flex-1">
        <section className="mx-auto max-w-6xl px-4 py-12 lg:px-8 lg:py-16">
          {/* Search + stage filter */}
          <div className="card-soft p-5 md:p-6">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search programmes â€” e.g. pricing, bookkeeping, pitching..."
                aria-label="Search programmes"
                className="pl-9"
              />
            </div>

            <div className="mt-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="mr-1 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Stage
                </span>
                <button
                  onClick={() => setStage("all")}
                  className={cn(
                    "inline-flex items-center rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors",
                    stage === "all"
                      ? "bg-navy text-navy-foreground"
                      : "bg-muted text-muted-foreground hover:bg-muted/80",
                  )}
                >
                  All stages
                </button>
                {STAGES.map((s) => (
                  <button
                    key={s.value}
                    onClick={() => setStage(s.value)}
                    className={cn(
                      "inline-flex items-center rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors",
                      stage === s.value
                        ? "bg-navy text-navy-foreground"
                        : "bg-muted text-muted-foreground hover:bg-muted/80",
                    )}
                  >
                    {s.label}
                  </button>
                ))}
              </div>

              {activeStage && (
                <p className="mt-3 text-sm text-muted-foreground">
                  <span className="font-semibold text-navy">{activeStage.label}:</span>{" "}
                  {activeStage.blurb}
                </p>
              )}

              {/* "Not sure what stage you're at?" helper */}
              <button
                onClick={() => setHelperOpen((v) => !v)}
                aria-expanded={helperOpen}
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-navy hover:text-gold transition-colors"
              >
                <HelpCircle className="size-3.5 text-gold" />
                Not sure what stage you're at?
                <ChevronDown
                  className={cn("size-3.5 transition-transform", helperOpen && "rotate-180")}
                />
              </button>

              {helperOpen && (
                <div className="mt-4 grid gap-3 rounded-xl border border-border bg-surface/50 p-4 sm:grid-cols-2">
                  {STAGES.map((s) => (
                    <button
                      key={s.value}
                      onClick={() => {
                        setStage(s.value);
                        setHelperOpen(false);
                      }}
                      className="rounded-lg border border-transparent p-3 text-left transition-colors hover:border-gold/40 hover:bg-white"
                    >
                      <p className="font-display text-sm font-bold text-navy">{s.label}</p>
                      <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                        {s.blurb}
                      </p>
                    </button>
                  ))}
                  <p className="text-xs text-muted-foreground sm:col-span-2">
                    Pick whichever description sounds most like this week. You can change it any
                    time â€” and programmes that apply to everyone always stay visible.
                  </p>
                </div>
              )}
            </div>

            {hasFilters && (
              <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
                <p className="text-xs text-muted-foreground">
                  {filteredMentorCourses.length + filteredMilestones.length} matches
                </p>
                <button
                  onClick={() => {
                    setSearch("");
                    setStage("all");
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-navy hover:text-gold transition-colors"
                >
                  <X className="size-3.5" /> Clear filters
                </button>
              </div>
            )}
          </div>

          {/* Results */}
          <div className="mt-10">
            {isLoading || milestonesLoading ? (
              <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <Skeleton key={i} className="h-72 rounded-2xl" />
                ))}
              </div>
            ) : filteredMentorCourses.length === 0 && filteredMilestones.length === 0 ? (
              <div className="py-16 text-center">
                <BookOpen className="mx-auto mb-4 size-10 text-muted-foreground/40" />
                <p className="text-muted-foreground">
                  Nothing matches that search yet. Try a broader term or another stage.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setStage("all");
                  }}
                  className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-navy transition-colors hover:text-gold"
                >
                  <X className="size-3.5" /> Clear search
                </button>
              </div>
            ) : (
              <ScrollReveal>
                {filteredMentorCourses.length > 0 && (
                  <div className="mb-12">
                    <h3 className="font-display text-2xl font-bold text-navy mb-6">
                      General Courses & Mentor Masterclasses
                    </h3>
                    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                      {filteredMentorCourses.map((c) => (
                        <Link
                          key={c.id}
                          to={`/courses/${c.id}`}
                          className="group flex flex-col overflow-hidden rounded-none border border-border bg-white shadow-sm transition-all hover:border-gold/40 hover:shadow-md"
                        >
                          <AppImage
                            src={c.cover_image_url}
                            alt={c.title}
                            className="h-40 w-full object-cover"
                          />
                          <div className="flex flex-1 flex-col p-6">
                            <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gold">
                              <GraduationCap className="size-3.5" /> {c.module_count} modules ·{" "}
                              {c.lesson_count} lessons
                            </div>
                            <h3 className="mb-2 font-display text-xl font-bold leading-tight text-navy">
                              {c.title}
                            </h3>
                            {c.instructor_name && (
                              <p className="text-xs font-semibold text-gold mb-2">
                                By Mentor: {c.instructor_name}
                              </p>
                            )}
                            <p className="line-clamp-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                              {c.description}
                            </p>

                            {(c.recommended_stage ?? []).length > 0 && (
                              <div className="mt-4 flex flex-wrap gap-1.5">
                                {(c.recommended_stage ?? []).map((s) => {
                                  const meta = STAGES.find((x) => x.value === s);
                                  return (
                                    <span
                                      key={s}
                                      className="inline-flex items-center rounded-none bg-navy/5 px-2.5 py-0.5 text-[11px] font-semibold text-navy"
                                    >
                                      {meta?.label ?? s}
                                    </span>
                                  );
                                })}
                              </div>
                            )}

                            <div className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-navy opacity-0 transition group-hover:opacity-100">
                              <Award className="size-3.5 text-gold" /> Verifiable certificate
                            </div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
                {filteredMilestones.length > 0 && (
                  <div>
                    <h3 className="font-display text-2xl font-bold text-navy mb-6">
                      Core Incubation Pathway
                    </h3>
                    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                      {filteredMilestones
                        .sort((a, b) => a.stage_number - b.stage_number)
                        .map((m) => {
                          const parts = (m.required_output_description || "").split("|||");
                          const hasImage = parts.length > 1;
                          const imageUrl = hasImage ? parts[0] : "";
                          const textDesc = hasImage
                            ? parts[1]
                            : m.required_output_description || "";

                          return (
                            <Link
                              key={m.id}
                              to={user?.role === "youth_entrepreneur" ? "/incubation" : "/apply"}
                              className="group flex flex-col overflow-hidden rounded-none border border-border bg-white shadow-sm transition-all hover:border-gold/40 hover:shadow-md"
                            >
                              {hasImage && imageUrl ? (
                                <AppImage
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
                                <p className="line-clamp-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                                  {textDesc}
                                </p>

                                <div className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-navy opacity-0 transition group-hover:opacity-100">
                                  <BookOpen className="size-3.5 text-gold" />{" "}
                                  {user?.role === "youth_entrepreneur"
                                    ? "Continue Journey"
                                    : "Apply as Entrepreneur"}
                                </div>
                              </div>
                            </Link>
                          );
                        })}
                    </div>
                  </div>
                )}
              </ScrollReveal>
            )}
          </div>

          {/* CTA */}
          {!user && (
            <ScrollReveal delay={150}>
              <div className="relative mt-16 overflow-hidden rounded-3xl bg-navy p-10 text-center md:p-16">
                <div className="absolute right-0 top-0 size-64 rounded-full bg-gold/10 blur-[80px]" />
                <div className="relative z-10">
                  <BookOpen className="mx-auto mb-6 size-12 text-gold" />
                  <h2 className="mb-4 font-display text-2xl font-bold text-white md:text-3xl">
                    Ready to start?
                  </h2>
                  <p className="mx-auto mb-8 max-w-xl text-lg text-white/80">
                    Create a free YERH account to enrol, track your progress across modules, and
                    earn a certificate you can verify and share.
                  </p>
                  <Link to="/register">
                    <Button className="rounded-full bg-gold px-10 py-6 font-bold uppercase tracking-wider text-navy hover:bg-gold/90">
                      Create free account
                    </Button>
                  </Link>
                </div>
              </div>
            </ScrollReveal>
          )}
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
