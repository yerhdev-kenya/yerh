import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { AppShell } from "@/components/yerh/AppShell";
import { Pill, Progress } from "@/components/yerh/ui-bits";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { SurveyModal } from "@/components/yerh/SurveyModal";
import { QuizDialog } from "@/components/yerh/QuizDialog";
import { LearningPlayerModal } from "@/components/yerh/LearningPlayerModal";
import { useProgress } from "@/app/progress-context";
import {
  COURSES,
  MENTORS,
  getCourseModules,
  getTotalLessons,
  DEFAULT_PRE_SURVEY,
  DEFAULT_POST_SURVEY,
  type ModuleLesson,
} from "@/app/mock-data";
import {
  ArrowLeft,
  PlayCircle,
  FileText,
  CheckCircle2,
  Lock,
  Award,
  Star,
  ClipboardCheck,
  Video,
  GraduationCap,
  BookOpen,
  Link2,
  HelpCircle,
  ClipboardList,
} from "lucide-react";
import { toast } from "sonner";

const TYPE_ICON: Record<ModuleLesson["type"], typeof PlayCircle> = {
  video: PlayCircle,
  reading: BookOpen,
  pdf: FileText,
  link: Link2,
  quiz: HelpCircle,
  assignment: ClipboardList,
};

export default function CourseDetail() {
  const { id } = useParams();
  const location = useLocation();
  const course = COURSES.find((c) => c.id === id) ?? COURSES[0];
  const facilitator = MENTORS.find((m) => m.id === course.facilitatorId);
  const preSurvey = course.preSurvey ?? DEFAULT_PRE_SURVEY;
  const postSurvey = course.postSurvey ?? DEFAULT_POST_SURVEY;
  const modules = getCourseModules(course);
  const totalLessons = getTotalLessons(course);

  const {
    getCourseState,
    getCourseProgress,
    enrollCourse,
    completeLesson,
    rateCourse,
    getCertificatesFor,
    submitCoursePreSurvey,
    submitCoursePostSurvey,
  } = useProgress();

  const state = getCourseState(course.id);
  const progressPct = getCourseProgress(course);
  const certificate = getCertificatesFor("Course", course.id)[0];

  const isLocked = (flatIndex: number) =>
    !state.enrolled ||
    (flatIndex > 0 &&
      !state.completedLessons.includes(flatIndex - 1) &&
      !state.completedLessons.includes(flatIndex));

  const firstIncomplete = (() => {
    for (let i = 0; i < totalLessons; i++) if (!state.completedLessons.includes(i)) return i;
    return -1;
  })();

  const [playerIndex, setPlayerIndex] = useState<number | null>(null);
  const [preSurveyOpen, setPreSurveyOpen] = useState(false);
  const [postSurveyOpen, setPostSurveyOpen] = useState(false);
  const [quizOpen, setQuizOpen] = useState(false);
  const allLessonsDone = state.enrolled && state.completedLessons.length >= totalLessons;

  // Old /courses/:id/quiz route redirects here with this flag to keep the link working.
  useEffect(() => {
    if ((location.state as { openQuiz?: boolean } | null)?.openQuiz && allLessonsDone) {
      setQuizOpen(true);
    }
  }, [location.state, allLessonsDone]);

  // Prompt the post-survey once, right after the learner passes the quiz.
  useEffect(() => {
    if (state.quizPassed && !state.postSurveyDone) {
      setPostSurveyOpen(true);
    }
  }, [state.quizPassed, state.postSurveyDone]);

  const openLesson = (flatIndex: number) => {
    if (!state.enrolled) {
      toast("Enroll in this course first", {
        description: "Click Enroll now to unlock the curriculum.",
      });
      return;
    }
    if (isLocked(flatIndex)) {
      toast("Complete the previous lesson first", { description: "Lessons unlock in order." });
      return;
    }
    setPlayerIndex(flatIndex);
  };

  const beginEnrollment = () => {
    if (!state.preSurveyDone) {
      setPreSurveyOpen(true);
      return;
    }
    enrollCourse(course);
    toast.success("Enrolled!", {
      description: `You're in — start with Lesson 1 of ${course.title}.`,
    });
    setPlayerIndex(0);
  };

  const handlePrimaryCta = () => {
    if (!state.enrolled) {
      beginEnrollment();
      return;
    }
    if (allLessonsDone) {
      setQuizOpen(true);
      return;
    }
    setPlayerIndex(firstIncomplete === -1 ? 0 : firstIncomplete);
  };

  const markLessonComplete = (flatIndex: number) => {
    completeLesson(course, flatIndex);
    toast.success(`Lesson ${flatIndex + 1} complete`);
  };

  const primaryLabel = !state.enrolled
    ? "Enroll now"
    : allLessonsDone
      ? state.quizPassed
        ? "Course complete"
        : "Take final quiz"
      : "Continue learning";

  return (
    <AppShell
      title={course.title}
      subtitle={course.category}
      actions={
        <Link to="/courses">
          <Button size="sm" variant="outline">
            <ArrowLeft className="size-4" /> Catalog
          </Button>
        </Link>
      }
    >
      <SurveyModal
        open={preSurveyOpen}
        onOpenChange={setPreSurveyOpen}
        title="Before you begin"
        description="A quick pre-course survey — this helps us measure your progress and confidence over time."
        questions={preSurvey}
        onSubmit={(answers) => {
          submitCoursePreSurvey(course.id, answers);
          enrollCourse(course);
          toast.success("Enrolled!", {
            description: `You're in — start with Lesson 1 of ${course.title}.`,
          });
          setPlayerIndex(0);
        }}
      />
      <SurveyModal
        open={postSurveyOpen}
        onOpenChange={setPostSurveyOpen}
        title="You made it — one last thing"
        description="A short post-course survey so we can measure what changed."
        questions={postSurvey}
        onSubmit={(answers) => {
          submitCoursePostSurvey(course.id, answers);
          toast.success("Thanks for your feedback!");
        }}
      />
      <QuizDialog open={quizOpen} onOpenChange={setQuizOpen} course={course} />
      {playerIndex !== null && (
        <LearningPlayerModal
          open={playerIndex !== null}
          onOpenChange={(o) => !o && setPlayerIndex(null)}
          course={course}
          modules={modules}
          activeIndex={playerIndex}
          completedLessons={state.completedLessons}
          onComplete={markLessonComplete}
          onNavigate={setPlayerIndex}
        />
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <div className="card-soft overflow-hidden">
            <div className="relative aspect-video bg-gradient-to-br from-navy via-[oklch(0.28_0.08_264)] to-[oklch(0.4_0.1_264)]">
              <div className="absolute inset-0 grid place-items-center">
                <button
                  onClick={() =>
                    state.enrolled
                      ? openLesson(firstIncomplete === -1 ? 0 : firstIncomplete)
                      : handlePrimaryCta()
                  }
                  className="grid size-16 place-items-center rounded-full bg-gold text-gold-foreground shadow-elevated transition hover:scale-105"
                  aria-label="Play course preview"
                >
                  <PlayCircle className="size-8" />
                </button>
              </div>
            </div>
            <div className="p-6">
              <div className="flex flex-wrap items-center gap-2">
                <Pill tone="gold">{course.level}</Pill>
                <Pill>{course.duration}</Pill>
                <Pill>Certificate on completion</Pill>
              </div>
              <h2 className="mt-4 font-display text-2xl font-bold text-navy">About this course</h2>
              <p className="mt-2 text-sm text-muted-foreground">{course.description}</p>
              <div className="mt-4 flex flex-wrap items-center gap-3 rounded-md bg-accent/40 p-3">
                <div className="grid size-9 place-items-center rounded-full bg-gold/20 font-display text-sm font-bold text-navy">
                  {facilitator?.name.charAt(0) ?? course.instructor.charAt(0)}
                </div>
                <div className="text-sm">
                  <span className="text-navy">Facilitated by </span>
                  <b className="text-navy">{facilitator?.name ?? course.instructor}</b>
                  {facilitator && <Pill tone="gold">Mentor</Pill>}
                </div>
                {state.enrolled && course.meetingLink && (
                  <a href={course.meetingLink} target="_blank" rel="noreferrer" className="ml-auto">
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-gold/60 text-navy hover:bg-gold/10"
                    >
                      <Video className="size-4 text-gold" /> Join live session
                    </Button>
                  </a>
                )}
              </div>
            </div>
          </div>

          <div id="curriculum" className="card-soft p-6">
            <h3 className="font-display text-lg font-semibold text-navy">
              Curriculum · {modules.length} modules · {totalLessons} lessons
            </h3>

            <Accordion type="multiple" defaultValue={[modules[0]?.id]} className="mt-2">
              {modules.map((mod) => {
                const moduleDone = mod.lessons.every((l) =>
                  state.completedLessons.includes(l.index),
                );
                const moduleStarted = mod.lessons.some((l) =>
                  state.completedLessons.includes(l.index),
                );
                return (
                  <AccordionItem key={mod.id} value={mod.id}>
                    <AccordionTrigger>
                      <div className="flex flex-1 items-center justify-between pr-3 text-left">
                        <div>
                          <div className="font-display text-sm font-semibold text-navy">
                            {mod.title}
                          </div>
                          <div className="text-xs text-muted-foreground">{mod.summary}</div>
                        </div>
                        {moduleDone ? (
                          <Pill tone="gold">
                            <CheckCircle2 className="mr-1 inline size-3.5" /> Complete
                          </Pill>
                        ) : moduleStarted ? (
                          <Pill>In progress</Pill>
                        ) : null}
                      </div>
                    </AccordionTrigger>
                    <AccordionContent>
                      <ul className="divide-y divide-border">
                        {mod.lessons.map((l) => {
                          const done = state.completedLessons.includes(l.index);
                          const locked = isLocked(l.index);
                          const Icon = TYPE_ICON[l.type];
                          return (
                            <li key={l.id}>
                              <button
                                onClick={() => openLesson(l.index)}
                                className="flex w-full items-center justify-between py-2.5 text-left transition hover:bg-accent/30"
                              >
                                <div className="flex items-center gap-3">
                                  {done ? (
                                    <CheckCircle2 className="size-4 shrink-0 text-gold" />
                                  ) : locked ? (
                                    <Lock className="size-4 shrink-0 text-muted-foreground" />
                                  ) : (
                                    <Icon className="size-4 shrink-0 text-navy" />
                                  )}
                                  <span
                                    className={`text-sm ${locked ? "text-muted-foreground" : "text-navy"}`}
                                  >
                                    {l.title}
                                  </span>
                                </div>
                                {l.videoDuration && (
                                  <span className="text-xs text-muted-foreground">
                                    {l.videoDuration}
                                  </span>
                                )}
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                      {mod.resources && mod.resources.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-2 border-t border-border pt-3">
                          {mod.resources.map((r) => (
                            <button
                              key={r.name}
                              onClick={() =>
                                r.url
                                  ? window.open(r.url, "_blank", "noopener,noreferrer")
                                  : toast(r.name, {
                                      description:
                                        "Prototype only — file downloads connect once storage is in place.",
                                    })
                              }
                              className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-2.5 py-1 text-xs text-navy hover:border-gold/60"
                            >
                              <FileText className="size-3.5 text-gold" /> {r.name}
                            </button>
                          ))}
                        </div>
                      )}
                    </AccordionContent>
                  </AccordionItem>
                );
              })}
            </Accordion>

            {allLessonsDone && (
              <div className="mt-4 rounded-md bg-accent/40 p-4">
                {state.quizPassed ? (
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-sm font-medium text-navy">
                      <Award className="size-4 text-gold" /> You've completed this course and passed
                      the final quiz.
                    </div>
                    {certificate && (
                      <Link to={`/certificates/${certificate.id}`}>
                        <Button
                          size="sm"
                          variant="outline"
                          className="border-gold/60 text-navy hover:bg-gold/10"
                        >
                          View certificate
                        </Button>
                      </Link>
                    )}
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-sm font-medium text-navy">
                      <ClipboardCheck className="size-4 text-gold" /> All lessons complete — take
                      the final quiz to earn your certificate.
                    </div>
                    <Button
                      size="sm"
                      className="bg-navy text-navy-foreground hover:bg-navy/90"
                      onClick={() => setQuizOpen(true)}
                    >
                      Take final quiz
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>

          {state.quizPassed && (
            <div className="card-soft p-6">
              <h3 className="font-display text-lg font-semibold text-navy">Rate this course</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Your feedback helps other founders and shows up in the admin quality report.
              </p>
              <div className="mt-3 flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    onClick={() => {
                      rateCourse(course.id, n);
                      toast.success("Thanks for rating this course!");
                    }}
                    aria-label={`Rate ${n} stars`}
                  >
                    <Star
                      className={`size-6 transition ${state.rating && n <= state.rating ? "fill-gold text-gold" : "text-muted-foreground hover:text-gold"}`}
                    />
                  </button>
                ))}
                {state.rating && (
                  <span className="ml-2 text-sm text-muted-foreground">
                    You rated this {state.rating}/5
                  </span>
                )}
              </div>
              {!state.postSurveyDone && (
                <Button
                  size="sm"
                  variant="outline"
                  className="mt-4 border-gold/60 text-navy hover:bg-gold/10"
                  onClick={() => setPostSurveyOpen(true)}
                >
                  <GraduationCap className="size-4 text-gold" /> Complete post-course survey
                </Button>
              )}
            </div>
          )}
        </div>

        <aside className="space-y-4">
          <div className="card-soft p-5">
            <div className="text-xs uppercase tracking-widest text-muted-foreground">
              Your progress
            </div>
            <div className="mt-2 flex items-end gap-2">
              <div className="font-display text-3xl font-bold text-navy">{progressPct}%</div>
            </div>
            <div className="mt-3">
              <Progress value={progressPct} tone="gold" />
            </div>
            <Button
              className="mt-4 w-full bg-navy text-navy-foreground hover:bg-navy/90"
              onClick={handlePrimaryCta}
              disabled={primaryLabel === "Course complete"}
            >
              {primaryLabel}
            </Button>
            {certificate && (
              <Link to={`/certificates/${certificate.id}`}>
                <Button
                  variant="outline"
                  className="mt-2 w-full border-gold/60 text-navy hover:bg-gold/10"
                >
                  <Award className="size-4 text-gold" /> View certificate
                </Button>
              </Link>
            )}
          </div>
          <div className="card-soft p-5">
            <h4 className="font-display font-semibold text-navy">Resources</h4>
            <ul className="mt-3 space-y-2 text-sm">
              {(course.resources ?? []).map((r) => (
                <li key={r.name}>
                  <button
                    onClick={() =>
                      r.url
                        ? window.open(r.url, "_blank", "noopener,noreferrer")
                        : toast(r.name, {
                            description:
                              "Prototype only — file downloads connect once storage is in place.",
                          })
                    }
                    className="flex items-center gap-2 text-navy hover:underline"
                  >
                    <FileText className="size-4 text-gold" /> {r.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </AppShell>
  );
}
