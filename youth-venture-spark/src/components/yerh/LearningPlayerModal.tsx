import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Pill } from "@/components/yerh/ui-bits";
import type { Course, CourseModule, ModuleLesson } from "@/app/mock-data";
import {
  X,
  ChevronLeft,
  ChevronRight,
  PlayCircle,
  BookOpen,
  FileText,
  Link2,
  HelpCircle,
  ClipboardList,
  CheckCircle2,
  Download,
  ExternalLink,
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

const TYPE_LABEL: Record<ModuleLesson["type"], string> = {
  video: "Video lesson",
  reading: "Reading",
  pdf: "Document",
  link: "External resource",
  quiz: "Knowledge check",
  assignment: "Assignment",
};

function findLocation(modules: CourseModule[], flatIndex: number) {
  for (let mi = 0; mi < modules.length; mi++) {
    const li = modules[mi].lessons.findIndex((l) => l.index === flatIndex);
    if (li !== -1) return { moduleIndex: mi, lessonIndex: li, lesson: modules[mi].lessons[li] };
  }
  return null;
}

export function LearningPlayerModal({
  open,
  onOpenChange,
  course,
  modules,
  activeIndex,
  completedLessons,
  onComplete,
  onNavigate,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  course: Course;
  modules: CourseModule[];
  activeIndex: number;
  completedLessons: number[];
  onComplete: (flatIndex: number) => void;
  onNavigate: (flatIndex: number) => void;
}) {
  const flat = modules.flatMap((m) => m.lessons);
  const total = flat.length;
  const location = findLocation(modules, activeIndex);
  const [quizChoice, setQuizChoice] = useState<number | null>(null);
  const [quizCorrect, setQuizCorrect] = useState(false);

  useEffect(() => {
    setQuizChoice(null);
    setQuizCorrect(false);
  }, [activeIndex]);

  if (!location) return null;
  const { moduleIndex, lesson } = location;
  const module = modules[moduleIndex];
  const isDone = completedLessons.includes(activeIndex);
  const Icon = TYPE_ICON[lesson.type];
  const hasPrev = activeIndex > 0;
  const hasNext = activeIndex < total - 1;

  const handleMarkComplete = () => {
    onComplete(activeIndex);
    if (hasNext) {
      onNavigate(activeIndex + 1);
    } else {
      toast.success("Module complete", {
        description: "You've finished every lesson in this course.",
      });
      onOpenChange(false);
    }
  };

  const handleQuizPick = (i: number) => {
    setQuizChoice(i);
    const correct = i === lesson.quizAnswerIndex;
    setQuizCorrect(correct);
    if (!correct) toast("Not quite — take another look and try again.");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="left-0 top-0 h-screen w-screen max-w-none translate-x-0 translate-y-0 gap-0 rounded-none border-0 bg-background p-0 sm:rounded-none"
        onInteractOutside={(e) => e.preventDefault()}
      >
        <DialogTitle className="sr-only">{lesson.title}</DialogTitle>

        <div className="flex h-full flex-col">
          {/* Focused header — no sidebar/app nav, just course context + close */}
          <header className="flex shrink-0 items-center justify-between border-b border-border bg-navy px-4 py-3 text-navy-foreground sm:px-8">
            <div className="min-w-0">
              <div className="truncate text-xs uppercase tracking-widest text-navy-foreground/60">
                {course.title} · {module.title}
              </div>
              <div className="truncate font-display text-base font-semibold sm:text-lg">
                {lesson.title}
              </div>
            </div>
            <button
              onClick={() => onOpenChange(false)}
              className="ml-4 grid size-9 shrink-0 place-items-center rounded-full transition hover:bg-white/10"
              aria-label="Exit focus mode"
            >
              <X className="size-5" />
            </button>
          </header>

          {/* Progress dots */}
          <div className="flex shrink-0 gap-1 overflow-x-auto border-b border-border bg-muted/30 px-4 py-2 sm:px-8">
            {flat.map((l) => (
              <button
                key={l.id}
                onClick={() => onNavigate(l.index)}
                aria-label={`Go to ${l.title}`}
                className={`h-1.5 flex-1 min-w-6 rounded-full transition ${
                  l.index === activeIndex
                    ? "bg-gold"
                    : completedLessons.includes(l.index)
                      ? "bg-navy/60"
                      : "bg-border"
                }`}
              />
            ))}
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto">
            <div className="mx-auto max-w-2xl px-4 py-8 sm:px-8">
              <div className="mb-4 flex items-center gap-2">
                <Pill tone="gold">
                  <Icon className="mr-1 inline size-3.5" /> {TYPE_LABEL[lesson.type]}
                </Pill>
                {isDone && (
                  <Pill>
                    <CheckCircle2 className="mr-1 inline size-3.5 text-emerald-600" /> Completed
                  </Pill>
                )}
              </div>

              {lesson.type === "video" && (
                <div>
                  <div className="flex aspect-video items-center justify-center rounded-lg bg-gradient-to-br from-navy via-[oklch(0.28_0.08_264)] to-[oklch(0.4_0.1_264)] text-navy-foreground/80">
                    <div className="text-center">
                      <PlayCircle className="mx-auto size-14" />
                      <div className="mt-3 text-sm">{lesson.videoTitle}</div>
                      <div className="text-xs text-navy-foreground/60">{lesson.videoDuration}</div>
                    </div>
                  </div>
                  <p className="mt-4 text-sm text-muted-foreground">
                    Watch the full video, then mark this lesson complete to unlock the next one.
                  </p>
                </div>
              )}

              {lesson.type === "reading" && (
                <div className="prose prose-sm max-w-none whitespace-pre-line text-[15px] leading-7 text-foreground">
                  {lesson.richText}
                </div>
              )}

              {lesson.type === "pdf" && (
                <div className="flex flex-col items-center gap-4 rounded-lg border border-dashed border-border bg-muted/30 p-10 text-center">
                  <FileText className="size-12 text-gold" />
                  <div>
                    <div className="font-display text-base font-semibold text-navy">
                      {lesson.document}
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Read through this document, then mark it complete.
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    onClick={() =>
                      toast(lesson.document, {
                        description:
                          "Prototype only — document viewing connects once storage is in place.",
                      })
                    }
                  >
                    <Download className="size-4" /> Open document
                  </Button>
                </div>
              )}

              {lesson.type === "link" && (
                <div className="flex flex-col items-center gap-4 rounded-lg border border-dashed border-border bg-muted/30 p-10 text-center">
                  <Link2 className="size-12 text-gold" />
                  <div>
                    <div className="font-display text-base font-semibold text-navy">
                      External resource
                    </div>
                    <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                      This lesson links out to further reading curated by your facilitator.
                    </p>
                  </div>
                  <a href={lesson.externalUrl} target="_blank" rel="noopener noreferrer">
                    <Button className="bg-navy text-navy-foreground hover:bg-navy/90">
                      <ExternalLink className="size-4" /> Open resource
                    </Button>
                  </a>
                </div>
              )}

              {lesson.type === "assignment" && (
                <div className="rounded-lg border border-border bg-muted/20 p-6">
                  <div className="flex items-center gap-2 text-sm font-semibold text-navy">
                    <ClipboardList className="size-4 text-gold" /> Assignment brief
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">{lesson.assignment}</p>
                  <Button
                    variant="outline"
                    className="mt-4"
                    disabled
                    title="Submission storage is coming in a future release"
                  >
                    Upload submission (coming soon)
                  </Button>
                </div>
              )}

              {lesson.type === "quiz" && (
                <div>
                  <p className="font-display text-lg font-semibold text-navy">
                    {lesson.quizPrompt}
                  </p>
                  <div className="mt-4 space-y-2">
                    {(lesson.quizOptions ?? []).map((opt, i) => {
                      const picked = quizChoice === i;
                      const showCorrect = quizChoice !== null && i === lesson.quizAnswerIndex;
                      const showWrong = picked && !quizCorrect;
                      return (
                        <button
                          key={i}
                          onClick={() => handleQuizPick(i)}
                          className={`flex w-full items-center gap-3 rounded-md border px-4 py-3 text-left text-sm transition ${
                            showCorrect
                              ? "border-emerald-500 bg-emerald-50 text-emerald-800"
                              : showWrong
                                ? "border-rose-400 bg-rose-50 text-rose-700"
                                : "border-border text-muted-foreground hover:border-navy/30"
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {lesson.resources.length > 0 && (
                <div className="mt-8 border-t border-border pt-5">
                  <div className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                    Downloadable resources
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {lesson.resources.map((r) =>
                      r.type === "Link" && r.url ? (
                        <a
                          key={r.name}
                          href={r.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-2.5 py-1 text-xs text-navy hover:border-gold/60"
                        >
                          <ExternalLink className="size-3.5 text-gold" /> {r.name}
                        </a>
                      ) : (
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
                      ),
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Footer navigation */}
          <footer className="flex shrink-0 items-center justify-between border-t border-border bg-background px-4 py-3 sm:px-8">
            <Button
              variant="outline"
              disabled={!hasPrev}
              onClick={() => onNavigate(activeIndex - 1)}
            >
              <ChevronLeft className="size-4" /> Previous
            </Button>
            <span className="text-xs text-muted-foreground">
              Lesson {activeIndex + 1} of {total}
            </span>
            {isDone ? (
              <Button
                className="bg-navy text-navy-foreground hover:bg-navy/90"
                disabled={!hasNext}
                onClick={() => hasNext && onNavigate(activeIndex + 1)}
              >
                Next <ChevronRight className="size-4" />
              </Button>
            ) : (
              <Button
                className="bg-navy text-navy-foreground hover:bg-navy/90"
                disabled={lesson.type === "quiz" && !quizCorrect}
                onClick={handleMarkComplete}
              >
                <CheckCircle2 className="size-4" /> Mark complete{hasNext ? " & next" : ""}
              </Button>
            )}
          </footer>
        </div>
      </DialogContent>
    </Dialog>
  );
}
