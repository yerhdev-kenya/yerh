import { useEffect, useMemo, useState, useRef } from "react";
import { Link, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import { useCourseAccess } from "@/hooks/useCourseAccess";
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
import { courseEffectivePrice, formatDuration, isGatedLesson } from "@/lib/types/learning";
import { QuizDialog } from "@/components/yerh/QuizDialog";
import { BookReader } from "@/components/learning/BookReader";
import { SubtopicFeedback } from "@/components/learning/SubtopicFeedback";
import { SubtopicForum } from "@/components/learning/SubtopicForum";
import { LessonActivityPanel } from "@/components/learning/LessonActivityPanel";
import {
  useCourse,
  useEnrollment,
  useEnrollInCourse,
  useLessonCompletions,
  useCompleteLesson,
  useCourseQuizSummary,
  useMyQuizAttempts,
  useRedoCourse,
  useUpdateLastAccessedLecture,
} from "@/hooks/useCourses";
import { useMyCertificates, useIssueCourseCertificate } from "@/hooks/useCertificates";
import { useSubmitMeRecord } from "@/hooks/useMe";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { useAuth } from "@/app/auth-context";
import { useMyMentorshipMatches } from "@/hooks/useMentorship";
import { DEFAULT_PRE_SURVEY, DEFAULT_POST_SURVEY, type SurveyAnswers } from "@/config/surveys";
import type { CourseLesson, CourseModule } from "@/lib/rows.learning";
import {
  ArrowLeft,
  ChevronRight,
  ChevronLeft,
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
  ExternalLink,
  Download,
  FolderArchive,
  LayoutDashboard,
  Check,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";

const TYPE_ICON = {
  video: PlayCircle,
  reading: BookOpen,
  file: FileText,
  practical: Wrench,
  assessment: ClipboardList,
} as const;

const TYPE_LABEL = {
  video: "Video lecture",
  reading: "Reading",
  file: "Downloadable material",
  practical: "Practical execution",
  assessment: "Module assessment",
} as const;

const LEVEL_LABEL: Record<string, string> = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
};

function toEmbedUrl(url: string) {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes("youtu.be")) {
      return `https://www.youtube.com/embed/${parsed.pathname.slice(1)}?autoplay=0&rel=0`;
    }
    if (parsed.hostname.includes("youtube.com")) {
      const videoId = parsed.searchParams.get("v") ?? parsed.pathname.split("/").pop();
      return videoId ? `https://www.youtube.com/embed/${videoId}?autoplay=0&rel=0` : url;
    }
    if (parsed.hostname.includes("vimeo.com")) {
      const videoId = parsed.pathname.split("/").filter(Boolean).pop();
      return videoId ? `https://player.vimeo.com/video/${videoId}` : url;
    }
    return url;
  } catch {
    return url;
  }
}

function isDirectVideoUrl(url: string) {
  return /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(url);
}

export default function CourseDetail() {
  const { id } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const requireAuth = useRequireAuth();
  const { user } = useAuth();

  const { data: course, isLoading } = useCourse(id);
  const listPrice = Number(course?.price_amount ?? 0);
  const baseEffectivePrice = courseEffectivePrice(course);
  const { data: access } = useCourseAccess(id, listPrice, baseEffectivePrice);
  const { data: enrollment } = useEnrollment(id);
  const { data: completions = [] } = useLessonCompletions();
  const { data: certificates = [] } = useMyCertificates();
  const enroll = useEnrollInCourse();
  const completeLesson = useCompleteLesson();
  const submitMeRecord = useSubmitMeRecord();
  const { data: myMatches } = useMyMentorshipMatches();
  const updateLastAccessed = useUpdateLastAccessedLecture();
  const issueCertificate = useIssueCourseCertificate();

  // Verified founders & youth entrepreneurs can take masterclasses directly without needing a mentor or venture
  const isVerifiedFounderOrEntrepreneur =
    user?.role === "youth_entrepreneur" ||
    !!user?.profile?.has_paid_admission ||
    !!user?.profile?.founder_admission_paid ||
    user?.canAccessAdminPortal;

  // Modals & triggers
  const [preSurveyOpen, setPreSurveyOpen] = useState(false);
  const [postSurveyOpen, setPostSurveyOpen] = useState(false);
  const [quizOpen, setQuizOpen] = useState(false);
  const [paymentNoticeOpen, setPaymentNoticeOpen] = useState(false);
  const [certPaymentOpen, setCertPaymentOpen] = useState(false);
  const [isIssuingCert, setIsIssuingCert] = useState(false);

  // Active view mode: 'player' or 'overview'
  const isEnrolled = !!enrollment;
  const isCompleted = enrollment?.status === "completed";
  const [viewMode, setViewMode] = useState<"player" | "overview">("overview");

  const modules: (CourseModule & { course_lessons: CourseLesson[] })[] = useMemo(
    () => (course?.course_modules as (CourseModule & { course_lessons: CourseLesson[] })[]) ?? [],
    [course?.course_modules],
  );

  const { data: quiz } = useCourseQuizSummary(id);
  const { data: attempts = [] } = useMyQuizAttempts(id);
  const redoCourse = useRedoCourse();
  const maxAttempts = quiz?.max_quiz_attempts ?? null;
  const attemptsUsed = attempts.length;

  const flatLessons = useMemo(() => modules.flatMap((m) => m.course_lessons ?? []), [modules]);
  const completedIds = useMemo(() => new Set(completions.map((c) => c.lesson_id)), [completions]);
  const totalLessons = flatLessons.length;
  const completedLessonsCount = flatLessons.filter((l) => completedIds.has(l.id)).length;
  const remainingLessonsCount = Math.max(0, totalLessons - completedLessonsCount);

  const hasMentorMatch = myMatches?.some(
    (m) => m.mentor_id === course?.created_by && ["active", "completed"].includes(m.status),
  );
  const outOfQuizAttempts = maxAttempts !== null && attemptsUsed >= maxAttempts && !isCompleted;
  const allLessonsDone = flatLessons.length > 0 && flatLessons.every((l) => completedIds.has(l.id));

  const certificate = certificates.find(
    (c) => c.certificate_type === "course" && c.reference_id === id,
  );

  const isLocked = (lessonId: string) => {
    const idx = flatLessons.findIndex((l) => l.id === lessonId);
    if (!isEnrolled) return true;
    if (idx <= 0) return false;
    return !completedIds.has(flatLessons[idx - 1].id) && !completedIds.has(lessonId);
  };

  const firstIncompleteLesson = flatLessons.find((l) => !completedIds.has(l.id)) ?? flatLessons[0];

  // Active lesson ID selection
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);

  // Synchronize initial view mode & active lesson based on query params or enrollment
  useEffect(() => {
    if (!course || flatLessons.length === 0) return;

    const lessonParam = searchParams.get("lesson");
    const resumeParam = searchParams.get("resume") === "true";
    const startParam = searchParams.get("start") === "true";
    const reviewParam = searchParams.get("review") === "true";
    const claimCertParam = searchParams.get("claimCertificate") === "true";

    if (claimCertParam && isCompleted) {
      handleClaimCertificate();
      return;
    }

    if (lessonParam && flatLessons.some((l) => l.id === lessonParam)) {
      setActiveLessonId(lessonParam);
      setViewMode("player");
      return;
    }

    if (resumeParam) {
      const resumeId =
        (enrollment?.last_accessed_lecture_id &&
          flatLessons.some((l) => l.id === enrollment.last_accessed_lecture_id) &&
          enrollment.last_accessed_lecture_id) ||
        firstIncompleteLesson?.id ||
        flatLessons[0]?.id;
      setActiveLessonId(resumeId ?? null);
      setViewMode("player");
      return;
    }

    if (startParam || reviewParam) {
      setActiveLessonId(firstIncompleteLesson?.id ?? flatLessons[0]?.id ?? null);
      setViewMode("player");
      return;
    }

    // Default to player if already enrolled and has made progress
    if (isEnrolled && !activeLessonId) {
      const targetId =
        enrollment?.last_accessed_lecture_id || firstIncompleteLesson?.id || flatLessons[0]?.id;
      setActiveLessonId(targetId ?? null);
      setViewMode("player");
    }
  }, [course?.id, isEnrolled, searchParams, flatLessons.length]);

  // Handle active lesson selection & deep linking
  const handleSelectLesson = (lessonId: string) => {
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
    setActiveLessonId(lessonId);
    setViewMode("player");

    // Persist last accessed lecture
    if (id) {
      updateLastAccessed.mutate({ courseId: id, lectureId: lessonId });
    }

    // Update query params
    setSearchParams({ lesson: lessonId }, { replace: true });
  };

  const activeLesson = useMemo(
    () => flatLessons.find((l) => l.id === activeLessonId) ?? flatLessons[0] ?? null,
    [flatLessons, activeLessonId],
  );

  const activeModule = useMemo(() => {
    if (!activeLesson) return modules[0] ?? null;
    return modules.find((m) => m.id === activeLesson.module_id) ?? modules[0] ?? null;
  }, [modules, activeLesson]);

  const activeIndex = flatLessons.findIndex((l) => l.id === activeLesson?.id);
  const hasPrev = activeIndex > 0;
  const hasNext = activeIndex >= 0 && activeIndex < totalLessons - 1;

  // Video progress & playback position tracking
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoCompletedMarked, setVideoCompletedMarked] = useState(false);

  useEffect(() => {
    setVideoCompletedMarked(false);
    if (!activeLesson || !videoRef.current) return;
    const savedTime = localStorage.getItem(`yerh_video_pos_${activeLesson.id}`);
    if (savedTime && Number(savedTime) > 0) {
      videoRef.current.currentTime = Number(savedTime);
    }
  }, [activeLesson?.id]);

  const handleVideoTimeUpdate = () => {
    if (!videoRef.current || !activeLesson) return;
    const { currentTime, duration } = videoRef.current;
    if (currentTime > 0) {
      localStorage.setItem(`yerh_video_pos_${activeLesson.id}`, String(currentTime));
    }
    // Auto-mark complete at 90%
    if (duration > 0 && currentTime / duration >= 0.9 && !videoCompletedMarked) {
      setVideoCompletedMarked(true);
      if (!completedIds.has(activeLesson.id)) {
        markLessonComplete(activeLesson.id);
      }
    }
  };

  const markLessonComplete = async (lessonId: string) => {
    try {
      await completeLesson.mutateAsync(lessonId);
      toast.success("Lesson completed!");
    } catch (err) {
      toast.error("Couldn't save progress", { description: (err as Error).message });
    }
  };

  const handleNextOrComplete = async () => {
    if (!activeLesson) return;
    if (!completedIds.has(activeLesson.id) && !isGatedLesson(activeLesson.content_type)) {
      await markLessonComplete(activeLesson.id);
    }
    if (hasNext) {
      handleSelectLesson(flatLessons[activeIndex + 1].id);
    } else if (allLessonsDone) {
      setQuizOpen(true);
    }
  };

  const markModuleComplete = async (lessonIds: string[]) => {
    if (!isEnrolled) {
      toast("Enroll in this course first");
      return;
    }
    try {
      for (const lid of lessonIds) {
        if (!completedIds.has(lid)) await completeLesson.mutateAsync(lid);
      }
      toast.success("Module complete", { description: "Your learning progress has been updated." });
    } catch (err) {
      toast.error("Complete earlier lessons first", { description: (err as Error).message });
    }
  };

  const doEnroll = async () => {
    if (!id) return;
    // Verified founders & entrepreneurs can take masterclasses directly without needing a mentor or venture
    if (!isVerifiedFounderOrEntrepreneur && !hasMentorMatch && course?.created_by) {
      toast.info("Mentor or Entrepreneur Access Required", {
        description: "Verified founders and entrepreneurs can access masterclasses directly.",
      });
      navigate(`/mentorship?mentor=${course.created_by}`);
      return;
    }
    if ((access?.effectivePrice ?? baseEffectivePrice) > 0) {
      setPaymentNoticeOpen(true);
      return;
    }
    try {
      await enroll.mutateAsync(id);
      toast.success("Enrolled!", {
        description: `You're in — start with Lesson 1 of ${course?.title}.`,
      });
      if (flatLessons[0]) {
        setActiveLessonId(flatLessons[0].id);
        setViewMode("player");
      }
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
      if (flatLessons[0]) {
        setActiveLessonId(flatLessons[0].id);
        setViewMode("player");
      }
    } catch (err) {
      toast.error("Couldn't enroll", { description: (err as Error).message });
    }
  };

  const beginEnrollment = () => {
    if (access && !access.hasAccess) {
      toast.error("Restricted Access", {
        description: "This course is restricted to specific cohorts or organizations.",
      });
      return;
    }
    if (!requireAuth(`/courses/${id}`)) return;
    if (course?.pricing_type === "paid") {
      setPaymentNoticeOpen(true);
      return;
    }
    setPreSurveyOpen(true);
  };

  const handleClaimCertificate = async () => {
    if (!id) return;
    if (certificate) {
      navigate(`/certificates/${certificate.id}`);
      return;
    }

    const fee = course?.certificate_fee_amount ?? 500;
    if (fee > 0) {
      setCertPaymentOpen(true);
    } else {
      issueCertificateDirectly();
    }
  };

  const issueCertificateDirectly = async () => {
    if (!id) return;
    setIsIssuingCert(true);
    try {
      const res = await issueCertificate.mutateAsync(id);
      toast.success("Certificate issued successfully!", {
        description: "Your official credential with verification QR is ready.",
      });
      if (res && res.certificate_id) {
        navigate(`/certificates/${res.certificate_id}`);
      } else {
        navigate("/certificates");
      }
    } catch (err) {
      toast.error("Could not issue certificate", { description: (err as Error).message });
    } finally {
      setIsIssuingCert(false);
    }
  };

  const handleCertPaymentSuccess = async () => {
    setCertPaymentOpen(false);
    await issueCertificateDirectly();
  };

  if (isLoading) {
    return (
      <AppShell title="Loading programme…">
        <Skeleton className="h-96 rounded-xl" />
      </AppShell>
    );
  }

  if (!course) {
    return (
      <AppShell title="Programme not found">
        <p className="text-sm text-muted-foreground">
          This programme doesn't exist or isn't published yet.{" "}
          <Link to="/courses" className="text-gold underline">
            Back to programmes
          </Link>
        </p>
      </AppShell>
    );
  }

  const courseProgress = enrollment?.progress_percentage ?? 0;

  // =========================================================================
  // VIEW MODE 1: IN-PAGE LEARNING PLAYER (Screenshots 2, 3, 4 with Navy & Gold)
  // =========================================================================
  if (viewMode === "player" && isEnrolled && activeLesson) {
    const isDone = completedIds.has(activeLesson.id);
    const isGated = isGatedLesson(activeLesson.content_type);
    const Icon = TYPE_ICON[activeLesson.content_type];

    return (
      <div className="min-h-screen bg-surface flex flex-col">
        {/* Modals */}
        <QuizDialog
          open={quizOpen}
          onOpenChange={setQuizOpen}
          courseId={course.id}
          courseTitle={course.title}
          quiz={quiz}
        />
        <PaymentModal
          isOpen={certPaymentOpen}
          onCancel={() => setCertPaymentOpen(false)}
          amount={course?.certificate_fee_amount ?? 500}
          description={`Official certificate authentication fee for ${course.title}.`}
          title="Certificate Authentication Fee"
          onSuccess={handleCertPaymentSuccess}
          configKey="course_payment_config"
        />

        {/* Top Sticky Header */}
        <header className="sticky top-0 z-30 border-b border-border/70 bg-navy text-navy-foreground shadow-xs px-4 py-3 sm:px-8">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <Link
                to="/courses"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-gold hover:text-gold/80 transition-colors shrink-0"
              >
                <ArrowLeft className="size-3.5" /> Back to Programmes
              </Link>
              <span className="text-navy-foreground/30 hidden sm:inline">|</span>
              <div className="truncate min-w-0">
                <span className="text-xs text-navy-foreground/60 hidden md:inline truncate">
                  {course.title} ·{" "}
                </span>
                <span className="font-display text-sm sm:text-base font-semibold text-white truncate">
                  {activeLesson.title}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Button
                size="sm"
                variant="outline"
                className="border-white/20 text-white bg-transparent hover:bg-white/10 text-xs hidden sm:inline-flex"
                onClick={() => setViewMode("overview")}
              >
                <BookOpen className="size-3.5 mr-1 text-gold" /> Overview
              </Button>
              <Link to="/dashboard">
                <Button
                  size="sm"
                  variant="outline"
                  className="border-white/20 text-white bg-transparent hover:bg-white/10 text-xs"
                >
                  <LayoutDashboard className="size-3.5 mr-1" /> Dashboard
                </Button>
              </Link>
            </div>
          </div>
        </header>

        {/* Player Container */}
        <div className="flex-1 max-w-7xl mx-auto w-full px-4 py-6 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* ------------------------------------------------------------- */}
            {/* LEFT COLUMN: Your Progress Card + Programme Content Accordion */}
            {/* ------------------------------------------------------------- */}
            <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-20">
              {/* Your Progress Card */}
              <div className="rounded-xl border border-border/80 bg-white p-5 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                    Your Progress
                  </span>
                  <span className="rounded-full bg-gold/15 px-2.5 py-0.5 text-xs font-bold text-navy border border-gold/40">
                    {courseProgress}% Complete
                  </span>
                </div>

                <div className="mt-3">
                  <Progress value={courseProgress} tone="gold" className="h-2.5" />
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2 border-t border-border/50 pt-3 text-center">
                  <div>
                    <div className="text-lg font-bold text-navy">{completedLessonsCount}</div>
                    <div className="text-[11px] text-muted-foreground">Completed</div>
                  </div>
                  <div>
                    <div className="text-lg font-bold text-navy">{remainingLessonsCount}</div>
                    <div className="text-[11px] text-muted-foreground">Remaining</div>
                  </div>
                  <div>
                    <div className="text-lg font-bold text-navy">{totalLessons}</div>
                    <div className="text-[11px] text-muted-foreground">Total Topics</div>
                  </div>
                </div>

                {isCompleted ? (
                  <div className="mt-4 border-t border-border/50 pt-3">
                    <Button
                      size="sm"
                      onClick={handleClaimCertificate}
                      disabled={isIssuingCert}
                      className="w-full bg-gold text-navy font-semibold hover:bg-gold/90 shadow-xs"
                    >
                      <Award className="size-4 mr-1.5" />
                      {certificate ? "View Certificate" : "Claim Certificate"}
                    </Button>
                  </div>
                ) : allLessonsDone ? (
                  <div className="mt-4 border-t border-border/50 pt-3">
                    <Button
                      size="sm"
                      onClick={() => setQuizOpen(true)}
                      className="w-full bg-navy text-white hover:bg-navy/90"
                    >
                      <ClipboardCheck className="size-4 mr-1.5 text-gold" />
                      Take Final Quiz
                    </Button>
                  </div>
                ) : null}
              </div>

              {/* Programme Content Accordion */}
              <div className="rounded-xl border border-border/80 bg-white p-4 shadow-xs">
                <div className="mb-3 px-1 flex items-center justify-between">
                  <h3 className="font-display text-sm font-bold text-navy uppercase tracking-wider">
                    Programme Content
                  </h3>
                  <span className="text-xs text-muted-foreground font-medium">
                    {modules.length} Modules
                  </span>
                </div>

                <Accordion
                  type="multiple"
                  defaultValue={[activeModule?.id ?? modules[0]?.id]}
                  className="space-y-2.5"
                >
                  {modules.map((mod, modIdx) => {
                    const modLessons = mod.course_lessons ?? [];
                    const modDone =
                      modLessons.length > 0 && modLessons.every((l) => completedIds.has(l.id));

                    return (
                      <AccordionItem
                        key={mod.id}
                        value={mod.id}
                        className="rounded-lg border border-border/60 bg-muted/5 overflow-hidden"
                      >
                        <AccordionTrigger className="px-3.5 py-3 hover:bg-muted/15 transition-colors">
                          <div className="flex items-center gap-3 text-left w-full pr-2">
                            {/* Numbered circle */}
                            <div
                              className={`grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold ${
                                modDone ? "bg-emerald-600 text-white" : "bg-navy text-gold"
                              }`}
                            >
                              {modDone ? <Check className="size-3.5" /> : modIdx + 1}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="truncate text-xs font-semibold text-navy">
                                {mod.title}
                              </div>
                              <div className="text-[11px] text-muted-foreground">
                                {modLessons.length} lectures
                              </div>
                            </div>
                          </div>
                        </AccordionTrigger>

                        <AccordionContent className="p-0 border-t border-border/40 divide-y divide-border/30 bg-white">
                          {modLessons.map((l, lIdx) => {
                            const isCurrent = l.id === activeLesson.id;
                            const done = completedIds.has(l.id);
                            const locked = isLocked(l.id);
                            const SubIcon = TYPE_ICON[l.content_type] || BookOpen;

                            return (
                              <button
                                key={l.id}
                                type="button"
                                disabled={locked}
                                onClick={() => handleSelectLesson(l.id)}
                                className={`w-full flex items-center justify-between gap-3 px-4 py-3 text-left transition-colors ${
                                  isCurrent
                                    ? "bg-gold/10 border-l-4 border-gold font-medium"
                                    : locked
                                      ? "opacity-50 cursor-not-allowed bg-muted/10"
                                      : "hover:bg-muted/20"
                                }`}
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  {done ? (
                                    <CheckCircle2 className="size-4 text-emerald-600 shrink-0" />
                                  ) : locked ? (
                                    <Lock className="size-4 text-muted-foreground shrink-0" />
                                  ) : (
                                    <SubIcon
                                      className={`size-4 shrink-0 ${isCurrent ? "text-navy" : "text-muted-foreground"}`}
                                    />
                                  )}
                                  <div className="min-w-0">
                                    <div
                                      className={`truncate text-xs ${
                                        isCurrent ? "font-bold text-navy" : "text-foreground"
                                      }`}
                                    >
                                      {lIdx + 1}. {l.title}
                                    </div>
                                    <div className="text-[10px] text-muted-foreground">
                                      {TYPE_LABEL[l.content_type]}
                                    </div>
                                  </div>
                                </div>

                                {isCurrent && (
                                  <span className="shrink-0 rounded-xs bg-navy px-1.5 py-0.5 text-[10px] font-semibold text-white">
                                    Current
                                  </span>
                                )}
                              </button>
                            );
                          })}

                          {/* Quiz Row after module if applicable */}
                          {quiz && modIdx === modules.length - 1 && (
                            <div className="p-3 bg-muted/10 flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <ClipboardList className="size-4 text-gold shrink-0" />
                                <span className="text-xs font-semibold text-navy">
                                  Programme Assessment
                                </span>
                              </div>
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-7 text-[11px] border-gold/60 text-navy hover:bg-gold/10"
                                onClick={() => setQuizOpen(true)}
                              >
                                Take Quiz
                              </Button>
                            </div>
                          )}
                        </AccordionContent>
                      </AccordionItem>
                    );
                  })}
                </Accordion>
              </div>
            </aside>

            {/* ------------------------------------------------------------- */}
            {/* MAIN COLUMN: Sub-topic Player, Controls, Feedback & Forum     */}
            {/* ------------------------------------------------------------- */}
            <main className="lg:col-span-8 space-y-6">
              {/* Lecture Title & Header Card */}
              <div className="rounded-xl border border-border/80 bg-white p-6 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-gold">
                    {activeModule?.title ?? "Programme Module"}
                  </span>
                  <div className="flex items-center gap-2">
                    <Pill tone="navy">
                      <Icon className="mr-1 inline size-3.5" />
                      {TYPE_LABEL[activeLesson.content_type]}
                    </Pill>
                    {isDone && (
                      <Pill tone="gold">
                        <CheckCircle2 className="mr-1 inline size-3.5 text-emerald-700" />
                        Completed
                      </Pill>
                    )}
                  </div>
                </div>

                <h1 className="mt-2 font-display text-2xl font-bold text-navy sm:text-3xl">
                  {activeLesson.title}
                </h1>

                {/* ----------------------------------------------------------- */}
                {/* CONTENT AREA BASED ON TYPE                                 */}
                {/* ----------------------------------------------------------- */}
                <div className="mt-6">
                  {/* VIDEO TYPE */}
                  {activeLesson.content_type === "video" && (
                    <div className="space-y-4">
                      <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-navy shadow-md">
                        {activeLesson.media_url ? (
                          isDirectVideoUrl(activeLesson.media_url) ? (
                            <video
                              ref={videoRef}
                              src={activeLesson.media_url}
                              controls
                              className="size-full object-cover"
                              onTimeUpdate={handleVideoTimeUpdate}
                            />
                          ) : (
                            <iframe
                              src={toEmbedUrl(activeLesson.media_url)}
                              title={activeLesson.title}
                              className="size-full border-0"
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                              allowFullScreen
                            />
                          )
                        ) : (
                          <div className="flex size-full flex-col items-center justify-center p-6 text-center text-white/70">
                            <PlayCircle className="size-16 text-gold mb-2" />
                            <p className="text-sm font-medium">No video source attached.</p>
                          </div>
                        )}
                      </div>

                      {activeLesson.content_body && (
                        <div className="prose prose-sm max-w-none rounded-lg bg-muted/15 p-4 text-foreground leading-relaxed">
                          <ReactMarkdown>{activeLesson.content_body}</ReactMarkdown>
                        </div>
                      )}
                    </div>
                  )}

                  {/* READING TYPE (Book-style 3D flip reader) */}
                  {activeLesson.content_type === "reading" && (
                    <div className="mt-2">
                      <BookReader
                        title={activeLesson.title}
                        pdfUrl={activeLesson.media_url}
                        pages={activeLesson.extracted_pages}
                        fallbackText={activeLesson.content_body}
                        isCompleted={isDone}
                        onComplete={() => markLessonComplete(activeLesson.id)}
                        onNext={hasNext ? handleNextOrComplete : undefined}
                      />
                    </div>
                  )}

                  {/* FILE TYPE */}
                  {activeLesson.content_type === "file" && (
                    <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed border-border/80 bg-muted/10 p-10 text-center">
                      <FileText className="size-14 text-gold" />
                      <div>
                        <div className="font-display text-lg font-bold text-navy">
                          {activeLesson.title}
                        </div>
                        {activeLesson.content_body && (
                          <p className="mt-2 text-sm text-muted-foreground max-w-md">
                            {activeLesson.content_body}
                          </p>
                        )}
                      </div>
                      {activeLesson.media_url ? (
                        <a
                          href={activeLesson.media_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2"
                        >
                          <Button className="bg-navy text-white hover:bg-navy/90">
                            <Download className="size-4 mr-2 text-gold" /> Download Resource
                          </Button>
                        </a>
                      ) : (
                        <p className="text-xs text-muted-foreground">No file link attached.</p>
                      )}
                    </div>
                  )}

                  {/* PRACTICAL / GATED ASSIGNMENT */}
                  {isGated && (
                    <div className="mt-4">
                      <LessonActivityPanel lesson={activeLesson as any} courseId={course.id} />
                    </div>
                  )}
                </div>

                {/* Navigation Controls Bar */}
                <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-border/60 pt-5">
                  <Button
                    variant="outline"
                    disabled={!hasPrev}
                    onClick={() => hasPrev && handleSelectLesson(flatLessons[activeIndex - 1].id)}
                    className="border-navy/20 text-navy hover:bg-navy/5"
                  >
                    <ChevronLeft className="size-4 mr-1" /> Previous Topic
                  </Button>

                  <span className="text-xs font-medium text-muted-foreground">
                    Lecture {activeIndex + 1} of {totalLessons}
                  </span>

                  <Button
                    onClick={handleNextOrComplete}
                    className="bg-navy text-white hover:bg-navy/90 font-medium"
                  >
                    {!isDone ? (
                      <>
                        <CheckCircle2 className="size-4 mr-1.5 text-gold" />
                        Mark Complete &amp; Next
                      </>
                    ) : hasNext ? (
                      <>
                        Next Lecture <ChevronRight className="size-4 ml-1" />
                      </>
                    ) : (
                      <>
                        Complete Programme <Award className="size-4 ml-1.5 text-gold" />
                      </>
                    )}
                  </Button>
                </div>
              </div>

              {/* Course Tools & Materials Section */}
              {course.materials && course.materials.length > 0 && (
                <div className="rounded-xl border border-border/80 bg-white p-6 shadow-xs">
                  <div className="flex items-center gap-2 mb-3">
                    <FolderArchive className="size-5 text-gold" />
                    <h3 className="font-display text-base font-bold text-navy">
                      Tools &amp; Programme Materials
                    </h3>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {course.materials.map((mat) => (
                      <a
                        key={mat.id}
                        href={mat.file_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between rounded-lg border border-border/60 p-3 hover:bg-muted/15 transition-colors"
                      >
                        <div className="min-w-0 pr-2">
                          <div className="text-xs font-semibold text-navy truncate">
                            {mat.title}
                          </div>
                          {mat.file_type && (
                            <div className="text-[10px] uppercase text-muted-foreground">
                              {mat.file_type} {mat.file_size ? `· ${mat.file_size}` : ""}
                            </div>
                          )}
                        </div>
                        <Download className="size-4 text-gold shrink-0" />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* 1–5 Star Sub-topic Feedback Card */}
              <SubtopicFeedback lessonId={activeLesson.id} courseId={course.id} />

              {/* Sub-topic Discussion Forum Card */}
              <SubtopicForum lessonId={activeLesson.id} courseId={course.id} />
            </main>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // VIEW MODE 2: COURSE OVERVIEW & SYLLABUS (For Unenrolled or Overview Toggle)
  // =========================================================================
  const primaryLabel =
    access && !access.hasAccess
      ? "Access Restricted"
      : !isEnrolled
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
      subtitle="Entrepreneurship Programme"
      actions={
        <div className="flex items-center gap-2">
          {isEnrolled && (
            <Button
              size="sm"
              className="bg-navy text-white hover:bg-navy/90"
              onClick={() => {
                setActiveLessonId(firstIncompleteLesson?.id ?? flatLessons[0]?.id ?? null);
                setViewMode("player");
              }}
            >
              <PlayCircle className="size-4 mr-1.5 text-gold" /> Continue to Player
            </Button>
          )}
          <Link to="/courses">
            <Button size="sm" variant="outline">
              <ArrowLeft className="size-4 mr-1" /> Catalog
            </Button>
          </Link>
        </div>
      }
    >
      <SurveyModal
        open={preSurveyOpen}
        onOpenChange={setPreSurveyOpen}
        title="Before you begin"
        description="A quick pre-course survey — this helps us measure your progress and confidence over time."
        questions={DEFAULT_PRE_SURVEY}
        onSubmit={async (answers: SurveyAnswers) => {
          try {
            await submitMeRecord.mutateAsync({
              survey_type: "pre_training",
              survey_responses: answers,
              reference_type: "course",
              reference_id: id ?? null,
            });
          } catch {
            console.warn("Pre-survey save skipped");
          }
          await doEnroll();
        }}
      />
      <SurveyModal
        open={postSurveyOpen}
        onOpenChange={setPostSurveyOpen}
        title="You made it — one last thing"
        description="A short post-course survey so we can measure what changed."
        questions={DEFAULT_POST_SURVEY}
        onSubmit={async (answers: SurveyAnswers) => {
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
        }}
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
        amount={access?.effectivePrice ?? baseEffectivePrice}
        description={`Unlock ${course.title} to start learning.`}
        title="Programme Enrollment"
        onSuccess={handlePaymentSuccess}
        configKey="course_payment_config"
      />
      <PaymentModal
        isOpen={certPaymentOpen}
        onCancel={() => setCertPaymentOpen(false)}
        amount={course?.certificate_fee_amount ?? 500}
        description={`Official certificate authentication fee for ${course.title}.`}
        title="Certificate Authentication Fee"
        onSuccess={handleCertPaymentSuccess}
        configKey="course_payment_config"
      />

      <div className="grid gap-8 lg:grid-cols-3">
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
                  onClick={() => {
                    if (isEnrolled) {
                      handleSelectLesson(firstIncompleteLesson?.id ?? flatLessons[0]?.id);
                    } else {
                      beginEnrollment();
                    }
                  }}
                  className="grid size-16 place-items-center rounded-full bg-gold text-navy shadow-elevated transition hover:scale-105"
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
                {isVerifiedFounderOrEntrepreneur && (
                  <Pill tone="gold">
                    <Sparkles className="mr-1 inline size-3.5 text-gold" /> Founder Direct Access
                  </Pill>
                )}
              </div>

              {course.summary && (
                <p className="mt-4 font-display text-lg font-medium text-navy">{course.summary}</p>
              )}

              <h2 className="mt-4 font-display text-2xl font-bold text-navy">
                About this programme
              </h2>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                {course.description}
              </p>

              {course.learning_outcomes && course.learning_outcomes.length > 0 && (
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

              {course.instructor_name && (
                <div className="mt-6 flex items-center gap-3 border-t border-border pt-4">
                  <div className="grid size-10 shrink-0 place-items-center rounded-full bg-navy font-display font-bold text-white">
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

            <Accordion type="multiple" defaultValue={[modules[0]?.id]} className="mt-3">
              {modules.map((mod, idx) => {
                const modLessons = mod.course_lessons ?? [];
                const moduleDone =
                  modLessons.length > 0 && modLessons.every((l) => completedIds.has(l.id));
                const moduleStarted = modLessons.some((l) => completedIds.has(l.id));

                return (
                  <AccordionItem key={mod.id} value={mod.id}>
                    <AccordionTrigger>
                      <div className="flex flex-1 items-center justify-between pr-3 text-left">
                        <div className="flex items-center gap-2.5">
                          <span className="grid size-6 place-items-center rounded-full bg-navy text-[11px] font-bold text-gold">
                            {idx + 1}
                          </span>
                          <span className="font-display text-sm font-semibold text-navy">
                            {mod.title}
                          </span>
                        </div>
                        {moduleDone ? (
                          <Pill tone="gold">
                            <CheckCircle2 className="mr-1 inline size-3.5" /> Complete
                          </Pill>
                        ) : moduleStarted ? (
                          <Pill tone="navy">In progress</Pill>
                        ) : null}
                      </div>
                    </AccordionTrigger>
                    <AccordionContent>
                      <ul className="grid gap-3 sm:grid-cols-2">
                        {modLessons.map((l) => {
                          const done = completedIds.has(l.id);
                          const locked = isLocked(l.id);
                          const IconComp = TYPE_ICON[l.content_type] || BookOpen;

                          return (
                            <li key={l.id}>
                              <button
                                onClick={() => handleSelectLesson(l.id)}
                                className={`flex min-h-28 w-full flex-col justify-between rounded-xl border p-4 text-left transition hover:border-gold/50 hover:bg-muted/15 ${
                                  locked
                                    ? "border-border bg-muted/10 opacity-70"
                                    : "border-border bg-white"
                                }`}
                              >
                                <div className="flex items-start justify-between gap-3">
                                  <div className="flex min-w-0 items-center gap-2">
                                    {done ? (
                                      <CheckCircle2 className="size-4 shrink-0 text-emerald-600" />
                                    ) : locked ? (
                                      <Lock className="size-4 shrink-0 text-muted-foreground" />
                                    ) : (
                                      <IconComp className="size-4 shrink-0 text-navy" />
                                    )}
                                    <span
                                      className={`truncate text-sm font-semibold ${
                                        locked ? "text-muted-foreground" : "text-navy"
                                      }`}
                                    >
                                      {l.title}
                                    </span>
                                  </div>
                                  <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
                                </div>
                                <div className="mt-3 flex items-center justify-between text-[11px] font-medium text-muted-foreground">
                                  <span>{TYPE_LABEL[l.content_type]}</span>
                                  <span>
                                    {done ? "Completed" : locked ? "Locked" : "Open lecture"}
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
          </div>
        </div>

        {/* Sidebar Summary */}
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
              className="mt-4 w-full bg-navy text-white hover:bg-navy/90"
              onClick={() => {
                if (!isEnrolled) {
                  beginEnrollment();
                } else if (outOfQuizAttempts) {
                  if (course?.id) redoCourse.mutate(course.id);
                } else if (allLessonsDone) {
                  setQuizOpen(true);
                } else {
                  handleSelectLesson(firstIncompleteLesson?.id ?? flatLessons[0]?.id);
                }
              }}
              disabled={
                primaryLabel === "Course complete" || enroll.isPending || redoCourse.isPending
              }
            >
              {enroll.isPending
                ? "Enrolling…"
                : redoCourse.isPending
                  ? "Resetting Course..."
                  : primaryLabel}
            </Button>

            {isCompleted && (
              <Button
                variant="outline"
                onClick={handleClaimCertificate}
                disabled={isIssuingCert}
                className="mt-2 w-full border-gold/60 text-navy hover:bg-gold/10"
              >
                <Award className="size-4 mr-1.5 text-gold" />
                {certificate ? "View certificate" : "Claim certificate"}
              </Button>
            )}
          </div>
        </aside>
      </div>
    </AppShell>
  );
}
