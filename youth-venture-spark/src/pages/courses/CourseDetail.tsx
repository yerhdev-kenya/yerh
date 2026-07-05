import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { AppShell } from "@/components/yerh/AppShell";
import { Pill, Progress } from "@/components/yerh/ui-bits";
import { Button } from "@/components/ui/button";
import { SurveyModal } from "@/components/yerh/SurveyModal";
import { QuizDialog } from "@/components/yerh/QuizDialog";
import { useProgress } from "@/app/progress-context";
import {
  COURSES,
  MENTORS,
  getLessonContent,
  DEFAULT_PRE_SURVEY,
  DEFAULT_POST_SURVEY,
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
  ClipboardList,
} from "lucide-react";
import { toast } from "sonner";

export default function CourseDetail() {
  const { id } = useParams();
  const location = useLocation();
  const course = COURSES.find((c) => c.id === id) ?? COURSES[0];
  const facilitator = MENTORS.find((m) => m.id === course.facilitatorId);
  const preSurvey = course.preSurvey ?? DEFAULT_PRE_SURVEY;
  const postSurvey = course.postSurvey ?? DEFAULT_POST_SURVEY;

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

  const lessons = Array.from({ length: course.lessons }).map((_, i) => {
    const content = getLessonContent(course, i);
    return {
      ...content,
      done: state.completedLessons.includes(i),
      locked:
        !state.enrolled ||
        (i > 0 && !state.completedLessons.includes(i - 1) && !state.completedLessons.includes(i)),
    };
  });

  const firstIncomplete = lessons.findIndex((l) => !l.done);
  const [activeLesson, setActiveLesson] = useState<number | null>(null);
  const [preSurveyOpen, setPreSurveyOpen] = useState(false);
  const [postSurveyOpen, setPostSurveyOpen] = useState(false);
  const [quizOpen, setQuizOpen] = useState(false);
  const allLessonsDone = state.enrolled && state.completedLessons.length >= course.lessons;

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

  const openLesson = (index: number) => {
    if (!state.enrolled) {
      toast("Enroll in this course first", {
        description: "Click Enroll now to unlock the curriculum.",
      });
      return;
    }
    if (lessons[index].locked) {
      toast("Complete the previous lesson first", { description: "Lessons unlock in order." });
      return;
    }
    setActiveLesson(index);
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
    setActiveLesson(0);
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
    const target = firstIncomplete === -1 ? 0 : firstIncomplete;
    setActiveLesson(target);
    document.getElementById("curriculum")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const markLessonComplete = (index: number) => {
    completeLesson(course, index);
    toast.success(`Lesson ${index + 1} complete`);
    if (index + 1 < course.lessons) {
      setActiveLesson(index + 1);
    } else {
      setActiveLesson(null);
      toast("All lessons complete", {
        description: "Take the final quiz to earn your certificate.",
      });
    }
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
        onSubmit={() => {
          submitCoursePreSurvey(course.id);
          enrollCourse(course);
          toast.success("Enrolled!", {
            description: `You're in — start with Lesson 1 of ${course.title}.`,
          });
          setActiveLesson(0);
        }}
      />
      <SurveyModal
        open={postSurveyOpen}
        onOpenChange={setPostSurveyOpen}
        title="You made it — one last thing"
        description="A short post-course survey so we can measure what changed."
        questions={postSurvey}
        onSubmit={() => {
          submitCoursePostSurvey(course.id);
          toast.success("Thanks for your feedback!");
        }}
      />
      <QuizDialog open={quizOpen} onOpenChange={setQuizOpen} course={course} />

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
              Curriculum · {course.modules} modules
            </h3>
            <ul className="mt-4 divide-y divide-border">
              {lessons.map((l, i) => (
                <li key={i}>
                  <button
                    onClick={() => openLesson(i)}
                    className={`flex w-full items-center justify-between py-3 text-left transition ${activeLesson === i ? "rounded-md bg-accent/40 px-2" : ""}`}
                  >
                    <div className="flex items-center gap-3">
                      {l.done ? (
                        <CheckCircle2 className="size-5 text-gold" />
                      ) : l.locked ? (
                        <Lock className="size-5 text-muted-foreground" />
                      ) : (
                        <PlayCircle className="size-5 text-navy" />
                      )}
                      <span
                        className={`text-sm ${l.locked ? "text-muted-foreground" : "text-navy"}`}
                      >
                        {l.title}
                      </span>
                    </div>
                    <span className="text-xs text-muted-foreground">{l.videoDuration}</span>
                  </button>
                  {activeLesson === i && (
                    <div className="mb-4 ml-8 space-y-3 rounded-md border border-border bg-muted/30 p-4">
                      <div className="flex aspect-video items-center justify-center rounded bg-navy/90 text-navy-foreground/70">
                        <div className="text-center">
                          <PlayCircle className="mx-auto size-10" />
                          <div className="mt-2 text-xs">{l.videoTitle}</div>
                        </div>
                      </div>
                      <div className="flex items-start gap-2 text-sm text-muted-foreground">
                        <FileText className="mt-0.5 size-4 shrink-0 text-gold" />
                        <span>
                          Reading: <b className="text-navy">{l.document}</b>
                        </span>
                      </div>
                      <div className="flex items-start gap-2 text-sm text-muted-foreground">
                        <ClipboardList className="mt-0.5 size-4 shrink-0 text-gold" />
                        <span>Assignment: {l.assignment}</span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {l.resources.map((r) => (
                          <button
                            key={r.name}
                            onClick={() =>
                              toast(r.name, {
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
                      {!l.done && (
                        <Button
                          size="sm"
                          className="bg-navy text-navy-foreground hover:bg-navy/90"
                          onClick={() => markLessonComplete(i)}
                        >
                          <CheckCircle2 className="size-4" /> Mark complete & continue
                        </Button>
                      )}
                    </div>
                  )}
                </li>
              ))}
            </ul>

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
                      toast(r.name, {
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
