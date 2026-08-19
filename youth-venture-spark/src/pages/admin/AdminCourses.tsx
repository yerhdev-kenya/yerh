import { useState } from "react";
import { Link } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import { Pill, ImageUploadField, DocumentUploadField } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  useAdminCourses,
  useCreateCourse,
  useUpdateCourse,
  useDeleteCourse,
  useCourse,
  useCreateModule,
  useDeleteModule,
  useCreateLesson,
  useUpdateLesson,
  useDeleteLesson,
  useUpsertQuiz,
} from "@/hooks/useCourses";
import type { Course, CourseLesson } from "@/lib/rows";
import { Plus, Pencil, Trash2, BarChart3, Layers, FileQuestion } from "lucide-react";
import { toast } from "sonner";

/** Mirrors ventures.stage so the Education Hub can match courses to a founder's stage. */
const COURSE_STAGE_OPTIONS: { value: string; label: string }[] = [
  { value: "idea", label: "Idea" },
  { value: "validation", label: "Validation" },
  { value: "mvp", label: "MVP" },
  { value: "early_growth", label: "Early growth" },
  { value: "scaling", label: "Scaling" },
];

interface QuizQuestionDraft {
  question: string;
  options: string[];
  answer: number;
}

export default function AdminCourses() {
  const { data: courses = [], isLoading } = useAdminCourses();
  const createCourse = useCreateCourse();
  const updateCourse = useUpdateCourse();
  const deleteCourse = useDeleteCourse();

  const [dialogCourseId, setDialogCourseId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<Course | null>(null);

  const handleCreate = async () => {
    if (!newTitle.trim()) {
      toast.error("Course title is required.");
      return;
    }
    try {
      const created = await createCourse.mutateAsync({
        title: newTitle,
        description: newDescription,
        pass_mark_percentage: 70,
      });
      toast.success("Course created", {
        description: "Add modules, lessons and a quiz before publishing.",
      });
      setCreateOpen(false);
      setNewTitle("");
      setNewDescription("");
      setDialogCourseId(created.id);
    } catch (err) {
      toast.error("Couldn't create course", { description: (err as Error).message });
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteCourse.mutateAsync(deleteTarget.id);
      toast.success("Course removed", { description: deleteTarget.title });
    } catch (err) {
      toast.error("Couldn't delete course", { description: (err as Error).message });
    }
    setDeleteTarget(null);
  };

  return (
    <AppShell
      title="Admin · Courses"
      subtitle="Create courses, build the curriculum and manage the final quiz."
      actions={
        <div className="flex gap-2">
          <Link to="/admin/reports">
            <Button size="sm" variant="outline">
              <BarChart3 className="size-4" /> Reports
            </Button>
          </Link>
          <Button
            size="sm"
            className="bg-navy text-navy-foreground hover:bg-navy/90"
            onClick={() => setCreateOpen(true)}
          >
            <Plus className="size-4" /> New course
          </Button>
        </div>
      }
    >
      {isLoading ? (
        <Skeleton className="h-64 rounded-xl" />
      ) : (
        <div className="card-soft overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-4 py-3 text-left">Course</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-left">Pass mark</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {courses.map((c) => (
                <tr key={c.id} className="hover:bg-muted/30">
                  <td className="px-4 py-3">
                    <div className="font-medium text-navy">{c.title}</div>
                    <div className="line-clamp-1 text-xs text-muted-foreground">
                      {c.description}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <Pill tone={c.is_published ? "gold" : undefined}>
                      {c.is_published ? "Published" : "Draft"}
                    </Pill>
                  </td>
                  <td className="px-4 py-3 text-navy">{c.pass_mark_percentage}%</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setDialogCourseId(c.id)}
                        aria-label={`Edit ${c.title}`}
                      >
                        <Pencil className="size-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setDeleteTarget(c)}
                        aria-label={`Delete ${c.title}`}
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
              {courses.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-10 text-center text-sm text-muted-foreground">
                    No courses yet — create the first one.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Create dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>New course</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div>
              <Label htmlFor="new-title">Course title</Label>
              <Input
                id="new-title"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. Pricing for Profit"
              />
            </div>
            <div>
              <Label htmlFor="new-desc">Description</Label>
              <Textarea
                id="new-desc"
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button
              className="bg-navy text-navy-foreground hover:bg-navy/90"
              onClick={handleCreate}
              disabled={createCourse.isPending}
            >
              {createCourse.isPending ? "Creating…" : "Create course"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {dialogCourseId && (
        <CourseEditor
          courseId={dialogCourseId}
          onClose={() => setDialogCourseId(null)}
          onSaveDetails={updateCourse}
        />
      )}

      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete "{deleteTarget?.title}"?</AlertDialogTitle>
            <AlertDialogDescription>
              This permanently removes the course, its modules, lessons and quiz. Learners already
              enrolled will lose access.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-rose-600 hover:bg-rose-700">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppShell>
  );
}

function CourseEditor({
  courseId,
  onClose,
  onSaveDetails,
}: {
  courseId: string;
  onClose: () => void;
  onSaveDetails: ReturnType<typeof useUpdateCourse>;
}) {
  const { data: course, isLoading } = useCourse(courseId);
  const createModule = useCreateModule();
  const deleteModule = useDeleteModule();
  const createLesson = useCreateLesson();
  const updateLesson = useUpdateLesson();
  const deleteLesson = useDeleteLesson();
  const upsertQuiz = useUpsertQuiz();

  const [title, setTitle] = useState(course?.title ?? "");
  const [description, setDescription] = useState(course?.description ?? "");
  const [passMark, setPassMark] = useState(course?.pass_mark_percentage ?? 70);
  const [isPublished, setIsPublished] = useState(course?.is_published ?? false);
  const [coverImageUrl, setCoverImageUrl] = useState<string | null>(
    course?.cover_image_url ?? null,
  );
  const [recommendedStage, setRecommendedStage] = useState<string[]>(
    course?.recommended_stage ?? [],
  );
  const [newModuleTitle, setNewModuleTitle] = useState("");

  const [quizTitle, setQuizTitle] = useState(course?.quizzes?.[0]?.title ?? "Final Quiz");
  const [quizPassMark, setQuizPassMark] = useState(course?.quizzes?.[0]?.pass_mark ?? 70);
  const [questions, setQuestions] = useState<QuizQuestionDraft[]>(
    (course?.quizzes?.[0]?.questions_json as unknown as QuizQuestionDraft[] | undefined) ?? [],
  );
  const [hydrated, setHydrated] = useState(false);

  if (course && !hydrated) {
    setTitle(course.title);
    setDescription(course.description ?? "");
    setPassMark(course.pass_mark_percentage);
    setIsPublished(course.is_published);
    setCoverImageUrl(course.cover_image_url ?? null);
    setRecommendedStage(course.recommended_stage ?? []);
    setQuizTitle(course.quizzes?.[0]?.title ?? "Final Quiz");
    setQuizPassMark(course.quizzes?.[0]?.pass_mark ?? 70);
    setQuestions(
      (course.quizzes?.[0]?.questions_json as unknown as QuizQuestionDraft[] | undefined) ?? [],
    );
    setHydrated(true);
  }

  const saveDetails = async () => {
    if (isPublished && recommendedStage.length === 0) {
      toast.error("Pick at least one business stage", {
        description:
          "Published courses are listed by stage on the Education Hub. Without one, this course only appears under 'All stages'.",
      });
      return;
    }
    try {
      await onSaveDetails.mutateAsync({
        id: courseId,
        title,
        description,
        pass_mark_percentage: passMark,
        is_published: isPublished,
        cover_image_url: coverImageUrl,
        recommended_stage: recommendedStage,
      });
      toast.success("Course details saved");
    } catch (err) {
      toast.error("Couldn't save", { description: (err as Error).message });
    }
  };

  const addModule = async () => {
    if (!newModuleTitle.trim()) return;
    try {
      await createModule.mutateAsync({
        course_id: courseId,
        title: newModuleTitle,
        order_index: (course?.course_modules.length ?? 0) + 1,
      });
      setNewModuleTitle("");
    } catch (err) {
      toast.error("Couldn't add module", { description: (err as Error).message });
    }
  };

  const addLesson = async (moduleId: string, lessonCount: number) => {
    try {
      await createLesson.mutateAsync({
        module_id: moduleId,
        title: "New lesson",
        content_type: "reading",
        content_body: "",
        order_index: lessonCount + 1,
      });
    } catch (err) {
      toast.error("Couldn't add lesson", { description: (err as Error).message });
    }
  };

  const addQuestion = () =>
    setQuestions((q) => [...q, { question: "", options: ["", "", "", ""], answer: 0 }]);
  const removeQuestion = (i: number) => setQuestions((q) => q.filter((_, qi) => qi !== i));

  const saveQuiz = async () => {
    if (questions.some((q) => !q.question.trim() || q.options.some((o) => !o.trim()))) {
      toast.error("Fill in every question and all four options before saving.");
      return;
    }
    try {
      await upsertQuiz.mutateAsync({
        id: course?.quizzes?.[0]?.id,
        course_id: courseId,
        title: quizTitle,
        pass_mark: quizPassMark,
        questions_json: questions,
      });
      toast.success("Quiz saved");
    } catch (err) {
      toast.error("Couldn't save quiz", { description: (err as Error).message });
    }
  };

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{course?.title ?? "Loading…"}</DialogTitle>
        </DialogHeader>

        {isLoading || !course ? (
          <Skeleton className="h-64 rounded-lg" />
        ) : (
          <div className="space-y-6 py-2">
            {/* Details */}
            <div className="space-y-3 rounded-md border border-border p-4">
              <div className="text-xs font-semibold uppercase tracking-widest text-gold">
                Details
              </div>
              <div>
                <Label>Title</Label>
                <Input value={title} onChange={(e) => setTitle(e.target.value)} />
              </div>
              <div>
                <Label>Description</Label>
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                />
              </div>
              <div className="flex items-center gap-6">
                <div className="w-32">
                  <Label>Pass mark %</Label>
                  <Input
                    type="number"
                    min={1}
                    max={100}
                    value={passMark}
                    onChange={(e) => setPassMark(Number(e.target.value))}
                  />
                </div>
                <div className="flex items-center gap-2 pt-5">
                  <Switch checked={isPublished} onCheckedChange={setIsPublished} id="published" />
                  <Label htmlFor="published">Published (visible in the catalog)</Label>
                </div>
              </div>

              <ImageUploadField
                label="Course cover image"
                scope="cms"
                value={coverImageUrl}
                onChange={setCoverImageUrl}
                hint="Shown on the catalog and Education Hub. Without one, the YERH logo is used."
              />

              <div>
                <Label>
                  Business stage <span className="text-rose-500">*</span>
                </Label>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Which stage is this course for? Founders filter the Education Hub by these, so a
                  published course needs at least one — otherwise it only ever shows under "All
                  stages". Pick as many as apply.
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {COURSE_STAGE_OPTIONS.map((stage) => {
                    const active = recommendedStage.includes(stage.value);
                    return (
                      <button
                        key={stage.value}
                        type="button"
                        onClick={() =>
                          setRecommendedStage((prev) =>
                            active ? prev.filter((s) => s !== stage.value) : [...prev, stage.value],
                          )
                        }
                        className={`rounded-full border px-3 py-1 text-xs transition ${
                          active
                            ? "border-gold bg-gold/15 text-navy"
                            : "border-border text-muted-foreground hover:border-navy/30"
                        }`}
                      >
                        {stage.label}
                      </button>
                    );
                  })}
                </div>
                {isPublished && recommendedStage.length === 0 && (
                  <p className="mt-2 text-xs font-medium text-rose-600">
                    Required before this course can be published.
                  </p>
                )}
              </div>

              <Button
                size="sm"
                onClick={saveDetails}
                disabled={onSaveDetails.isPending}
                className="bg-navy text-navy-foreground hover:bg-navy/90"
              >
                {onSaveDetails.isPending ? "Saving…" : "Save details"}
              </Button>
            </div>

            {/* Modules & lessons */}
            <div className="rounded-md border border-border p-4">
              <div className="flex items-center justify-between">
                <div className="text-xs font-semibold uppercase tracking-widest text-gold">
                  <Layers className="mr-1 inline size-3.5" /> Modules &amp; lessons
                </div>
              </div>
              <div className="mt-3 flex gap-2">
                <Input
                  value={newModuleTitle}
                  onChange={(e) => setNewModuleTitle(e.target.value)}
                  placeholder="New module title"
                  className="h-8 text-sm"
                />
                <Button
                  size="sm"
                  variant="outline"
                  onClick={addModule}
                  disabled={createModule.isPending}
                >
                  <Plus className="size-3.5" /> Add module
                </Button>
              </div>

              <div className="mt-4 space-y-4">
                {course.course_modules.map((m) => (
                  <div key={m.id} className="rounded-md border border-border/60 bg-muted/10 p-3">
                    <div className="flex items-center justify-between">
                      <div className="font-medium text-navy">{m.title}</div>
                      <Button size="sm" variant="ghost" onClick={() => deleteModule.mutate(m.id)}>
                        <Trash2 className="size-3.5 text-rose-500" />
                      </Button>
                    </div>
                    <ul className="mt-2 space-y-2">
                      {m.course_lessons.map((l) => (
                        <LessonRow
                          key={l.id}
                          lesson={l}
                          onUpdate={updateLesson}
                          onDelete={() => deleteLesson.mutate(l.id)}
                        />
                      ))}
                    </ul>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="mt-2"
                      onClick={() => addLesson(m.id, m.course_lessons.length)}
                    >
                      <Plus className="size-3.5" /> Add lesson
                    </Button>
                  </div>
                ))}
                {course.course_modules.length === 0 && (
                  <p className="text-xs text-muted-foreground">No modules yet.</p>
                )}
              </div>
            </div>

            {/* Quiz */}
            <div className="rounded-md border border-border p-4">
              <div className="text-xs font-semibold uppercase tracking-widest text-gold">
                <FileQuestion className="mr-1 inline size-3.5" /> Final quiz
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div>
                  <Label>Quiz title</Label>
                  <Input value={quizTitle} onChange={(e) => setQuizTitle(e.target.value)} />
                </div>
                <div>
                  <Label>Pass mark %</Label>
                  <Input
                    type="number"
                    min={1}
                    max={100}
                    value={quizPassMark}
                    onChange={(e) => setQuizPassMark(Number(e.target.value))}
                  />
                </div>
              </div>

              <div className="mt-3 space-y-3">
                {questions.map((q, qi) => (
                  <div key={qi} className="rounded-md border border-border/60 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <Input
                        value={q.question}
                        onChange={(e) =>
                          setQuestions((prev) =>
                            prev.map((p, i) => (i === qi ? { ...p, question: e.target.value } : p)),
                          )
                        }
                        placeholder={`Question ${qi + 1}`}
                        className="flex-1"
                      />
                      <Button size="sm" variant="ghost" onClick={() => removeQuestion(qi)}>
                        <Trash2 className="size-3.5 text-rose-500" />
                      </Button>
                    </div>
                    <div className="mt-2 grid grid-cols-2 gap-2">
                      {q.options.map((opt, oi) => (
                        <div key={oi} className="flex items-center gap-2">
                          <input
                            type="radio"
                            name={`correct-${qi}`}
                            checked={q.answer === oi}
                            onChange={() =>
                              setQuestions((prev) =>
                                prev.map((p, i) => (i === qi ? { ...p, answer: oi } : p)),
                              )
                            }
                            title="Mark as correct answer"
                          />
                          <Input
                            value={opt}
                            onChange={(e) =>
                              setQuestions((prev) =>
                                prev.map((p, i) =>
                                  i === qi
                                    ? {
                                        ...p,
                                        options: p.options.map((o, oo) =>
                                          oo === oi ? e.target.value : o,
                                        ),
                                      }
                                    : p,
                                ),
                              )
                            }
                            placeholder={`Option ${oi + 1}`}
                            className="h-8 text-sm"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
                <Button size="sm" variant="outline" onClick={addQuestion}>
                  <Plus className="size-3.5" /> Add question
                </Button>
              </div>

              <Button
                size="sm"
                className="mt-4 bg-navy text-navy-foreground hover:bg-navy/90"
                onClick={saveQuiz}
                disabled={upsertQuiz.isPending}
              >
                {upsertQuiz.isPending ? "Saving…" : "Save quiz"}
              </Button>
            </div>
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function LessonRow({
  lesson,
  onUpdate,
  onDelete,
}: {
  lesson: CourseLesson;
  onUpdate: ReturnType<typeof useUpdateLesson>;
  onDelete: () => void;
}) {
  const [title, setTitle] = useState(lesson.title);
  const [contentType, setContentType] = useState<CourseLesson["content_type"]>(lesson.content_type);
  const [contentBody, setContentBody] = useState(lesson.content_body ?? "");
  const [mediaUrl, setMediaUrl] = useState(lesson.media_url ?? "");

  const save = () => {
    onUpdate.mutate(
      {
        id: lesson.id,
        title,
        content_type: contentType,
        content_body: contentBody,
        media_url: mediaUrl,
      },
      { onSuccess: () => toast.success("Lesson saved") },
    );
  };

  return (
    <li className="rounded-md border border-border bg-background p-2.5">
      <div className="flex items-center gap-2">
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="h-8 flex-1 text-sm"
        />
        <Select
          value={contentType}
          onValueChange={(v) => setContentType(v as CourseLesson["content_type"])}
        >
          <SelectTrigger className="h-8 w-32 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="reading">Reading</SelectItem>
            <SelectItem value="video">Video</SelectItem>
            <SelectItem value="file">File</SelectItem>
          </SelectContent>
        </Select>
        <Button size="sm" variant="ghost" onClick={onDelete}>
          <Trash2 className="size-3.5 text-rose-500" />
        </Button>
      </div>
      <Textarea
        value={contentBody}
        onChange={(e) => setContentBody(e.target.value)}
        placeholder="Lesson content / notes"
        rows={2}
        className="mt-2 text-sm"
      />
      {contentType === "file" ? (
        <DocumentUploadField
          label=""
          className="mt-2"
          scope="cms"
          value={mediaUrl && !/^https?:\/\//i.test(mediaUrl) ? mediaUrl : null}
          onChange={(path) => setMediaUrl(path ?? "")}
          hint="Upload the lesson file, or paste a link below."
        />
      ) : null}

      <div className="mt-2 flex items-center gap-2">
        <Input
          value={/^https?:\/\//i.test(mediaUrl) || contentType !== "file" ? mediaUrl : ""}
          onChange={(e) => setMediaUrl(e.target.value)}
          placeholder={
            contentType === "reading"
              ? "Optional link"
              : contentType === "video"
                ? "Video URL (YouTube, Vimeo, Drive…)"
                : "…or paste a file link"
          }
          className="h-8 flex-1 text-sm"
        />
        <Button size="sm" variant="outline" onClick={save} disabled={onUpdate.isPending}>
          Save
        </Button>
      </div>
    </li>
  );
}
