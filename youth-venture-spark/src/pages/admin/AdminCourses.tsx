import { useState } from "react";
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
import { COURSES as INITIAL_COURSES, COURSE_CATEGORIES, type Course } from "@/app/mock-data";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

type CourseFormState = Omit<Course, "id" | "enrolled" | "progress"> & { id?: string };

const emptyForm: CourseFormState = {
  title: "",
  category: COURSE_CATEGORIES[0],
  description: "",
  modules: 4,
  lessons: 16,
  duration: "4 weeks",
  level: "Beginner",
  instructor: "",
};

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
    setForm({ ...course });
    setDialogOpen(true);
  };

  const handleSave = () => {
    if (!form.title.trim() || !form.instructor.trim()) {
      toast.error("Course title and instructor are required.");
      return;
    }
    if (isEditing) {
      setCourses((cs) => cs.map((c) => (c.id === form.id ? { ...c, ...form, id: form.id! } : c)));
      toast.success("Course updated", { description: form.title });
    } else {
      const newCourse: Course = { ...form, id: `c${Date.now()}`, enrolled: 0 };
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
      subtitle="Create, edit and track enrollments."
      actions={
        <Button
          size="sm"
          className="bg-navy text-navy-foreground hover:bg-navy/90"
          onClick={openCreate}
        >
          <Plus className="size-4" /> New course
        </Button>
      }
    >
      <div className="card-soft overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-4 py-3 text-left">Course</th>
              <th className="px-4 py-3 text-left">Category</th>
              <th className="px-4 py-3 text-left">Level</th>
              <th className="px-4 py-3 text-left">Modules</th>
              <th className="px-4 py-3 text-left">Enrolled</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {courses.map((c) => (
              <tr key={c.id} className="hover:bg-muted/30">
                <td className="px-4 py-3">
                  <div className="font-medium text-navy">{c.title}</div>
                  <div className="text-xs text-muted-foreground">by {c.instructor}</div>
                </td>
                <td className="px-4 py-3 text-navy">{c.category}</td>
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
            ))}
          </tbody>
        </table>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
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
                <Label htmlFor="lessons">Lessons</Label>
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
            <div>
              <Label htmlFor="instructor">Instructor</Label>
              <Input
                id="instructor"
                value={form.instructor}
                onChange={(e) => setForm((f) => ({ ...f, instructor: e.target.value }))}
                placeholder="e.g. Grace Wanjiru"
              />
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
              This removes the course from the catalog for this prototype session. This action can't
              be undone here.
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
