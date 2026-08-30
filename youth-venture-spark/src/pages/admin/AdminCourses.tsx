import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import { Pill, EmptyHint, ImageUploadField, DocumentUploadField } from "@/components/shared";
import { ContentTabList } from "@/components/shared/ContentTabList";
import { LivePreview } from "@/components/admin/LivePreview";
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
  useActiveCohorts,
  useCreateCohort,
  type CourseDetail,
} from "@/hooks/useCourses";
import type { CourseLesson } from "@/lib/rows";
import {
  COURSE_LEVELS,
  formatDuration,
  type CourseLevel,
  type CourseWithMeta,
  type QuizQuestionDraft,
} from "@/lib/types/learning";
import {
  Plus,
  Trash2,
  BarChart3,
  Layers,
  FileQuestion,
  Search,
  Check,
  X,
  Clock,
  GraduationCap,
  Award,
  BookOpen,
} from "lucide-react";
import { toast } from "sonner";

/** Mirrors ventures.stage so the Education Hub can match courses to a founder's stage. */
const COURSE_STAGE_OPTIONS: { value: string; label: string }[] = [
  { value: "idea", label: "Idea" },
  { value: "validation", label: "Validation" },
  { value: "mvp", label: "MVP" },
  { value: "early_growth", label: "Early growth" },
  { value: "scaling", label: "Scaling" },
];

const EDITOR_TABS = [
  { id: "details", label: "Details" },
  { id: "curriculum", label: "Curriculum" },
  { id: "assessment", label: "Assessment" },
  { id: "publish", label: "Publish" },
  { id: "cohorts", label: "Cohorts" },
];

export default function AdminCourses() {
  const { data: courses = [], isLoading } = useAdminCourses();
  const createCourse = useCreateCourse();
  const deleteCourse = useDeleteCourse();

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<CourseWithMeta | null>(null);
  const [search, setSearch] = useState("");

  // Land on the first course so the editor pane is never empty on arrival.
  useEffect(() => {
    if (!selectedId && courses.length > 0) setSelectedId(courses[0].id);
  }, [courses, selectedId]);

  const filtered = useMemo(
    () =>
      courses.filter((c) =>
        (c.title + " " + (c.category ?? "")).toLowerCase().includes(search.toLowerCase()),
      ),
    [courses, search],
  );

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
      setSelectedId(created.id);
    } catch (err) {
      toast.error("Couldn't create course", { description: (err as Error).message });
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteCourse.mutateAsync(deleteTarget.id);
      toast.success("Course removed", { description: deleteTarget.title });
      if (selectedId === deleteTarget.id) setSelectedId(null);
    } catch (err) {
      toast.error("Couldn't delete course", { description: (err as Error).message });
    }
    setDeleteTarget(null);
  };

  return (
    <AppShell
      title="Admin · Courses"
      subtitle="Author the catalogue: details, curriculum, assessment and publishing."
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
        <Skeleton className="h-96 rounded-xl" />
      ) : courses.length === 0 ? (
        <EmptyHint>
          <GraduationCap className="mx-auto mb-2 size-6 text-muted-foreground" />
          No courses yet — create the first one to start building the catalogue.
        </EmptyHint>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[280px_minmax(0,1fr)]">
          {/* Course list */}
          <aside className="card-soft flex max-h-[calc(100vh-12rem)] flex-col p-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search courses…"
                className="pl-9"
              />
            </div>
            <ul className="mt-3 flex-1 space-y-1 overflow-y-auto">
              {filtered.map((c) => {
                const active = c.id === selectedId;
                return (
                  <li key={c.id}>
                    <button
                      onClick={() => setSelectedId(c.id)}
                      aria-current={active}
                      className={`w-full rounded-md border px-3 py-2 text-left transition ${
                        active ? "border-gold bg-gold/10" : "border-transparent hover:bg-muted/50"
                      }`}
                    >
                      <div className="truncate text-sm font-medium text-navy">{c.title}</div>
                      <div className="mt-1 flex items-center gap-1.5 flex-wrap">
                        <Pill tone={c.is_published ? "gold" : undefined}>
                          {c.is_published ? "Published" : "Draft"}
                        </Pill>
                        {c.approval_status !== "approved" && (
                          <Pill tone={c.approval_status === "rejected" ? "red" : "warning"}>
                            {c.approval_status === "rejected" ? "Rejected" : "Proposed"}
                          </Pill>
                        )}
                        {c.category && (
                          <span className="truncate text-[11px] text-muted-foreground">
                            {c.category}
                          </span>
                        )}
                      </div>
                    </button>
                  </li>
                );
              })}
              {filtered.length === 0 && (
                <li className="px-3 py-6 text-center text-xs text-muted-foreground">
                  No courses match "{search}".
                </li>
              )}
            </ul>
          </aside>

          {/* Editor */}
          {selectedId ? (
            <CourseEditor
              key={selectedId}
              courseId={selectedId}
              onRequestDelete={setDeleteTarget}
            />
          ) : (
            <div className="card-soft grid place-items-center p-10 text-sm text-muted-foreground">
              Select a course to edit.
            </div>
          )}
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

/* ------------------------------------------------------------------------- */
/*  Editor                                                                    */
/* ------------------------------------------------------------------------- */

export function CourseEditor({
  courseId,
  onRequestDelete,
}: {
  courseId: string;
  onRequestDelete: (c: CourseDetail) => void;
}) {
  const { data: course, isLoading } = useCourse(courseId);
  const [tab, setTab] = useState("details");

  if (isLoading || !course) return <Skeleton className="h-96 rounded-xl" />;

  return (
    <div className="card-soft p-4 lg:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="truncate font-display text-lg font-semibold text-navy">{course.title}</h2>
          <p className="text-xs text-muted-foreground">
            {course.course_modules.length} modules ·{" "}
            {course.course_modules.reduce((n, m) => n + m.course_lessons.length, 0)} lessons
          </p>
        </div>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => onRequestDelete(course as unknown as CourseWithMeta)}
          className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
        >
          <Trash2 className="size-4" /> Delete course
        </Button>
      </div>

      <div className="mt-4">
        <ContentTabList tabs={EDITOR_TABS} activeTab={tab} onChange={setTab} />
      </div>

      <div className="mt-5">
        {tab === "details" && <DetailsTab course={course} />}
        {tab === "curriculum" && <CurriculumTab course={course} />}
        {tab === "assessment" && <AssessmentTab course={course} />}
        {tab === "publish" && <PublishTab course={course} />}
        {tab === "cohorts" && <CohortsTab course={course} />}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------------- */
/*  Details                                                                   */
/* ------------------------------------------------------------------------- */

function DetailsTab({ course }: { course: CourseDetail }) {
  const updateCourse = useUpdateCourse();

  const [title, setTitle] = useState(course.title);
  const [summary, setSummary] = useState(course.summary ?? "");
  const [description, setDescription] = useState(course.description ?? "");
  const [coverImageUrl, setCoverImageUrl] = useState<string | null>(course.cover_image_url ?? null);
  const [category, setCategory] = useState(course.category ?? "");
  const [level, setLevel] = useState<CourseLevel | "">(course.level ?? "");
  const [estimatedMinutes, setEstimatedMinutes] = useState(
    course.estimated_minutes ? String(course.estimated_minutes) : "",
  );
  const [instructorName, setInstructorName] = useState(course.instructor_name ?? "");
  const [instructorTitle, setInstructorTitle] = useState(course.instructor_title ?? "");
  const [outcomes, setOutcomes] = useState<string[]>(course.learning_outcomes ?? []);
  const [newOutcome, setNewOutcome] = useState("");
  const [prerequisites, setPrerequisites] = useState(course.prerequisites ?? "");
  const [cohortTag, setCohortTag] = useState(course.cohort_tag ?? "");

  const save = async () => {
    try {
      await updateCourse.mutateAsync({
        id: course.id,
        title,
        summary: summary || null,
        description,
        cover_image_url: coverImageUrl,
        category: category || null,
        level: level || null,
        estimated_minutes: estimatedMinutes ? Number(estimatedMinutes) : null,
        instructor_name: instructorName || null,
        instructor_title: instructorTitle || null,
        learning_outcomes: outcomes,
        prerequisites: prerequisites || null,
        cohort_tag: cohortTag || null,
      });
      toast.success("Course details saved");
    } catch (err) {
      toast.error("Couldn't save", { description: (err as Error).message });
    }
  };

  const addOutcome = () => {
    const value = newOutcome.trim();
    if (!value) return;
    setOutcomes((prev) => [...prev, value]);
    setNewOutcome("");
  };

  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <div className="space-y-4">
        <div>
          <Label>Title</Label>
          <Input value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>

        <div>
          <Label>Summary</Label>
          <Input
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="One line for the catalogue card"
          />
          <p className="mt-1 text-xs text-muted-foreground">
            Shown on the course card. The full description below appears on the course page.
          </p>
        </div>

        <div>
          <Label>Description</Label>
          <Textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4} />
        </div>

        <ImageUploadField
          label="Course cover image"
          scope="user"
          value={coverImageUrl}
          onChange={setCoverImageUrl}
          hint="Shown on the catalogue card, the course hero and the Education Hub."
        />

        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <Label>Category</Label>
            <Input
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="e.g. Finance"
            />
          </div>
          <div>
            <Label>Level</Label>
            <Select value={level} onValueChange={(v) => setLevel(v as CourseLevel)}>
              <SelectTrigger>
                <SelectValue placeholder="Select…" />
              </SelectTrigger>
              <SelectContent>
                {COURSE_LEVELS.map((l) => (
                  <SelectItem key={l.value} value={l.value}>
                    {l.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Duration (minutes)</Label>
            <Input
              type="number"
              min={1}
              value={estimatedMinutes}
              onChange={(e) => setEstimatedMinutes(e.target.value)}
              placeholder="240"
            />
            {formatDuration(Number(estimatedMinutes)) && (
              <p className="mt-1 text-xs text-muted-foreground">
                Shows as {formatDuration(Number(estimatedMinutes))}
              </p>
            )}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <Label>Instructor name</Label>
            <Input
              value={instructorName}
              onChange={(e) => setInstructorName(e.target.value)}
              placeholder="e.g. Aisha Mwangi"
            />
          </div>
          <div>
            <Label>Instructor title</Label>
            <Input
              value={instructorTitle}
              onChange={(e) => setInstructorTitle(e.target.value)}
              placeholder="e.g. Lecturer, KCA University"
            />
          </div>
        </div>

        <div>
          <Label>Learning outcomes</Label>
          <p className="mt-0.5 text-xs text-muted-foreground">
            What a learner can do after finishing. Shown as a checklist on the course page.
          </p>
          <ul className="mt-2 space-y-1.5">
            {outcomes.map((outcome, i) => (
              <li key={`${outcome}-${i}`} className="flex items-center gap-2">
                <Check className="size-3.5 shrink-0 text-gold" />
                <span className="flex-1 text-sm text-navy">{outcome}</span>
                <Button
                  size="sm"
                  variant="ghost"
                  aria-label={`Remove outcome: ${outcome}`}
                  onClick={() => setOutcomes((prev) => prev.filter((_, oi) => oi !== i))}
                >
                  <X className="size-3.5 text-muted-foreground" />
                </Button>
              </li>
            ))}
          </ul>
          <div className="mt-2 flex gap-2">
            <Input
              value={newOutcome}
              onChange={(e) => setNewOutcome(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addOutcome();
                }
              }}
              placeholder="Add an outcome and press Enter"
              className="h-8 text-sm"
            />
            <Button size="sm" variant="outline" onClick={addOutcome}>
              <Plus className="size-3.5" /> Add
            </Button>
          </div>
        </div>

        <div>
          <Label>Prerequisites</Label>
          <Textarea
            value={prerequisites}
            onChange={(e) => setPrerequisites(e.target.value)}
            rows={2}
            placeholder="Anything a learner should have done first. Leave blank if none."
          />
        </div>

        <div>
          <Label>Cohort tag</Label>
          <Input
            value={cohortTag}
            onChange={(e) => setCohortTag(e.target.value)}
            placeholder="e.g. 2026-intake-1"
          />
          <p className="mt-1 text-xs text-muted-foreground">
            Optional grouping label for reporting. Learner-facing cohort features are not built yet.
          </p>
        </div>

        <Button
          size="sm"
          onClick={save}
          disabled={updateCourse.isPending}
          className="bg-navy text-navy-foreground hover:bg-navy/90"
        >
          {updateCourse.isPending ? "Saving…" : "Save details"}
        </Button>
      </div>

      {/* Live preview — the real catalogue card markup, so it cannot drift. */}
      <div className="xl:sticky xl:top-4 xl:self-start">
        <LivePreview description="the course card learners see" contentHeight={360}>
          <div className="p-4">
            <div className="card-soft block overflow-hidden">
              <div className="relative aspect-[16/9] bg-gradient-to-br from-navy via-[#152244] to-[#1e3a5f]">
                {coverImageUrl && (
                  <>
                    <img
                      src={coverImageUrl}
                      alt=""
                      aria-hidden="true"
                      className="absolute inset-0 size-full object-cover opacity-70"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-navy/90 to-navy/20" />
                  </>
                )}
                <div className="absolute right-3 top-3">
                  <Pill tone="gold">Pass mark {course.pass_mark_percentage}%</Pill>
                </div>
                <div className="absolute bottom-3 left-3 flex items-center gap-2 text-xs text-navy-foreground/80">
                  <GraduationCap className="size-4" /> {course.course_modules.length} modules ·{" "}
                  {course.course_modules.reduce((n, m) => n + m.course_lessons.length, 0)} lessons
                </div>
              </div>
              <div className="p-5">
                {(category || level) && (
                  <div className="mb-2 flex flex-wrap items-center gap-1.5">
                    {category && <Pill tone="navy">{category}</Pill>}
                    {level && (
                      <Pill>{COURSE_LEVELS.find((l) => l.value === level)?.label ?? level}</Pill>
                    )}
                  </div>
                )}
                <h3 className="font-display text-lg font-semibold text-navy">
                  {title || "Untitled course"}
                </h3>
                <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                  {summary || description}
                </p>
                <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    {formatDuration(Number(estimatedMinutes)) ? (
                      <>
                        <Clock className="size-3.5" /> {formatDuration(Number(estimatedMinutes))}
                      </>
                    ) : (
                      <>
                        <BookOpen className="size-3.5" />{" "}
                        {course.course_modules.reduce((n, m) => n + m.course_lessons.length, 0)}{" "}
                        lessons
                      </>
                    )}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Award className="size-3.5" /> Certificate
                  </span>
                </div>
              </div>
            </div>
          </div>
        </LivePreview>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------------- */
/*  Curriculum                                                                */
/* ------------------------------------------------------------------------- */

function CurriculumTab({ course }: { course: CourseDetail }) {
  const createModule = useCreateModule();
  const deleteModule = useDeleteModule();
  const createLesson = useCreateLesson();
  const updateLesson = useUpdateLesson();
  const deleteLesson = useDeleteLesson();

  const [newModuleTitle, setNewModuleTitle] = useState("");
  const [moduleToDelete, setModuleToDelete] = useState<{ id: string; title: string } | null>(null);

  const addModule = async () => {
    if (!newModuleTitle.trim()) return;
    try {
      await createModule.mutateAsync({
        course_id: course.id,
        title: newModuleTitle,
        order_index: course.course_modules.length + 1,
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

  return (
    <div>
      <div className="flex items-center gap-2">
        <Layers className="size-4 text-gold" />
        <span className="text-xs font-semibold uppercase tracking-widest text-gold">
          Modules &amp; lessons
        </span>
      </div>

      <div className="mt-3 flex gap-2">
        <Input
          value={newModuleTitle}
          onChange={(e) => setNewModuleTitle(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addModule();
            }
          }}
          placeholder="New module title"
          className="h-9 max-w-sm text-sm"
        />
        <Button size="sm" variant="outline" onClick={addModule} disabled={createModule.isPending}>
          <Plus className="size-3.5" /> Add module
        </Button>
      </div>

      <div className="mt-4 space-y-4">
        {course.course_modules.map((m) => (
          <div key={m.id} className="rounded-md border border-border bg-muted/10 p-3">
            <div className="flex items-center justify-between">
              <div className="font-medium text-navy">{m.title}</div>
              <Button
                size="sm"
                variant="ghost"
                aria-label={`Delete module ${m.title}`}
                onClick={() => setModuleToDelete({ id: m.id, title: m.title })}
              >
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
          <p className="text-xs text-muted-foreground">No modules yet — add the first one above.</p>
        )}
      </div>

      {/* Module delete used to fire immediately with no confirmation, taking
          every lesson under it with no warning. */}
      <AlertDialog
        open={!!moduleToDelete}
        onOpenChange={(open) => !open && setModuleToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete module "{moduleToDelete?.title}"?</AlertDialogTitle>
            <AlertDialogDescription>
              Every lesson in this module is deleted with it, and any learner progress against those
              lessons goes too. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-rose-600 hover:bg-rose-700"
              onClick={() => {
                if (moduleToDelete) deleteModule.mutate(moduleToDelete.id);
                setModuleToDelete(null);
              }}
            >
              Delete module
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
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

  // Resync when the row changes underneath us (refetch after a sibling edit).
  // Previously this state was seeded once and silently went stale.
  useEffect(() => {
    setTitle(lesson.title);
    setContentType(lesson.content_type);
    setContentBody(lesson.content_body ?? "");
    setMediaUrl(lesson.media_url ?? "");
  }, [lesson.id, lesson.title, lesson.content_type, lesson.content_body, lesson.media_url]);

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
        <Button size="sm" variant="ghost" aria-label={`Delete lesson ${title}`} onClick={onDelete}>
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

/* ------------------------------------------------------------------------- */
/*  Assessment                                                                */
/* ------------------------------------------------------------------------- */

function AssessmentTab({ course }: { course: CourseDetail }) {
  const upsertQuiz = useUpsertQuiz();
  const updateCourse = useUpdateCourse();
  const existing = course.quizzes?.[0];

  const [quizTitle, setQuizTitle] = useState(existing?.title ?? "Final Quiz");
  const [quizPassMark, setQuizPassMark] = useState(existing?.pass_mark ?? 70);
  const [maxAttempts, setMaxAttempts] = useState(
    course.max_quiz_attempts ? String(course.max_quiz_attempts) : "",
  );
  const [questions, setQuestions] = useState<QuizQuestionDraft[]>(
    (existing?.questions_json as unknown as QuizQuestionDraft[] | undefined) ?? [],
  );

  const addQuestion = () =>
    setQuestions((q) => [...q, { question: "", options: ["", "", "", ""], answer: 0 }]);
  const removeQuestion = (i: number) => setQuestions((q) => q.filter((_, qi) => qi !== i));

  const save = async () => {
    if (questions.length === 0) {
      toast.error("Add at least one question before saving.");
      return;
    }
    if (questions.some((q) => !q.question.trim() || q.options.some((o) => !o.trim()))) {
      toast.error("Fill in every question and all four options before saving.");
      return;
    }
    try {
      await upsertQuiz.mutateAsync({
        id: existing?.id,
        course_id: course.id,
        title: quizTitle,
        pass_mark: quizPassMark,
        questions_json: questions,
      });
      await updateCourse.mutateAsync({
        id: course.id,
        max_quiz_attempts: maxAttempts ? Number(maxAttempts) : null,
      });
      toast.success("Quiz saved");
    } catch (err) {
      toast.error("Couldn't save quiz", { description: (err as Error).message });
    }
  };

  return (
    <div className="max-w-3xl">
      <div className="flex items-center gap-2">
        <FileQuestion className="size-4 text-gold" />
        <span className="text-xs font-semibold uppercase tracking-widest text-gold">
          Final quiz
        </span>
      </div>

      <p className="mt-2 rounded-md border border-border bg-muted/30 p-3 text-xs text-muted-foreground">
        Correct answers never leave the database. Learners are served the questions with the answer
        key stripped, and every attempt is scored server-side and recorded — so a pass here is the
        real basis for the certificate.
      </p>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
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
        <div>
          <Label>Max attempts</Label>
          <Input
            type="number"
            min={1}
            value={maxAttempts}
            onChange={(e) => setMaxAttempts(e.target.value)}
            placeholder="Unlimited"
          />
        </div>
      </div>

      <div className="mt-4 space-y-3">
        {questions.map((q, qi) => (
          <div key={qi} className="rounded-md border border-border p-3">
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
              <Button
                size="sm"
                variant="ghost"
                aria-label={`Remove question ${qi + 1}`}
                onClick={() => removeQuestion(qi)}
              >
                <Trash2 className="size-3.5 text-rose-500" />
              </Button>
            </div>
            <p className="mt-2 text-[11px] text-muted-foreground">
              Select the radio button beside the correct option.
            </p>
            <div className="mt-1.5 grid gap-2 sm:grid-cols-2">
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
                    aria-label={`Mark option ${oi + 1} correct for question ${qi + 1}`}
                  />
                  <Input
                    value={opt}
                    onChange={(e) =>
                      setQuestions((prev) =>
                        prev.map((p, i) =>
                          i === qi
                            ? {
                                ...p,
                                options: p.options.map((o, oo) => (oo === oi ? e.target.value : o)),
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
        onClick={save}
        disabled={upsertQuiz.isPending || updateCourse.isPending}
      >
        {upsertQuiz.isPending || updateCourse.isPending ? "Saving…" : "Save quiz"}
      </Button>
    </div>
  );
}

/* ------------------------------------------------------------------------- */
/*  Publish                                                                   */
/* ------------------------------------------------------------------------- */

function PublishTab({ course }: { course: CourseDetail }) {
  const updateCourse = useUpdateCourse();
  const [isPublished, setIsPublished] = useState(course.is_published);
  const [approvalStatus, setApprovalStatus] = useState(course.approval_status ?? "proposed");
  const [passMark, setPassMark] = useState(course.pass_mark_percentage);
  const [recommendedStage, setRecommendedStage] = useState<string[]>(
    course.recommended_stage ?? [],
  );

  const lessonCount = course.course_modules.reduce((n, m) => n + m.course_lessons.length, 0);
  const questionCount =
    (course.quizzes?.[0]?.questions_json as unknown as unknown[] | undefined)?.length ?? 0;

  const checklist = [
    { label: "At least one module", ok: course.course_modules.length > 0 },
    { label: "At least one lesson", ok: lessonCount > 0 },
    { label: "Quiz with at least one question", ok: questionCount > 0 },
    { label: "Tagged with a business stage", ok: recommendedStage.length > 0 },
    { label: "Cover image set", ok: !!course.cover_image_url },
  ];
  const blockers = checklist.filter((c) => !c.ok);

  const save = async () => {
    if (isPublished && recommendedStage.length === 0) {
      toast.error("Pick at least one business stage", {
        description:
          "Founders filter the Education Hub by stage. Without one, this course only appears under 'All stages'.",
      });
      return;
    }
    try {
      await updateCourse.mutateAsync({
        id: course.id,
        is_published: isPublished,
        pass_mark_percentage: passMark,
        recommended_stage: recommendedStage,
        approval_status: approvalStatus,
      } as any);
      toast.success(isPublished ? "Course published" : "Course saved as draft");
    } catch (err) {
      toast.error("Couldn't save", { description: (err as Error).message });
    }
  };

  return (
    <div className="max-w-2xl space-y-5">

      <div className="rounded-md border border-border p-4 bg-muted/30">
        <div className="text-xs font-semibold uppercase tracking-widest text-gold mb-3">Admin Approval</div>
        <p className="text-xs text-muted-foreground mb-3">
          For courses proposed by mentors, you must approve them before the mentor can build out the content.
        </p>
        <Select value={approvalStatus} onValueChange={setApprovalStatus}>
          <SelectTrigger className="w-full sm:w-64">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="proposed">Proposed (Pending)</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="rounded-md border border-border p-4">
        <div className="text-xs font-semibold uppercase tracking-widest text-gold">Readiness</div>
        <ul className="mt-3 space-y-1.5">
          {checklist.map((item) => (
            <li key={item.label} className="flex items-center gap-2 text-sm">
              {item.ok ? (
                <Check className="size-4 shrink-0 text-emerald-600" />
              ) : (
                <X className="size-4 shrink-0 text-amber-500" />
              )}
              <span className={item.ok ? "text-navy" : "text-muted-foreground"}>{item.label}</span>
            </li>
          ))}
        </ul>
        {blockers.length > 0 && (
          <p className="mt-3 text-xs text-muted-foreground">
            You can still publish with items outstanding — the checklist is guidance, except the
            business stage, which is required.
          </p>
        )}
      </div>

      <div>
        <Label>
          Business stage <span className="text-rose-500">*</span>
        </Label>
        <p className="mt-0.5 text-xs text-muted-foreground">
          Which stage is this course for? Founders filter the Education Hub by these, so a published
          course needs at least one. Pick as many as apply.
        </p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {COURSE_STAGE_OPTIONS.map((stage) => {
            const active = recommendedStage.includes(stage.value);
            return (
              <button
                key={stage.value}
                type="button"
                aria-pressed={active}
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

      <div className="w-40">
        <Label>Course pass mark %</Label>
        <Input
          type="number"
          min={1}
          max={100}
          value={passMark}
          onChange={(e) => setPassMark(Number(e.target.value))}
        />
      </div>

      <div className="flex items-center gap-2">
        <Switch checked={isPublished} onCheckedChange={setIsPublished} id="published" />
        <Label htmlFor="published">Published (visible in the catalogue)</Label>
      </div>

      <Button
        size="sm"
        onClick={save}
        disabled={updateCourse.isPending}
        className="bg-navy text-navy-foreground hover:bg-navy/90"
      >
        {updateCourse.isPending ? "Saving…" : "Save"}
      </Button>
    </div>
  );
}


function CohortsTab({ course }: { course: CourseDetail }) {
  const { data: activeCohorts = [] } = useActiveCohorts();
  const createCohort = useCreateCohort();
  const [name, setName] = useState("");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");

  const courseCohorts = activeCohorts.filter((c: any) => c.course_id === course.id);

  const handleCreate = async () => {
    if (!name || !start || !end) return;
    try {
      await createCohort.mutateAsync({
        name,
        course_id: course.id,
        start_date: new Date(start).toISOString(),
        end_date: new Date(end).toISOString()
      });
      toast.success("Cohort activated");
      setName("");
      setStart("");
      setEnd("");
    } catch (err: any) {
      toast.error("Failed to create cohort", { description: err.message });
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div className="rounded-md border border-border p-4 bg-muted/30">
        <div className="text-xs font-semibold uppercase tracking-widest text-gold mb-3">Activate Free Cohort</div>
        <p className="text-sm text-muted-foreground mb-4">
          Every 3 months you can activate a free introductory course. Once activated, founders will see a banner to join it on their dashboard.
        </p>
        <div className="space-y-3">
          <div>
            <Label htmlFor="c-name">Cohort Name</Label>
            <Input id="c-name" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Q4 2026 Free Intake" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="c-start">Start Date</Label>
              <Input id="c-start" type="date" value={start} onChange={e => setStart(e.target.value)} />
            </div>
            <div>
              <Label htmlFor="c-end">End Date</Label>
              <Input id="c-end" type="date" value={end} onChange={e => setEnd(e.target.value)} />
            </div>
          </div>
          <Button onClick={handleCreate} disabled={createCohort.isPending || !name || !start || !end} className="bg-navy text-navy-foreground mt-2">
            Activate Cohort
          </Button>
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="font-semibold text-navy">Active Cohorts for this Course</h3>
        {courseCohorts.length === 0 ? (
          <EmptyHint>No active cohorts.</EmptyHint>
        ) : (
          courseCohorts.map((c: any) => (
            <div key={c.id} className="card-soft p-3 flex justify-between items-center">
              <div>
                <div className="font-semibold">{c.name}</div>
                <div className="text-xs text-muted-foreground">
                  {new Date(c.start_date).toLocaleDateString()} - {new Date(c.end_date).toLocaleDateString()}
                </div>
              </div>
              <Pill tone="success">Active</Pill>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
