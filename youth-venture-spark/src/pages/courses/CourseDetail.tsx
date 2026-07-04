import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { AppShell } from "@/components/yerh/AppShell";
import { Pill, Progress } from "@/components/yerh/ui-bits";
import { Button } from "@/components/ui/button";
import { useProgress } from "@/app/progress-context";
import { COURSES } from "@/app/mock-data";
import {
  ArrowLeft,
  PlayCircle,
  FileText,
  CheckCircle2,
  Lock,
  Award,
  Star,
  ClipboardCheck,
} from "lucide-react";
import { toast } from "sonner";

const LESSON_TITLES = [
  "Intro & framing",
  "Worksheet walkthrough",
  "Founder interview",
  "Case study",
  "Practice exercise",
];

export default function CourseDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const course = COURSES.find((c) => c.id === id) ?? COURSES[0];
  const {
    getCourseState,
    getCourseProgress,
    enrollCourse,
    completeLesson,
    rateCourse,
    getCertificatesFor,
  } = useProgress();

  const state = getCourseState(course.id);
  const progressPct = getCourseProgress(course);
  const certificate = getCertificatesFor("Course", course.id)[0];

  const lessons = Array.from({ length: course.lessons }).map((_, i) => ({
    title: `Lesson ${i + 1} · ${LESSON_TITLES[i % LESSON_TITLES.length]}`,
    done: state.completedLessons.includes(i),
    locked:
      !state.enrolled ||
      (i > 0 && !state.completedLessons.includes(i - 1) && !state.completedLessons.includes(i)),
  }));

  const firstIncomplete = lessons.findIndex((l) => !l.done);
  const [activeLesson, setActiveLesson] = useState<number | null>(null);
  const allLessonsDone = state.enrolled && state.completedLessons.length >= course.lessons;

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

  const handlePrimaryCta = () => {
    if (!state.enrolled) {
      enrollCourse(course);
      toast.success("Enrolled!", {
        description: `You're in — start with Lesson 1 of ${course.title}.`,
      });
      setActiveLesson(0);
      return;
    }
    if (allLessonsDone) {
      navigate(`/courses/${course.id}/quiz`);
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
              <p className="mt-3 text-sm text-muted-foreground">
                Taught by <b className="text-navy">{course.instructor}</b>. Includes weekly live
                Q&amp;A, downloadable worksheets, and a final capstone project reviewed by a YERH
                mentor.
              </p>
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
                    <span className="text-xs text-muted-foreground">12 min</span>
                  </button>
                  {activeLesson === i && (
                    <div className="mb-4 ml-8 rounded-md border border-border bg-muted/30 p-4">
                      <div className="flex aspect-video items-center justify-center rounded bg-navy/90 text-navy-foreground/70">
                        <PlayCircle className="size-10" />
                      </div>
                      <p className="mt-3 text-sm text-muted-foreground">
                        Lesson preview content for <b className="text-navy">{l.title}</b>. In the
                        full build this streams the actual video and worksheet.
                      </p>
                      {!l.done && (
                        <Button
                          size="sm"
                          className="mt-3 bg-navy text-navy-foreground hover:bg-navy/90"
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
                  <div className="flex items-center justify-between gap-3">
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
                    <Link to={`/courses/${course.id}/quiz`}>
                      <Button size="sm" className="bg-navy text-navy-foreground hover:bg-navy/90">
                        Take final quiz
                      </Button>
                    </Link>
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
              {["Lean Canvas template.pdf", "Pricing worksheet.xlsx", "Reading list.md"].map(
                (r) => (
                  <li key={r}>
                    <button
                      onClick={() =>
                        toast(r, {
                          description:
                            "Prototype only — file downloads connect once the resource library backend is in place.",
                        })
                      }
                      className="flex items-center gap-2 text-navy hover:underline"
                    >
                      <FileText className="size-4 text-gold" /> {r}
                    </button>
                  </li>
                ),
              )}
            </ul>
          </div>
        </aside>
      </div>
    </AppShell>
  );
}
