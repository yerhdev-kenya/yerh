import { useEffect } from "react";
import ReactMarkdown from "react-markdown";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Pill } from "@/components/shared";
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
} from "lucide-react";
import { toast } from "sonner";

type ModuleWithLessons = CourseModule & { course_lessons: CourseLesson[] };

const TYPE_ICON: Record<CourseLesson["content_type"], typeof PlayCircle> = {
  video: PlayCircle,
  reading: BookOpen,
  file: FileText,
};

const TYPE_LABEL: Record<CourseLesson["content_type"], string> = {
  video: "Video lesson",
  reading: "Reading",
  file: "Downloadable file",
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
  for (let mi = 0; mi < modules.length; mi++) {
    const li = modules[mi].course_lessons.findIndex((l) => l.id === lessonId);
    if (li !== -1) return { moduleIndex: mi, lesson: modules[mi].course_lessons[li] };
  }
  return null;
}

export function LearningPlayerModal({
  open,
  onOpenChange,
  courseTitle,
  modules,
  activeLessonId,
  completedLessonIds,
  onComplete,
  onNavigate,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  courseTitle: string;
  modules: ModuleWithLessons[];
  activeLessonId: string;
  completedLessonIds: Set<string>;
  onComplete: (lessonId: string) => void;
  onNavigate: (lessonId: string) => void;
}) {
  const flat = modules.flatMap((m) => m.course_lessons);
  const total = flat.length;
  const activeIndex = flat.findIndex((l) => l.id === activeLessonId);
  const location = findLocation(modules, activeLessonId);

  useEffect(() => {}, [activeLessonId]);

  if (!location) return null;
  const { moduleIndex, lesson } = location;
  const module = modules[moduleIndex];
  const isDone = completedLessonIds.has(lesson.id);
  const Icon = TYPE_ICON[lesson.content_type];
  const hasPrev = activeIndex > 0;
  const hasNext = activeIndex < total - 1;

  const handleMarkComplete = () => {
    onComplete(lesson.id);
    if (hasNext) {
      onNavigate(flat[activeIndex + 1].id);
    } else {
      toast.success("Module complete", {
        description: "You've finished every lesson in this course.",
      });
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="left-0 top-0 h-screen w-screen max-w-none translate-x-0 translate-y-0 gap-0 rounded-none border-0 bg-background p-0 sm:rounded-none"
        onInteractOutside={(e) => e.preventDefault()}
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
            <button
              onClick={() => onOpenChange(false)}
              className="ml-4 grid size-9 shrink-0 place-items-center rounded-full transition hover:bg-white/10"
              aria-label="Exit focus mode"
            >
              <X className="size-5" />
            </button>
          </header>

          <div className="flex shrink-0 gap-1 overflow-x-auto border-b border-border bg-muted/30 px-4 py-2 sm:px-8">
            {flat.map((l) => (
              <button
                key={l.id}
                onClick={() => onNavigate(l.id)}
                aria-label={`Go to ${l.title}`}
                className={`h-1.5 flex-1 min-w-6 rounded-full transition ${
                  l.id === activeLessonId
                    ? "bg-gold"
                    : completedLessonIds.has(l.id)
                      ? "bg-navy/60"
                      : "bg-border"
                }`}
              />
            ))}
          </div>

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
                      allow="autoplay; fullscreen"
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
              Lesson {activeIndex + 1} of {total}
            </span>
            {isDone ? (
              <Button
                className="bg-navy text-navy-foreground hover:bg-navy/90"
                disabled={!hasNext}
                onClick={() => hasNext && onNavigate(flat[activeIndex + 1].id)}
              >
                Next <ChevronRight className="size-4" />
              </Button>
            ) : (
              <Button
                className="bg-navy text-navy-foreground hover:bg-navy/90"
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
