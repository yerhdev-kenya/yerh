import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import { Pill, Progress } from "@/components/shared";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { SurveyModal } from "@/components/yerh/SurveyModal";
import { PaymentModal } from "@/components/shared";
import { courseEffectivePrice } from "@/lib/types/learning";
import { QuizDialog } from "@/components/yerh/QuizDialog";
import { LearningPlayerModal } from "@/components/yerh/LearningPlayerModal";
import {
  useCourse,
  useEnrollment,
  useEnrollInCourse,
  useLessonCompletions,
  useCompleteLesson,
  useCourseQuizSummary,
  useMyQuizAttempts,
  useRedoCourse,
} from "@/hooks/useCourses";
import { formatDuration } from "@/lib/types/learning";
import { useMyCertificates } from "@/hooks/useCertificates";
import { useSubmitMeRecord } from "@/hooks/useMe";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { useMyMentorshipMatches } from "@/hooks/useMentorship";
import {
  DEFAULT_PRE_SURVEY,
  DEFAULT_POST_SURVEY,
  confidenceScoreFrom,
  type SurveyAnswers,
} from "@/config/surveys";
import {
  ArrowLeft,
  ChevronRight,
  PlayCircle,
  FileText,
  CheckCircle2,
  Lock,
  Award,
  ClipboardCheck,
  GraduationCap,
  BookOpen,
  Clock,
  Wrench,
  ClipboardList,
  XCircle,
  RotateCcw,
} from "lucide-react";
import { toast } from "sonner";
import { isGatedLesson } from "@/lib/types/learning";

const TYPE_ICON = {
  video: PlayCircle,
  reading: BookOpen,
  file: FileText,
  practical: Wrench,
  assessment: ClipboardList,
} as const;
const TYPE_LABEL = {
  video: "Video lesson",
  reading: "Reading",
  file: "Downloadable file",
  practical: "Practical execution",
  assessment: "Module assessment",
} as const;

const LEVEL_LABEL: Record<string, string> = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
};

function lessonPreview(content: string | null | undefined) {
  if (!content) return "Open this lesson to begin learning.";
  const plainText = content
    .replace(/[#*_>`~-]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return plainText.length > 140 ? `${plainText.slice(0, 140)}…` : plainText;
}

export default function CourseDetail() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const requireAuth = useRequireAuth();
  const { data: course, isLoading } = useCourse(id);
  const { data: enrollment } = useEnrollment(id);
  const { data: completions = [] } = useLessonCompletions();
  const { data: certificates = [] } = useMyCertificates();
  const enroll = useEnrollInCourse();
  const completeLesson = useCompleteLesson();
  const submitMeRecord = useSubmitMeRecord();
  const { data: myMatches } = useMyMentorshipMatches();

  const [playerLessonId, setPlayerLessonId] = useState<string | null>(null);
  const [preSurveyOpen, setPreSurveyOpen] = useState(false);
  const [postSurveyOpen, setPostSurveyOpen] = useState(false);
  const [quizOpen, setQuizOpen] = useState(false);

  const modules = useMemo(() => course?.course_modules ?? [], [course?.course_modules]);
  // Not `course.quizzes[0]` — RLS keeps the raw quiz row (and its answer key)
  // away from learners. This is the answer-free summary view.
  const { data: quiz } = useCourseQuizSummary(id);
  const { data: attempts = [] } = useMyQuizAttempts(id);
  const redoCourse = useRedoCourse();
  const maxAttempts = quiz?.max_quiz_attempts ?? null;
  const attemptsUsed = attempts.length;
  const flatLessons = useMemo(() => modules.flatMap((m) => m.course_lessons), [modules]);
  const completedIds = useMemo(() => new Set(completions.map((c) => c.lesson_id)), [completions]);
  const isEnrolled = !!enrollment;
  const hasMentorMatch = myMatches?.some(
    (m) => m.mentor_id === course?.created_by && ["active", "completed"].includes(m.status),
  );
  const isCompleted = enrollment?.status === "completed";
  const outOfQuizAttempts = maxAttempts !== null && attemptsUsed >= maxAttempts && !isCompleted;
  const allLessonsDone = flatLessons.length > 0 && flatLessons.every((l) => completedIds.has(l.id));
  const certificate = certificates.find(
    (c) => c.certificate_type === "course" && c.reference_id === id,
  );

  useEffect(() => {
    if ((location.state as { openQuiz?: boolean } | null)?.openQuiz && allLessonsDone) {
      setQuizOpen(true);
    }
  }, [location.state, allLessonsDone]);

  const isLocked = (lessonId: string) => {
    const idx = flatLessons.findIndex((l) => l.id === lessonId);
    if (!isEnrolled) return true;
    if (idx <= 0) return false;
    return !completedIds.has(flatLessons[idx - 1].id) && !completedIds.has(lessonId);
  };

  const firstIncompleteId = flatLessons.find((l) => !completedIds.has(l.id))?.id ?? null;

  const openLesson = (lessonId: string) => {
    if (!isEnrolled) {
      toast("Enroll in this course first", {
        description: "Click Enroll now to unlock the curriculum.",
      });
      return;
    }
    if (isLocked(lessonId)) {
      toast("Complete the previous lesson first", { description: "Lessons unlock in order." });
      return;
    }
    setPlayerLessonId(lessonId);
  };

  const [paymentNoticeOpen, setPaymentNoticeOpen] = useState(false);
  const doEnroll = async () => {
    if (!id) return;
    if (!hasMentorMatch && course?.created_by) {
      toast.info("Mentor Required", {
        description: "You need to request this mentor first before enrolling.",
      });
      navigate(`/mentorship?mentor=${course.created_by}`);
      return;
    }
    if (courseEffectivePrice(course) > 0) {
      setPaymentNoticeOpen(true);
      return;
    }
    try {
      await enroll.mutateAsync(id);
      toast.success("Enrolled!", {
        description: `You're in — start with Lesson 1 of ${course?.title}.`,
      });
      if (flatLessons[0]) setPlayerLessonId(flatLessons[0].id);
    } catch (err) {
      toast.error("Couldn't enroll", { description: (err as Error).message });
    }
  };

  const handlePaymentSuccess = async () => {
    try {
      await enroll.mutateAsync(id!);
      toast.success("Enrolled!", {
        description: `You're in — start with Lesson 1 of ${course?.title}.`,
      });
      if (flatLessons[0]) setPlayerLessonId(flatLessons[0].id);
    } catch (err) {
      toast.error("Couldn't enroll", { description: (err as Error).message });
    }
  };

  const beginEnrollment = () => {
    if (!requireAuth(`/courses/${id}`)) return;
    if (course?.pricing_type === "paid") {
      setPaymentNoticeOpen(true);
      return;
    }
    setPreSurveyOpen(true);
  };

  const handlePrimaryCta = () => {
    if (!isEnrolled) {
      beginEnrollment();
      return;
    }
    if (outOfQuizAttempts) {
      if (course?.id) redoCourse.mutate(course.id);
      return;
    }
    if (allLessonsDone) {
      setQuizOpen(true);
      return;
    }
    openLesson(firstIncompleteId ?? flatLessons[0]?.id);
  };

  const markLessonComplete = async (lessonId: string) => {
    try {
      await completeLesson.mutateAsync(lessonId);
      toast.success("Lesson complete");
    } catch (err) {
      toast.error("Couldn't save progress", { description: (err as Error).message });
    }
  };

  const markModuleComplete = async (lessonIds: string[]) => {
    if (!isEnrolled) {
      toast("Enroll in this course first", {
        description: "Your progress is available after enrollment.",
      });
      return;
    }

    try {
      for (const lessonId of lessonIds) {
        if (!completedIds.has(lessonId)) await completeLesson.mutateAsync(lessonId);
      }
      toast.success("Module complete", { description: "Your learning progress has been updated." });
    } catch (err) {
      toast.error("Complete the earlier lessons first", {
        description: (err as Error).message,
      });
    }
  };

  const submitPreSurvey = async (answers: SurveyAnswers) => {
    try {
      await submitMeRecord.mutateAsync({
        survey_type: "pre_training",
        survey_responses: answers,
        reference_type: "course",
        reference_id: id ?? null,
      });
    } catch {
      toast("You're enrolled, but we couldn't save your pre-course survey", {
        description: "You can retry it from your dashboard later.",
      });
    }
    await doEnroll();
  };

  const submitPostSurvey = async (answers: SurveyAnswers) => {
    try {
      await submitMeRecord.mutateAsync({
        survey_type: "post_training",
        survey_responses: answers,
        reference_type: "course",
        reference_id: id ?? null,
      });
      toast.success("Thanks for your feedback!");
    } catch (err) {
      toast.error("Couldn't submit survey", { description: (err as Error).message });
    }
  };

  if (isLoading) {
    return (
      <AppShell title="Loading course…">
        <Skeleton className="h-96 rounded-xl" />
      </AppShell>
    );
  }

  if (!course) {
    return (
      <AppShell title="Course not found">
        <p className="text-sm text-muted-foreground">
          This course doesn't exist or isn't published yet.{" "}
          <Link to="/courses" className="text-gold underline">
            Back to catalog
          </Link>
        </p>
      </AppShell>
    );
  }

  const primaryLabel = !isEnrolled
    ? "Enroll now"
    : isCompleted
      ? "Course complete"
      : outOfQuizAttempts
        ? "Redo Whole Course"
        : allLessonsDone
          ? "Take final quiz"
          : "Continue learning";

  return (
    <AppShell
      title={course.title}
      subtitle="Entrepreneurship course"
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
        questions={DEFAULT_PRE_SURVEY}
        onSubmit={submitPreSurvey}
      />
      <SurveyModal
        open={postSurveyOpen}
        onOpenChange={setPostSurveyOpen}
        title="You made it — one last thing"
        description="A short post-course survey so we can measure what changed."
        questions={DEFAULT_POST_SURVEY}
        onSubmit={submitPostSurvey}
      />
      <QuizDialog
        open={quizOpen}
        onOpenChange={setQuizOpen}
        courseId={course.id}
        courseTitle={course.title}
        quiz={quiz}
      />
      <PaymentModal
        isOpen={paymentNoticeOpen}
        onCancel={() => setPaymentNoticeOpen(false)}
        amount={courseEffectivePrice(course)}
        description={`Unlock ${course.title} to start learning.`}
        title="Course Enrollment"
        onSuccess={handlePaymentSuccess}
      />
      {playerLessonId && (
        <LearningPlayerModal
          open={!!playerLessonId}
          onOpenChange={(o) => !o && setPlayerLessonId(null)}
          courseId={course.id}
          courseTitle={course.title}
          modules={modules}
          activeLessonId={playerLessonId}
          completedLessonIds={completedIds}
          onComplete={markLessonComplete}
          onNavigate={setPlayerLessonId}
          courseProgress={enrollment?.progress_percentage ?? 0}
          onTakeQuiz={() => {
            setPlayerLessonId(null);
            setQuizOpen(true);
          }}
        />
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <div className="card-soft overflow-hidden">
            <div className="relative aspect-video bg-gradient-to-br from-navy via-[#152244] to-[#1e3a5f]">
              {course.cover_image_url && (
                <>
                  <img
                    src={course.cover_image_url}
                    alt=""
                    aria-hidden="true"
                    className="absolute inset-0 size-full object-cover opacity-70"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy/90 via-navy/40 to-transparent" />
                </>
              )}
              <div className="absolute inset-0 grid place-items-center">
                <button
                  onClick={() =>
                    isEnrolled
                      ? openLesson(firstIncompleteId ?? flatLessons[0]?.id)
                      : handlePrimaryCta()
                  }
                  className="grid size-16 place-items-center rounded-full bg-gold text-gold-foreground shadow-elevated transition hover:scale-105"
                  aria-label="Start course"
                >
                  <PlayCircle className="size-8" />
                </button>
              </div>
            </div>
            <div className="p-6">
              <div className="flex flex-wrap items-center gap-2">
                {course.category && <Pill tone="navy">{course.category}</Pill>}
                {course.level && <Pill>{LEVEL_LABEL[course.level] ?? course.level}</Pill>}
                {formatDuration(course.estimated_minutes) && (
                  <Pill>
                    <Clock className="mr-1 inline size-3.5" />
                    {formatDuration(course.estimated_minutes)}
                  </Pill>
                )}
                <Pill tone="gold">Pass mark {quiz?.pass_mark ?? course.pass_mark_percentage}%</Pill>
                <Pill>Certificate on completion</Pill>
              </div>

              {course.summary && (
                <p className="mt-4 font-display text-lg font-medium text-navy">{course.summary}</p>
              )}

              <h2 className="mt-4 font-display text-2xl font-bold text-navy">About this course</h2>
              <p className="mt-2 text-sm text-muted-foreground">{course.description}</p>

              {course.learning_outcomes?.length > 0 && (
                <div className="mt-6">
                  <h3 className="font-display text-sm font-semibold text-navy">
                    What you'll be able to do
                  </h3>
                  <ul className="mt-2 space-y-1.5">
                    {course.learning_outcomes.map((outcome) => (
                      <li key={outcome} className="flex gap-2 text-sm text-muted-foreground">
                        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-gold" />
                        {outcome}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {course.prerequisites && (
                <div className="mt-6">
                  <h3 className="font-display text-sm font-semibold text-navy">Before you start</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{course.prerequisites}</p>
                </div>
              )}

              {course.instructor_name && hasMentorMatch && (
                <div className="mt-6 flex items-center gap-3 border-t border-border pt-4">
                  <div className="grid size-10 shrink-0 place-items-center rounded-full bg-navy font-display font-bold text-navy-foreground">
                    {course.instructor_name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="text-sm font-medium text-navy">{course.instructor_name}</div>
                    {course.instructor_title && (
                      <div className="text-xs text-muted-foreground">{course.instructor_title}</div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div id="curriculum" className="card-soft p-6">
            <h3 className="font-display text-lg font-semibold text-navy">
              Curriculum · {modules.length} modules · {flatLessons.length} lessons
            </h3>

            <Accordion type="multiple" defaultValue={[modules[0]?.id]} className="mt-2">
              {modules.map((mod) => {
                const moduleDone = mod.course_lessons.every((l) => completedIds.has(l.id));
                const moduleStarted = mod.course_lessons.some((l) => completedIds.has(l.id));
                return (
                  <AccordionItem key={mod.id} value={mod.id}>
                    <AccordionTrigger>
                      <div className="flex flex-1 items-center justify-between pr-3 text-left">
                        <div className="font-display text-sm font-semibold text-navy">
                          {mod.title}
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
                      {!moduleDone && (
                        <div className="mb-3 flex items-center justify-between gap-3 rounded-lg bg-accent/30 px-3 py-2">
                          <span className="text-xs text-muted-foreground">
                            Mark each lesson in this module as complete in order.
                          </span>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={!isEnrolled || completeLesson.isPending}
                            onClick={() =>
                              markModuleComplete(
                                mod.course_lessons
                                  .filter((l) => !isGatedLesson(l.content_type))
                                  .map((l) => l.id),
                              )
                            }
                          >
                            <CheckCircle2 className="size-3.5" />
                            {completeLesson.isPending ? "Updating…" : "Mark module complete"}
                          </Button>
                        </div>
                      )}
                      <ul className="grid gap-3 md:grid-cols-2">
                        {mod.course_lessons.map((l) => {
                          const done = completedIds.has(l.id);
                          const locked = isLocked(l.id);
                          const Icon = TYPE_ICON[l.content_type];
                          return (
                            <li key={l.id}>
                              <button
                                onClick={() => openLesson(l.id)}
                                className={`flex min-h-32 w-full flex-col justify-between rounded-xl border p-4 text-left transition hover:border-gold/50 hover:bg-accent/20 ${
                                  locked
                                    ? "border-border bg-muted/20"
                                    : "border-border bg-background"
                                }`}
                              >
                                <div className="flex items-start justify-between gap-3">
                                  <div className="flex min-w-0 items-center gap-2">
                                    {done ? (
                                      <CheckCircle2 className="size-4 shrink-0 text-gold" />
                                    ) : locked ? (
                                      <Lock className="size-4 shrink-0 text-muted-foreground" />
                                    ) : (
                                      <Icon className="size-4 shrink-0 text-navy" />
                                    )}
                                    <span
                                      className={`truncate text-sm font-semibold ${locked ? "text-muted-foreground" : "text-navy"}`}
                                    >
                                      {l.title}
                                    </span>
                                  </div>
                                  <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
                                </div>
                                <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                                  {lessonPreview(l.content_body)}
                                </p>
                                <div className="mt-3 flex items-center justify-between text-[11px] font-medium text-muted-foreground">
                                  <span>
                                    {l.content_type === "file"
                                      ? "Course material"
                                      : TYPE_LABEL[l.content_type]}
                                  </span>
                                  <span>
                                    {done
                                      ? "Completed"
                                      : locked
                                        ? "Locked"
                                        : l.content_type === "practical"
                                          ? "Submission required"
                                          : l.content_type === "assessment"
                                            ? "Assessment required"
                                            : "Open lesson"}
                                  </span>
                                </div>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </AccordionContent>
                  </AccordionItem>
                );
              })}
            </Accordion>

            {allLessonsDone && (
              <div className="mt-4 rounded-md bg-accent/40 p-4">
                {isCompleted ? (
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
                ) : outOfQuizAttempts ? (
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-sm font-medium text-destructive">
                      <XCircle className="size-4" /> All {maxAttempts} attempts for the final quiz have been used.
                    </div>
                    <Button
                      size="sm"
                      className="bg-navy text-navy-foreground hover:bg-navy/90"
                      onClick={() => course?.id && redoCourse.mutate(course.id)}
                      disabled={redoCourse.isPending}
                    >
                      <RotateCcw className={`size-3.5 mr-1.5 ${redoCourse.isPending ? "animate-spin" : ""}`} />
                      {redoCourse.isPending ? "Resetting Course..." : "Redo Whole Course"}
                    </Button>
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

          {allLessonsDone && !isCompleted && (
            <div className="card-soft p-6">
              <h3 className="font-display text-lg font-semibold text-navy">One more thing</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Tell us how this course went — it helps us report real outcomes to KCA University
                and our funders.
              </p>
              <Button
                size="sm"
                variant="outline"
                className="mt-4 border-gold/60 text-navy hover:bg-gold/10"
                onClick={() => setPostSurveyOpen(true)}
              >
                <GraduationCap className="size-4 text-gold" /> Complete post-course survey
              </Button>
            </div>
          )}
        </div>

        <aside className="space-y-4">
          <div className="card-soft p-5">
            <div className="text-xs uppercase tracking-widest text-muted-foreground">
              Your progress
            </div>
            <div className="mt-2 flex items-end gap-2">
              <div className="font-display text-3xl font-bold text-navy">
                {enrollment?.progress_percentage ?? 0}%
              </div>
            </div>
            <div className="mt-3">
              <Progress value={enrollment?.progress_percentage ?? 0} tone="gold" />
            </div>
            <Button
              className="mt-4 w-full bg-navy text-navy-foreground hover:bg-navy/90"
              onClick={handlePrimaryCta}
              disabled={
                primaryLabel === "Course complete" ||
                enroll.isPending ||
                redoCourse.isPending
              }
            >
              {enroll.isPending
                ? "Enrolling…"
                : redoCourse.isPending
                  ? "Resetting Course..."
                  : primaryLabel}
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
        </aside>
      </div>
    </AppShell>
  );
}
