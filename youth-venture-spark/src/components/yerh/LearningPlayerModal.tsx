import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Pill, Progress } from "@/components/shared";
import type { CourseModule, CourseLesson } from "@/lib/rows";
import {
  X,
  ChevronLeft,
  ChevronRight,
  PlayCircle,
  BookOpen,
  FileText,
  CheckCircle2,
  ExternalLink,
  List,
  Lock,
  Wrench,
  ClipboardList,
} from "lucide-react";
import { LessonActivityPanel } from "@/components/learning/LessonActivityPanel";
import { isGatedLesson } from "@/lib/types/learning";

type ModuleWithLessons = CourseModule & { course_lessons: CourseLesson[] };

const TYPE_ICON: Record<CourseLesson["content_type"], typeof PlayCircle> = {
  video: PlayCircle,
  reading: BookOpen,
  file: FileText,
  practical: Wrench,
  assessment: ClipboardList,
};

const TYPE_LABEL: Record<CourseLesson["content_type"], string> = {
  video: "Video lesson",
  reading: "Reading",
  file: "Downloadable file",
  practical: "Practical execution",
  assessment: "Module assessment",
};

function toEmbedUrl(url: string) {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes("youtu.be")) {
      return `https://www.youtube.com/embed/${parsed.pathname.slice(1)}`;
    }
    if (parsed.hostname.includes("youtube.com")) {
      const videoId = parsed.searchParams.get("v") ?? parsed.pathname.split("/").pop();
      return videoId ? `https://www.youtube.com/embed/${videoId}` : url;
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

function findLocation(modules: ModuleWithLessons[], lessonId: string) {
  for (let moduleIndex = 0; moduleIndex < modules.length; moduleIndex++) {
    const lessonIndex = modules[moduleIndex].course_lessons.findIndex((l) => l.id === lessonId);
    if (lessonIndex !== -1) {
      return { moduleIndex, lesson: modules[moduleIndex].course_lessons[lessonIndex] };
    }
  }
  return null;
}

export function LearningPlayerModal({
  open,
  onOpenChange,
  courseId,
  courseTitle,
  modules,
  activeLessonId,
  completedLessonIds,
  onComplete,
  onNavigate,
  courseProgress,
  onTakeQuiz,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  courseId: string;
  courseTitle: string;
  modules: ModuleWithLessons[];
  activeLessonId: string;
  completedLessonIds: Set<string>;
  onComplete: (lessonId: string) => void;
  onNavigate: (lessonId: string) => void;
  courseProgress: number;
  onTakeQuiz: () => void;
}) {
  const [tocOpen, setTocOpen] = useState(false);
  const [showCompletion, setShowCompletion] = useState(false);
  const [completionReady, setCompletionReady] = useState(false);
  const flat = modules.flatMap((courseModule) => courseModule.course_lessons);
  const total = flat.length;
  const activeIndex = flat.findIndex((lesson) => lesson.id === activeLessonId);
  const location = findLocation(modules, activeLessonId);

  useEffect(() => {
    setCompletionReady(false);
    const timer = window.setTimeout(() => setCompletionReady(true), 5000);
    return () => window.clearTimeout(timer);
  }, [activeLessonId]);

  if (!location) return null;
  const { moduleIndex, lesson } = location;
  const module = modules[moduleIndex];
  const isDone = completedLessonIds.has(lesson.id);
  // Practical / assessment lessons are completed by doing the work, never by
  // ticking a box — the server writes lesson_completions for them.
  const isGated = isGatedLesson(lesson.content_type);
  const Icon = TYPE_ICON[lesson.content_type];
  const hasPrev = activeIndex > 0;
  const hasNext = activeIndex < total - 1;

  const handleMarkComplete = () => {
    onComplete(lesson.id);
    if (hasNext) {
      onNavigate(flat[activeIndex + 1].id);
    } else {
      setShowCompletion(true);
    }
  };

  if (showCompletion) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="grid h-screen w-screen max-w-none place-items-center rounded-none border-0 bg-navy p-6 text-center text-white sm:rounded-none">
          <div className="max-w-md">
            <div className="mx-auto grid size-20 place-items-center rounded-full bg-gold/15">
              <CheckCircle2 className="size-10 text-gold" />
            </div>
            <p className="mt-6 text-xs font-semibold uppercase tracking-widest text-gold">
              Course progress
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold">Every lesson complete</h2>
            <p className="mt-3 text-white/75">
              You have finished the learning part of {courseTitle}. Take the final quiz when you are
              ready to earn your certificate.
            </p>
            <div className="mt-6">
              <Progress value={100} tone="gold" />
            </div>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <Button
                variant="outline"
                onClick={() => onOpenChange(false)}
                className="border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white"
              >
                Back to course
              </Button>
              <Button onClick={onTakeQuiz} className="bg-gold text-navy hover:bg-gold/90">
                Take final quiz
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="left-0 top-0 h-screen w-screen max-w-none translate-x-0 translate-y-0 gap-0 rounded-none border-0 bg-background p-0 sm:rounded-none"
        onInteractOutside={(event) => event.preventDefault()}
      >
        <DialogTitle className="sr-only">{lesson.title}</DialogTitle>
        <div className="flex h-full flex-col">
          <header className="flex shrink-0 items-center justify-between border-b border-border bg-navy px-4 py-3 text-navy-foreground sm:px-8">
            <div className="min-w-0">
              <div className="truncate text-xs uppercase tracking-widest text-navy-foreground/60">
                {courseTitle} · {module.title}
              </div>
              <div className="truncate font-display text-base font-semibold sm:text-lg">
                {lesson.title}
              </div>
            </div>
            <div className="ml-4 flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => setTocOpen((value) => !value)}
                className="grid size-9 place-items-center rounded-full transition hover:bg-white/10"
                aria-label={tocOpen ? "Hide lesson list" : "Show lesson list"}
                aria-expanded={tocOpen}
              >
                <List className="size-5" />
              </button>
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                className="grid size-9 place-items-center rounded-full transition hover:bg-white/10"
                aria-label="Exit focus mode"
              >
                <X className="size-5" />
              </button>
            </div>
          </header>

          <div className="shrink-0 border-b border-border bg-muted/30 px-4 py-3 sm:px-8">
            <div className="flex items-center justify-between gap-4 text-xs font-medium text-muted-foreground">
              <span>
                {module.title} · Lesson {activeIndex + 1} of {total}
              </span>
              <span>{courseProgress}% complete</span>
            </div>
            <Progress value={courseProgress} tone="gold" className="mt-2 h-1.5" />
          </div>

          <div className="relative flex min-h-0 flex-1 overflow-hidden">
            {tocOpen && (
              <aside className="absolute inset-y-0 left-0 z-20 w-full max-w-sm overflow-y-auto border-r border-border bg-background p-4 shadow-xl sm:relative sm:w-72 sm:max-w-none sm:shrink-0 sm:shadow-none">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="font-display font-semibold text-navy">Course lessons</h2>
                  <button
                    type="button"
                    onClick={() => setTocOpen(false)}
                    className="grid size-9 place-items-center rounded-full text-muted-foreground hover:bg-muted"
                    aria-label="Close lesson list"
                  >
                    <X className="size-4" />
                  </button>
                </div>
                <div className="space-y-4">
                  {modules.map((courseModule) => (
                    <section key={courseModule.id}>
                      <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        {courseModule.title}
                      </h3>
                      <div className="space-y-1">
                        {courseModule.course_lessons.map((courseLesson) => {
                          const lessonIndex = flat.findIndex((item) => item.id === courseLesson.id);
                          const locked =
                            lessonIndex > 0 &&
                            !completedLessonIds.has(flat[lessonIndex - 1].id) &&
                            courseLesson.id !== activeLessonId;
                          return (
                            <button
                              key={courseLesson.id}
                              type="button"
                              disabled={locked}
                              onClick={() => {
                                onNavigate(courseLesson.id);
                                setTocOpen(false);
                              }}
                              className={`w-full rounded-lg border px-3 py-2.5 text-left transition ${
                                courseLesson.id === activeLessonId
                                  ? "border-gold bg-gold/10"
                                  : locked
                                    ? "border-transparent text-muted-foreground/60"
                                    : "border-transparent hover:bg-muted"
                              }`}
                            >
                              <span className="flex items-start gap-2">
                                {locked ? (
                                  <Lock className="mt-0.5 size-3.5 shrink-0" />
                                ) : completedLessonIds.has(courseLesson.id) ? (
                                  <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-emerald-600" />
                                ) : (
                                  <span className="mt-0.5 size-3.5 shrink-0 rounded-full border border-current" />
                                )}
                                <span className="min-w-0">
                                  <span className="block text-sm font-medium text-current">
                                    {courseLesson.title}
                                  </span>
                                  {locked && (
                                    <span className="mt-0.5 block text-[11px] text-muted-foreground">
                                      Complete the previous lesson to unlock
                                    </span>
                                  )}
                                </span>
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </section>
                  ))}
                </div>
              </aside>
            )}

            <div className="flex-1 overflow-y-auto">
              <div className="mx-auto max-w-2xl px-4 py-8 sm:px-8">
                <div className="mb-4 flex items-center gap-2">
                  <Pill tone="gold">
                    <Icon className="mr-1 inline size-3.5" /> {TYPE_LABEL[lesson.content_type]}
                  </Pill>
                  {isDone && (
                    <Pill>
                      <CheckCircle2 className="mr-1 inline size-3.5 text-emerald-600" /> Completed
                    </Pill>
                  )}
                </div>

                {lesson.content_type === "video" && (
                  <div>
                    {lesson.media_url ? (
                      <iframe
                        src={toEmbedUrl(lesson.media_url)}
                        title={lesson.title}
                        className="aspect-video w-full rounded-lg bg-navy"
                        allow="fullscreen"
                        allowFullScreen
                      />
                    ) : (
                      <div className="flex aspect-video items-center justify-center rounded-lg bg-muted/40 text-muted-foreground">
                        No video link added for this lesson yet.
                      </div>
                    )}
                    {lesson.content_body && (
                      <div className="prose prose-sm mt-4 max-w-none text-muted-foreground">
                        <ReactMarkdown>{lesson.content_body}</ReactMarkdown>
                      </div>
                    )}
                  </div>
                )}

                {lesson.content_type === "reading" && (
                  <div className="prose prose-sm max-w-none text-[15px] leading-7 text-foreground">
                    <ReactMarkdown>
                      {lesson.content_body || "No reading content added for this lesson yet."}
                    </ReactMarkdown>
                  </div>
                )}

                {lesson.content_type === "file" && (
                  <div className="flex flex-col items-center gap-4 rounded-lg border border-dashed border-border bg-muted/30 p-10 text-center">
                    <FileText className="size-12 text-gold" />
                    <div>
                      <div className="font-display text-base font-semibold text-navy">
                        {lesson.title}
                      </div>
                      {lesson.content_body && (
                        <p className="mt-1 text-sm text-muted-foreground">{lesson.content_body}</p>
                      )}
                    </div>
                    {lesson.media_url ? (
                      <a href={lesson.media_url} target="_blank" rel="noopener noreferrer">
                        <Button variant="outline">
                          <ExternalLink className="size-4" /> Open file
                        </Button>
                      </a>
                    ) : (
                      <p className="text-xs text-muted-foreground">No file link added yet.</p>
                    )}
                  </div>
                )}

                {isGated && <LessonActivityPanel lesson={lesson} courseId={courseId} />}
              </div>
            </div>
          </div>

          <footer className="flex shrink-0 items-center justify-between border-t border-border bg-background px-4 py-3 sm:px-8">
            <Button
              variant="outline"
              disabled={!hasPrev}
              onClick={() => onNavigate(flat[activeIndex - 1].id)}
            >
              <ChevronLeft className="size-4" /> Previous
            </Button>
            <span className="text-xs text-muted-foreground">
              {hasNext ? "Up next" : "Final lesson"}
            </span>
            {isDone ? (
              <Button
                className="bg-navy text-navy-foreground hover:bg-navy/90"
                disabled={!hasNext}
                onClick={() => hasNext && onNavigate(flat[activeIndex + 1].id)}
              >
                Next <ChevronRight className="size-4" />
              </Button>
            ) : isGated ? (
              <span className="text-xs font-medium text-muted-foreground">
                {lesson.content_type === "practical"
                  ? "Submit your work to complete this lesson"
                  : "Pass the assessment to complete this lesson"}
              </span>
            ) : (
              <Button
                className="bg-navy text-navy-foreground hover:bg-navy/90"
                onClick={handleMarkComplete}
                disabled={!completionReady}
              >
                <CheckCircle2 className="size-4" />
                {completionReady
                  ? `Mark complete${hasNext ? " & next" : ""}`
                  : "Read through first"}
              </Button>
            )}
          </footer>
        </div>
      </DialogContent>
    </Dialog>
  );
}
