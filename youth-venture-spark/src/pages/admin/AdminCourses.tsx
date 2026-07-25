import { useState } from "react";
import { Link } from "react-router-dom";
import { format } from "date-fns";
import { AppShell } from "@/components/yerh/AppShell";
import { Pill } from "@/components/yerh/ui-bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { SurveyBuilder } from "@/components/yerh/SurveyBuilder";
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
  COURSES as INITIAL_COURSES,
  COURSE_CATEGORIES,
  MENTORS,
  DEFAULT_PRE_SURVEY,
  DEFAULT_POST_SURVEY,
  buildModulesFromTitles,
  type Course,
  type LessonResource,
  type SurveyQuestion,
} from "@/app/mock-data";
import {
  Plus,
  Pencil,
  Trash2,
  BarChart3,
  CalendarIcon,
  Upload,
  Link2,
  Layers,
  GripVertical,
} from "lucide-react";
import { toast } from "sonner";

type CourseFormState = Omit<Course, "id" | "enrolled" | "progress" | "courseModules"> & {
  id?: string;
  moduleTitles: { title: string; summary: string }[];
};

const emptyForm: CourseFormState = {
  title: "",
  category: COURSE_CATEGORIES[0],
  description: "",
  modules: 4,
  lessons: 16,
  duration: "4 weeks",
  level: "Beginner",
  instructor: "",
  facilitatorId: undefined,
  meetingLink: "",
  startDate: undefined,
  endDate: undefined,
  resources: [],
  preSurvey: DEFAULT_PRE_SURVEY.map((q) => ({ ...q })),
  postSurvey: DEFAULT_POST_SURVEY.map((q) => ({ ...q })),
  moduleTitles: [
    { title: "Getting Started", summary: "Foundational concepts for this course." },
    { title: "Core Skills", summary: "The main body of practical lessons." },
  ],
};

const RESOURCE_TYPES: LessonResource["type"][] = [
  "PDF",
  "Slides",
  "Spreadsheet",
  "Video",
  "Template",
  "Link",
];

function toForm(course: Course): CourseFormState {
  return {
    ...course,
    preSurvey: (course.preSurvey ?? DEFAULT_PRE_SURVEY).map((q) => ({ ...q })),
    postSurvey: (course.postSurvey ?? DEFAULT_POST_SURVEY).map((q) => ({ ...q })),
    moduleTitles: course.courseModules?.map((m) => ({ title: m.title, summary: m.summary })) ?? [],
  };
}

function fromForm(form: CourseFormState, id: string, enrolled: number, progress?: number): Course {
  const { moduleTitles, ...rest } = form;
  const base: Course = { ...rest, id, enrolled, progress };
  return { ...base, courseModules: buildModulesFromTitles(base, moduleTitles) };
}

export default function AdminCourses() {
  const [courses, setCourses] = useState<Course[]>(INITIAL_COURSES);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState<CourseFormState>(emptyForm);
  const [deleteTarget, setDeleteTarget] = useState<Course | null>(null);

  const isEditing = !!form.id;

  const openCreate = () => {
    setForm(emptyForm);
    setDialogOpen(true);
  };

  const openEdit = (course: Course) => {
    setForm(toForm(course));
    setDialogOpen(true);
  };

  const addResource = () =>
    setForm((f) => ({ ...f, resources: [...(f.resources ?? []), { name: "", type: "PDF" }] }));
  const addLinkResource = () =>
    setForm((f) => ({
      ...f,
      resources: [...(f.resources ?? []), { name: "", type: "Link", url: "" }],
    }));
  const updateResource = (i: number, patch: Partial<LessonResource>) =>
    setForm((f) => ({
      ...f,
      resources: (f.resources ?? []).map((r, ri) => (ri === i ? { ...r, ...patch } : r)),
    }));
  const removeResource = (i: number) =>
    setForm((f) => ({ ...f, resources: (f.resources ?? []).filter((_, ri) => ri !== i) }));

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    const newResources: LessonResource[] = files.map((file) => {
      const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
      const type: LessonResource["type"] =
        ext === "xlsx" || ext === "csv"
          ? "Spreadsheet"
          : ext === "pptx"
            ? "Slides"
            : ext === "mp4"
              ? "Video"
              : "PDF";
      return { name: file.name, type, url: URL.createObjectURL(file) };
    });
    setForm((f) => ({ ...f, resources: [...(f.resources ?? []), ...newResources] }));
    toast.success(`${files.length} file(s) added`, {
      description: "Available for download this session.",
    });
    e.target.value = "";
  };

  const addModule = () =>
    setForm((f) => ({
      ...f,
      moduleTitles: [
        ...f.moduleTitles,
        { title: `Module ${f.moduleTitles.length + 1}`, summary: "" },
      ],
    }));
  const updateModule = (i: number, patch: Partial<{ title: string; summary: string }>) =>
    setForm((f) => ({
      ...f,
      moduleTitles: f.moduleTitles.map((m, mi) => (mi === i ? { ...m, ...patch } : m)),
    }));
  const removeModule = (i: number) =>
    setForm((f) => ({ ...f, moduleTitles: f.moduleTitles.filter((_, mi) => mi !== i) }));
  const moveModule = (i: number, dir: -1 | 1) =>
    setForm((f) => {
      const j = i + dir;
      if (j < 0 || j >= f.moduleTitles.length) return f;
      const next = [...f.moduleTitles];
      [next[i], next[j]] = [next[j], next[i]];
      return { ...f, moduleTitles: next };
    });

  const handleSave = () => {
    if (!form.title.trim()) {
      toast.error("Course title is required.");
      return;
    }
    if (isEditing) {
      const existing = courses.find((c) => c.id === form.id)!;
      const updated = fromForm(form, existing.id, existing.enrolled, existing.progress);
      setCourses((cs) => cs.map((c) => (c.id === form.id ? updated : c)));
      toast.success("Course updated", { description: form.title });
    } else {
      const newCourse = fromForm(form, `c${Date.now()}`, 0);
      setCourses((cs) => [newCourse, ...cs]);
      toast.success("Course created", { description: "It's now visible in the catalog." });
    }
    setDialogOpen(false);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    setCourses((cs) => cs.filter((c) => c.id !== deleteTarget.id));
    toast.success("Course removed", { description: deleteTarget.title });
    setDeleteTarget(null);
  };

  return (
    <AppShell
      title="Admin · Courses"
      subtitle="Create, edit and track enrollments. Admins and mentors can both manage content here."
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
            onClick={openCreate}
          >
            <Plus className="size-4" /> New course
          </Button>
        </div>
      }
    >
      <div className="card-soft overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-4 py-3 text-left">Course</th>
              <th className="px-4 py-3 text-left">Facilitator</th>
              <th className="px-4 py-3 text-left">Level</th>
              <th className="px-4 py-3 text-left">Modules</th>
              <th className="px-4 py-3 text-left">Enrolled</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {courses.map((c) => {
              const mentor = MENTORS.find((m) => m.id === c.facilitatorId);
              return (
                <tr key={c.id} className="hover:bg-muted/30">
                  <td className="px-4 py-3">
                    <div className="font-medium text-navy">{c.title}</div>
                    <div className="text-xs text-muted-foreground">{c.category}</div>
                  </td>
                  <td className="px-4 py-3 text-navy">
                    {mentor ? (
                      <span className="inline-flex items-center gap-1.5">
                        {mentor.name} <Pill tone="gold">Mentor</Pill>
                      </span>
                    ) : (
                      c.instructor
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <Pill tone="gold">{c.level}</Pill>
                  </td>
                  <td className="px-4 py-3 text-navy">{c.modules}</td>
                  <td className="px-4 py-3 text-navy">{c.enrolled.toLocaleString()}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => openEdit(c)}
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
              );
            })}
          </tbody>
        </table>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{isEditing ? "Edit course" : "New course"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <Label htmlFor="title">Course title</Label>
              <Input
                id="title"
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="e.g. Pricing for Profit"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Category</Label>
                <Select
                  value={form.category}
                  onValueChange={(v) => setForm((f) => ({ ...f, category: v }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {COURSE_CATEGORIES.map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Level</Label>
                <Select
                  value={form.level}
                  onValueChange={(v) => setForm((f) => ({ ...f, level: v as Course["level"] }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Beginner">Beginner</SelectItem>
                    <SelectItem value="Intermediate">Intermediate</SelectItem>
                    <SelectItem value="Advanced">Advanced</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Start date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="w-full justify-start font-normal">
                      <CalendarIcon className="size-4" />{" "}
                      {form.startDate ? format(new Date(form.startDate), "PPP") : "Pick a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={form.startDate ? new Date(form.startDate) : undefined}
                      onSelect={(d) => setForm((f) => ({ ...f, startDate: d?.toISOString() }))}
                    />
                  </PopoverContent>
                </Popover>
              </div>
              <div>
                <Label>End date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="w-full justify-start font-normal">
                      <CalendarIcon className="size-4" />{" "}
                      {form.endDate ? format(new Date(form.endDate), "PPP") : "Pick a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={form.endDate ? new Date(form.endDate) : undefined}
                      onSelect={(d) => setForm((f) => ({ ...f, endDate: d?.toISOString() }))}
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <Label htmlFor="modules">Modules</Label>
                <Input
                  id="modules"
                  type="number"
                  min={1}
                  value={form.modules}
                  onChange={(e) => setForm((f) => ({ ...f, modules: Number(e.target.value) }))}
                />
              </div>
              <div>
                <Label htmlFor="lessons">Total lessons</Label>
                <Input
                  id="lessons"
                  type="number"
                  min={1}
                  value={form.lessons}
                  onChange={(e) => setForm((f) => ({ ...f, lessons: Number(e.target.value) }))}
                />
              </div>
              <div>
                <Label htmlFor="duration">Duration</Label>
                <Input
                  id="duration"
                  value={form.duration}
                  onChange={(e) => setForm((f) => ({ ...f, duration: e.target.value }))}
                  placeholder="4 weeks"
                />
              </div>
            </div>

            <div className="rounded-md border border-border p-4">
              <div className="text-xs font-semibold uppercase tracking-widest text-gold">
                Facilitation
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div>
                  <Label>Facilitator (Mentor)</Label>
                  <Select
                    value={form.facilitatorId ?? "none"}
                    onValueChange={(v) =>
                      setForm((f) => ({ ...f, facilitatorId: v === "none" ? undefined : v }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a mentor" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">No mentor assigned</SelectItem>
                      {MENTORS.map((m) => (
                        <SelectItem key={m.id} value={m.id}>
                          {m.name} · {m.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="instructor">Display name (fallback)</Label>
                  <Input
                    id="instructor"
                    value={form.instructor}
                    onChange={(e) => setForm((f) => ({ ...f, instructor: e.target.value }))}
                    placeholder="Used if no mentor selected"
                  />
                </div>
              </div>
              <div className="mt-3">
                <Label htmlFor="meetingLink">Meeting link (Zoom, Google Meet, Teams…)</Label>
                <Input
                  id="meetingLink"
                  value={form.meetingLink ?? ""}
                  onChange={(e) => setForm((f) => ({ ...f, meetingLink: e.target.value }))}
                  placeholder="https://zoom.us/j/…"
                />
              </div>
            </div>

            <div className="rounded-md border border-border p-4">
              <div className="flex items-center justify-between">
                <div className="text-xs font-semibold uppercase tracking-widest text-gold">
                  <Layers className="mr-1 inline size-3.5" /> Course modules
                </div>
                <Button size="sm" variant="outline" type="button" onClick={addModule}>
                  <Plus className="size-3.5" /> Add module
                </Button>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                Lessons are distributed evenly across these modules with realistic mock content for
                the MVP.
              </p>
              <div className="mt-3 space-y-2">
                {form.moduleTitles.map((m, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-2 rounded-md border border-border bg-muted/20 p-2"
                  >
                    <GripVertical className="mt-2.5 size-4 shrink-0 text-muted-foreground" />
                    <div className="flex-1 space-y-1.5">
                      <Input
                        value={m.title}
                        onChange={(e) => updateModule(i, { title: e.target.value })}
                        placeholder={`Module ${i + 1} title`}
                        className="h-8 text-sm"
                      />
                      <Input
                        value={m.summary}
                        onChange={(e) => updateModule(i, { summary: e.target.value })}
                        placeholder="One-line summary"
                        className="h-8 text-sm"
                      />
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <Button
                        size="sm"
                        variant="ghost"
                        type="button"
                        onClick={() => moveModule(i, -1)}
                        disabled={i === 0}
                      >
                        ↑
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        type="button"
                        onClick={() => moveModule(i, 1)}
                        disabled={i === form.moduleTitles.length - 1}
                      >
                        ↓
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        type="button"
                        onClick={() => removeModule(i)}
                      >
                        <Trash2 className="size-3.5 text-rose-500" />
                      </Button>
                    </div>
                  </div>
                ))}
                {form.moduleTitles.length === 0 && (
                  <p className="text-xs text-muted-foreground">
                    No custom modules — a default structure will be generated automatically.
                  </p>
                )}
              </div>
            </div>

            <SurveyBuilder
              label="Pre-Survey"
              questions={form.preSurvey ?? []}
              onChange={(q: SurveyQuestion[]) => setForm((f) => ({ ...f, preSurvey: q }))}
            />
            <SurveyBuilder
              label="Post-Survey"
              questions={form.postSurvey ?? []}
              onChange={(q: SurveyQuestion[]) => setForm((f) => ({ ...f, postSurvey: q }))}
            />

            <div className="rounded-md border border-border p-4">
              <div className="flex items-center justify-between">
                <div className="text-xs font-semibold uppercase tracking-widest text-gold">
                  Learning resources
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" type="button" onClick={addLinkResource}>
                    <Link2 className="size-3.5" /> Add link
                  </Button>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-input bg-background px-3 py-1.5 text-sm font-medium shadow-xs hover:bg-accent">
                    <Upload className="size-3.5" /> Upload files
                    <input type="file" multiple className="hidden" onChange={handleFilePick} />
                  </label>
                </div>
              </div>
              <div className="mt-3 space-y-2">
                {(form.resources ?? []).map((r, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <Input
                      value={r.name}
                      onChange={(e) => updateResource(i, { name: e.target.value })}
                      placeholder="e.g. Pricing Worksheet.xlsx"
                      className="flex-1"
                    />
                    {r.type === "Link" ? (
                      <Input
                        value={r.url ?? ""}
                        onChange={(e) => updateResource(i, { url: e.target.value })}
                        placeholder="https://…"
                        className="w-56"
                      />
                    ) : (
                      <Select
                        value={r.type}
                        onValueChange={(v) =>
                          updateResource(i, { type: v as LessonResource["type"] })
                        }
                      >
                        <SelectTrigger className="w-36">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {RESOURCE_TYPES.map((t) => (
                            <SelectItem key={t} value={t}>
                              {t}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                    <Button size="sm" variant="ghost" onClick={() => removeResource(i)}>
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                ))}
                {(form.resources ?? []).length === 0 && (
                  <p className="text-xs text-muted-foreground">No resources added yet.</p>
                )}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button className="bg-navy text-navy-foreground hover:bg-navy/90" onClick={handleSave}>
              {isEditing ? "Save changes" : "Create course"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete "{deleteTarget?.title}"?</AlertDialogTitle>
            <AlertDialogDescription>
              This removes the course from the catalog for this prototype session.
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
