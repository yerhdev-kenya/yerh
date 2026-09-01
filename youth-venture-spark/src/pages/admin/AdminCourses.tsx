// @ts-nocheck
import { useSetApproval } from "@/hooks/useAdmin";
import { supabase } from "@/lib/client";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import { Pill, EmptyHint, ImageUploadField, DocumentUploadField } from "@/components/shared";
import { ContentTabList } from "@/components/shared/ContentTabList";
import { LivePreview } from "@/components/admin/LivePreview";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  useIncubationPrograms,
  useIncubationMilestones,
  useAddMilestone,
  useUpdateMilestone,
  useDeleteMilestone,
  useCreateIncubationProgram,
} from "@/hooks/useIncubation";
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
  COURSE_PRICING_TYPES,
  formatCoursePrice,
  formatDuration,
  type CourseLevel,
  type CoursePricingType,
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
import { LESSON_SUBMISSION_TYPES } from "@/lib/types/learning";
import type { LessonSubmissionType } from "@/lib/rows";
import { LessonAssessmentEditor } from "@/components/learning/LessonAssessmentEditor";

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
  { id: "pricing", label: "Pricing" },
  { id: "curriculum", label: "Curriculum" },
  { id: "assessment", label: "Assessment" },
  { id: "publish", label: "Publish" },
  { id: "cohorts", label: "Cohorts" },
];

const parseMilestoneDesc = (desc: string) => {
  const parts = desc.split("|||");
  if (parts.length > 1) {
    return { imageUrl: parts[0], text: parts[1] };
  }
  return { imageUrl: "", text: desc };
};

function AdminIncubationSection() {
  const { data: programs = [] } = useIncubationPrograms();
  const programId = programs[0]?.id;
  const { data: milestones = [], isLoading } = useIncubationMilestones(programId);
  const addMilestone = useAddMilestone();
  const updateMilestone = useUpdateMilestone();
  const deleteMilestone = useDeleteMilestone();
  const createProgram = useCreateIncubationProgram();
  const [newStageName, setNewStageName] = useState("");
  const [newStageDesc, setNewStageDesc] = useState("");
  const [newStageImage, setNewStageImage] = useState("");

  // Editing state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editImage, setEditImage] = useState("");

  const handleAddStage = async () => {
    try {
      let pid = programId;
      if (!pid) {
        const prog = await createProgram.mutateAsync({
          title: "Core Incubation",
          description: "Default program",
        });
        pid = prog.id;
      }
      const nextNumber =
        milestones.length > 0 ? Math.max(...milestones.map((m) => m.stage_number)) + 1 : 1;
      const finalDesc = newStageImage ? `${newStageImage}|||${newStageDesc}` : newStageDesc;

      await addMilestone.mutateAsync({
        program_id: pid,
        stage_number: nextNumber,
        stage_name: newStageName,
        required_output_description: finalDesc,
      });
      toast.success("Stage added to Incubation Pathway");
      setNewStageName("");
      setNewStageDesc("");
      setNewStageImage("");
    } catch (err: any) {
      toast.error("Failed to add stage", { description: err.message });
    }
  };

  const handleSaveEdit = async (id: string) => {
    try {
      const finalDesc = editImage ? `${editImage}|||${editDesc}` : editDesc;
      await updateMilestone.mutateAsync({
        id,
        stage_name: editName,
        required_output_description: finalDesc,
      });
      toast.success("Stage updated");
      setEditingId(null);
    } catch (err: any) {
      toast.error("Failed to update stage", { description: err.message });
    }
  };

  const handleDelete = async (id: string) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this stage? If entrepreneurs are already enrolled, this may fail or cause issues.",
      )
    )
      return;
    try {
      await deleteMilestone.mutateAsync(id);
      toast.success("Stage deleted");
    } catch (err: any) {
      toast.error("Cannot delete stage. Some founders may have already completed it.", {
        description: err.message,
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-md border border-border p-4 bg-muted/30 mb-6">
        <h3 className="font-semibold text-navy mb-2">Incubation Pathway Configuration</h3>
        <p className="text-sm text-muted-foreground">
          Manage the core global stages that entrepreneurs must complete. Changes here are synced to
          all entrepreneur dashboards.
        </p>
      </div>

      <div className="space-y-4">
        {milestones
          .sort((a, b) => a.stage_number - b.stage_number)
          .map((m) => {
            const isEditing = editingId === m.id;
            const parsed = parseMilestoneDesc(m.required_output_description);

            return (
              <div
                key={m.id}
                className="card-soft rounded-none p-4 flex flex-col md:flex-row gap-4 justify-between md:items-start transition hover:border-navy/30"
              >
                {isEditing ? (
                  <div className="flex-1 space-y-4">
                    <div>
                      <Label>Stage Name</Label>
                      <Input value={editName} onChange={(e) => setEditName(e.target.value)} />
                    </div>
                    <div>
                      <Label>Description</Label>
                      <Input value={editDesc} onChange={(e) => setEditDesc(e.target.value)} />
                    </div>
                    <div>
                      <ImageUploadField
                        label="Cover Image (Optional)"
                        value={editImage}
                        onChange={setEditImage}
                        hint="16:9 ratio recommended"
                      />
                    </div>
                    <div className="flex gap-2 pt-2">
                      <Button
                        size="sm"
                        onClick={() => handleSaveEdit(m.id)}
                        className="bg-emerald-600 text-white hover:bg-emerald-700"
                      >
                        Save
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => setEditingId(null)}>
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div
                      className="flex-1 cursor-pointer flex gap-4"
                      onClick={() => {
                        setEditingId(m.id);
                        setEditName(m.stage_name);
                        setEditDesc(parsed.text);
                        setEditImage(parsed.imageUrl);
                      }}
                    >
                      {parsed.imageUrl && (
                        <div className="shrink-0 w-32 h-20 bg-muted overflow-hidden">
                          <img
                            src={parsed.imageUrl}
                            alt={m.stage_name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-navy text-lg hover:text-gold transition">
                            Stage {m.stage_number}: {m.stage_name}
                          </h4>
                          <Check className="size-4 text-emerald-500" title="Synced" />
                        </div>
                        <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                          {parsed.text}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-col gap-2 shrink-0">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setEditingId(m.id);
                          setEditName(m.stage_name);
                          setEditDesc(parsed.text);
                          setEditImage(parsed.imageUrl);
                        }}
                      >
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-rose-500 hover:text-rose-600 hover:bg-rose-50"
                        onClick={() => handleDelete(m.id)}
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        {milestones.length === 0 && !isLoading && (
          <EmptyHint>
            No stages configured yet. Defaulting to standard 8 stages on frontend until configured.
          </EmptyHint>
        )}
      </div>

      <div className="card-soft p-5 border-dashed border-2 bg-transparent mt-6">
        <h4 className="font-semibold text-navy mb-4">Add New Stage</h4>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <Label>Stage Name</Label>
            <Input
              value={newStageName}
              onChange={(e) => setNewStageName(e.target.value)}
              placeholder="e.g. Legal Structuring"
            />
          </div>
          <div>
            <Label>Description / Required Output</Label>
            <Input
              value={newStageDesc}
              onChange={(e) => setNewStageDesc(e.target.value)}
              placeholder="e.g. Upload your incorporation certificate"
            />
          </div>
          <div className="col-span-full">
            <ImageUploadField
              label="Cover Image (Optional)"
              value={newStageImage}
              onChange={setNewStageImage}
              hint="16:9 ratio recommended"
            />
          </div>
        </div>
        <Button
          onClick={handleAddStage}
          disabled={!newStageName || addMilestone.isPending}
          className="mt-4 bg-navy text-white hover:bg-navy/90"
        >
          <Plus className="size-4 mr-2" /> Add Stage
        </Button>
      </div>
    </div>
  );
}

export default function AdminCourses() {
  const { data: courses = [], isLoading, refetch } = useAdminCourses();
  const setApproval = useSetApproval();
  const deleteCourse = useDeleteCourse();

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [selectedMentor, setSelectedMentor] = useState<string | null>(null);
  const [mentorNames, setMentorNames] = useState<Record<string, string>>({});
  const [mentorRoles, setMentorRoles] = useState<Record<string, string[]>>({});
  const [editingCourse, setEditingCourse] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const [courseToDelete, setCourseToDelete] = useState<{
    id: string;
    title: string;
    created_by: string;
  } | null>(null);
  const [deleteReason, setDeleteReason] = useState("");

  const handleDeleteCourse = async () => {
    if (!courseToDelete) return;
    if (!deleteReason.trim()) {
      toast.error("Please provide a reason for deletion.");
      return;
    }
    try {
      await deleteCourse.mutateAsync(courseToDelete.id);

      if (courseToDelete.created_by) {
        await supabase.rpc("notify", {
          p_user_id: courseToDelete.created_by,
          p_type: "course_deleted",
          p_title: "Course Removed",
          p_body: `Your course "${courseToDelete.title}" was removed by an admin. Reason: ${deleteReason}`,
          p_link_path: "/dashboard/courses",
        });
      }

      toast.success("Course deleted and mentor notified.");
      setCourseToDelete(null);
      setDeleteReason("");
      refetch();
    } catch (err: any) {
      toast.error("Failed to delete course", { description: err.message });
    }
  };

  useEffect(() => {
    const fetchNamesAndRoles = async () => {
      const uids = Array.from(new Set(courses.map((c) => c.created_by).filter(Boolean)));
      if (uids.length === 0) return;

      const { data: profiles } = await supabase
        .from("profiles")
        .select("id, full_name")
        .in("id", uids);
      if (profiles) {
        const map: Record<string, string> = {};
        profiles.forEach((p) => {
          map[p.id] = p.full_name;
        });
        setMentorNames(map);
      }

      const { data: rolesData } = await supabase
        .from("user_roles")
        .select("user_id, roles(name)")
        .in("user_id", uids);

      if (rolesData) {
        const rMap: Record<string, string[]> = {};
        rolesData.forEach((r: any) => {
          if (!rMap[r.user_id]) rMap[r.user_id] = [];
          if (r.roles && r.roles.name) rMap[r.user_id].push(r.roles.name);
        });
        setMentorRoles(rMap);
      }
    };
    fetchNamesAndRoles();
  }, [courses]);

  const filtered = useMemo(() => {
    return courses.filter((c) => {
      const matchesSearch = c.title.toLowerCase().includes(search.toLowerCase());
      if (!matchesSearch) return false;

      if (filter === "drafts") return !c.is_published;
      if (filter === "published") return c.is_published;

      return true;
    });
  }, [courses, search, filter]);

  const groupedByMentor = useMemo(() => {
    const groups: Record<string, typeof courses> = {};
    filtered.forEach((c) => {
      let mentorId = c.created_by || "unknown";

      const roles = mentorRoles[mentorId] || [];
      if (roles.includes("platform_admin") || roles.includes("content_manager")) {
        mentorId = "platform";
      }

      if (!groups[mentorId]) groups[mentorId] = [];
      groups[mentorId].push(c);
    });
    return groups;
  }, [filtered, mentorRoles]);

  const handleVerify = async (id: string, status: "approved" | "rejected") => {
    try {
      await setApproval.mutateAsync({ entityType: "course", id, status } as any);
      toast.success(`Course ${status}`);
      refetch();
    } catch (err: any) {
      toast.error("Couldn't update course", { description: err.message });
    }
  };

  if (editingCourse) {
    return (
      <AppShell title="Edit course" subtitle="Content, pricing and publishing">
        <Button variant="outline" size="sm" className="mb-4" onClick={() => setEditingCourse(null)}>
          Back to courses
        </Button>
        <CourseEditor courseId={editingCourse} />
      </AppShell>
    );
  }

  return (
    <AppShell
      title="Course Management"
      subtitle="Manage incubation pathways and verify mentor courses"
    >
      <Tabs defaultValue="incubation" className="mb-6">
        <TabsList className="mb-6">
          <TabsTrigger value="incubation">Incubation Pathway</TabsTrigger>
          <TabsTrigger value="mentor">Course Catalog</TabsTrigger>
        </TabsList>

        <TabsContent value="incubation">
          <AdminIncubationSection />
        </TabsContent>

        <TabsContent value="mentor">
          <AdminCreateCourseDialog
            open={createOpen}
            onOpenChange={setCreateOpen}
            onCreated={(id) => {
              setCreateOpen(false);
              refetch();
              setEditingCourse(id);
            }}
          />
          {selectedMentor ? (
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <Button variant="outline" size="sm" onClick={() => setSelectedMentor(null)}>
                  Back to Creators
                </Button>
                <h2 className="text-xl font-display font-semibold text-navy">
                  {selectedMentor === "platform"
                    ? "Platform Courses"
                    : `${selectedMentor === "unknown" ? "Unknown Mentors" : mentorNames[selectedMentor] || "Loading..."}'s Courses`}
                </h2>
              </div>

              <div className="space-y-4">
                {(groupedByMentor[selectedMentor] || []).map((c) => (
                  <div
                    key={c.id}
                    className="card-soft p-5 flex flex-col md:flex-row gap-4 md:items-center"
                  >
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg text-navy">{c.title}</h3>
                      <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
                        <span>Beginner</span>
                        <span>·</span>
                        <CoursePriceTag course={c as any} />
                      </div>
                    </div>
                    <div className="flex flex-col md:items-end gap-2 shrink-0">
                      <div className="flex gap-2">
                        <Pill tone={c.is_published ? "navy" : "default"}>
                          {c.is_published ? "Published" : "Draft"}
                        </Pill>
                      </div>

                      <div className="flex gap-2 mt-2">
                        <Button size="sm" variant="outline" onClick={() => setEditingCourse(c.id)}>
                          Edit &amp; price
                        </Button>
                        <Button size="sm" variant="outline" asChild>
                          <Link to="/admin/approvals">View in Approvals</Link>
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-rose-600 hover:text-rose-700 hover:bg-rose-50 border-rose-200"
                          onClick={() =>
                            setCourseToDelete({
                              id: c.id,
                              title: c.title,
                              created_by: c.created_by || "",
                            })
                          }
                        >
                          <Trash2 className="size-4 mr-1" /> Delete
                        </Button>
                        {c.approval_status === "pending" && (
                          <>
                            <Button
                              size="sm"
                              onClick={() => handleVerify(c.id, "approved")}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white"
                            >
                              <Check className="size-4 mr-1" /> Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handleVerify(c.id, "rejected")}
                            >
                              <X className="size-4 mr-1" /> Reject
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <>
              <div className="flex flex-col md:flex-row gap-4 mb-6">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                  <Input
                    placeholder="Search courses..."
                    className="pl-9"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
                <Select value={filter} onValueChange={setFilter}>
                  <SelectTrigger className="w-full md:w-56">
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Courses</SelectItem>
                    <SelectItem value="pending">Pending Review</SelectItem>
                    <SelectItem value="drafts">Approved (Drafts)</SelectItem>
                    <SelectItem value="published">Published</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                  </SelectContent>
                </Select>
                <Button onClick={() => setCreateOpen(true)}>
                  <Plus className="size-4 mr-1" /> New course
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {isLoading ? (
                  <>
                    <Skeleton className="h-32 rounded-xl" />
                    <Skeleton className="h-32 rounded-xl" />
                    <Skeleton className="h-32 rounded-xl" />
                  </>
                ) : Object.keys(groupedByMentor).length === 0 ? (
                  <div className="col-span-full">
                    <EmptyHint>No courses found.</EmptyHint>
                  </div>
                ) : (
                  Object.entries(groupedByMentor).map(([mentorId, mentorCourses]) => {
                    const pendingCount = 0;
                    return (
                      <button
                        key={mentorId}
                        onClick={() => setSelectedMentor(mentorId)}
                        className="card-soft p-5 flex flex-col items-start text-left hover:border-navy/50 transition-colors group relative"
                      >
                        <BookOpen className="size-8 text-gold mb-3 group-hover:scale-110 transition-transform" />
                        <h3 className="font-semibold text-lg text-navy mb-1 line-clamp-1">
                          {mentorId === "platform"
                            ? "Platform Courses"
                            : mentorId === "unknown"
                              ? "Unknown Mentor"
                              : mentorNames[mentorId] || "Loading..."}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          {mentorCourses.length} {mentorCourses.length === 1 ? "Course" : "Courses"}
                        </p>
                        {pendingCount > 0 && (
                          <div className="absolute top-4 right-4 bg-rose-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                            {pendingCount} Pending
                          </div>
                        )}
                      </button>
                    );
                  })
                )}
              </div>
            </>
          )}
        </TabsContent>
      </Tabs>

      <Dialog open={!!courseToDelete} onOpenChange={(open) => !open && setCourseToDelete(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Course</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <p className="text-sm text-muted-foreground">
              You are about to delete <strong>{courseToDelete?.title}</strong>. Please provide a
              reason to notify the mentor.
            </p>
            <Textarea
              placeholder="Reason for deletion..."
              value={deleteReason}
              onChange={(e) => setDeleteReason(e.target.value)}
              rows={3}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCourseToDelete(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteCourse}
              disabled={deleteCourse.isPending || !deleteReason.trim()}
            >
              {deleteCourse.isPending ? "Deleting..." : "Delete and Notify"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}

/*  Editor                                                                    */
/* ------------------------------------------------------------------------- */
export function CourseEditor({
  courseId,
  onRequestDelete,
}: {
  courseId: string;
  onRequestDelete?: (c: CourseDetail) => void;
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
        {onRequestDelete && (
          <Button
            size="sm"
            variant="ghost"
            onClick={() => onRequestDelete(course as unknown as CourseWithMeta)}
            className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
          >
            <Trash2 className="size-4" /> Delete course
          </Button>
        )}
      </div>

      <div className="mt-4">
        <ContentTabList tabs={EDITOR_TABS} activeTab={tab} onChange={setTab} />
      </div>

      <div className="mt-5">
        {tab === "details" && <DetailsTab course={course} />}
        {tab === "pricing" && <PricingTab course={course} />}
        {tab === "curriculum" && <CurriculumTab course={course} />}
        {tab === "assessment" && <AssessmentTab course={course} />}
        {tab === "publish" && <PublishTab course={course} />}
        {tab === "cohorts" && <CohortsTab course={course} />}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------------- */
/*  Pricing                                                                   */
/* ------------------------------------------------------------------------- */

/** Compact price display used across the admin course lists. */
export function CoursePriceTag({ course }: { course: Partial<CourseWithMeta> }) {
  const price = formatCoursePrice(course);
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={price.isFree ? "text-emerald-600 font-medium" : "font-medium text-navy"}>
        {price.now}
      </span>
      {price.was && <span className="text-xs line-through opacity-60">{price.was}</span>}
      {price.discountLabel && (
        <span className="rounded-full bg-gold/20 px-2 py-0.5 text-[10px] font-semibold text-navy">
          {price.discountLabel}
        </span>
      )}
    </span>
  );
}

/**
 * Pricing controls. A course is free, paid, or discounted; the database
 * recomputes the effective price, so this form only ever writes the inputs.
 */
function PricingTab({ course }: { course: CourseDetail }) {
  const updateCourse = useUpdateCourse();
  const c = course as unknown as CourseWithMeta;

  const [pricingType, setPricingType] = useState<CoursePricingType>(c.pricing_type ?? "free");
  const [currency, setCurrency] = useState(c.price_currency ?? "KES");
  const [priceAmount, setPriceAmount] = useState(
    c.price_amount != null ? String(c.price_amount) : "",
  );
  const [discountPercent, setDiscountPercent] = useState(
    c.discount_percent != null ? String(c.discount_percent) : "",
  );
  const [discountEndsAt, setDiscountEndsAt] = useState(
    c.discount_ends_at ? String(c.discount_ends_at).slice(0, 10) : "",
  );

  const list = Number(priceAmount) || 0;
  const pct = Number(discountPercent) || 0;
  const preview =
    pricingType === "free"
      ? 0
      : pricingType === "discounted"
        ? Math.round(list * (100 - pct)) / 100
        : list;

  const save = async () => {
    if (pricingType !== "free" && list <= 0) {
      toast.error("Set a price above zero for a paid or discounted course");
      return;
    }
    if (pricingType === "discounted" && (pct <= 0 || pct >= 100)) {
      toast.error("Discount must be between 1% and 99%");
      return;
    }
    try {
      await updateCourse.mutateAsync({
        id: course.id,
        pricing_type: pricingType,
        price_amount: pricingType === "free" ? null : list,
        price_currency: currency,
        discount_percent: pricingType === "discounted" ? pct : null,
        discount_ends_at:
          pricingType === "discounted" && discountEndsAt
            ? new Date(`${discountEndsAt}T23:59:59Z`).toISOString()
            : null,
      } as never);
      toast.success("Pricing saved");
    } catch (err) {
      toast.error("Couldn't save pricing", { description: (err as Error).message });
    }
  };

  return (
    <div className="max-w-xl space-y-5">
      <div className="space-y-2">
        <Label>Pricing model</Label>
        <Select value={pricingType} onValueChange={(v) => setPricingType(v as CoursePricingType)}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {COURSE_PRICING_TYPES.map((p) => (
              <SelectItem key={p.value} value={p.value}>
                {p.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <p className="text-xs text-muted-foreground">
          {COURSE_PRICING_TYPES.find((p) => p.value === pricingType)?.hint}
        </p>
      </div>

      {pricingType !== "free" && (
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <Label>Currency</Label>
            <Select value={currency} onValueChange={setCurrency}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="KES">KES</SelectItem>
                <SelectItem value="USD">USD</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>{pricingType === "discounted" ? "List price" : "Price"}</Label>
            <Input
              type="number"
              min={0}
              value={priceAmount}
              onChange={(e) => setPriceAmount(e.target.value)}
              placeholder="2500"
            />
          </div>
        </div>
      )}

      {pricingType === "discounted" && (
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <Label>Discount %</Label>
            <Input
              type="number"
              min={1}
              max={99}
              value={discountPercent}
              onChange={(e) => setDiscountPercent(e.target.value)}
              placeholder="20"
            />
          </div>
          <div className="space-y-2">
            <Label>Offer ends (optional)</Label>
            <Input
              type="date"
              value={discountEndsAt}
              onChange={(e) => setDiscountEndsAt(e.target.value)}
            />
          </div>
        </div>
      )}

      <div className="rounded-xl border border-border/60 bg-muted/40 p-4 text-sm">
        <span className="text-muted-foreground">Learners pay </span>
        <span className="font-semibold text-navy">
          {pricingType === "free" ? "Free" : `${currency} ${preview.toLocaleString()}`}
        </span>
        {pricingType === "discounted" && list > 0 && (
          <span className="ml-2 text-xs text-muted-foreground line-through">
            {currency} {list.toLocaleString()}
          </span>
        )}
        {pricingType === "discounted" && !discountEndsAt && (
          <p className="mt-1 text-xs text-muted-foreground">
            No end date — the discount runs until you change it.
          </p>
        )}
      </div>

      <Button onClick={save} disabled={updateCourse.isPending}>
        {updateCourse.isPending ? "Saving..." : "Save pricing"}
      </Button>
    </div>
  );
}

/** Admin-side course creation. Admin-authored courses skip mentor review. */
function AdminCreateCourseDialog({
  open,
  onOpenChange,
  onCreated,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onCreated: (id: string) => void;
}) {
  const createCourse = useCreateCourse();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [pricingType, setPricingType] = useState<CoursePricingType>("free");
  const [priceAmount, setPriceAmount] = useState("");
  const [discountPercent, setDiscountPercent] = useState("");

  const submit = async () => {
    const list = Number(priceAmount) || 0;
    const pct = Number(discountPercent) || 0;
    if (!title.trim() || !description.trim()) {
      toast.error("Add a title and description");
      return;
    }
    if (pricingType !== "free" && list <= 0) {
      toast.error("Set a price above zero");
      return;
    }
    if (pricingType === "discounted" && (pct <= 0 || pct >= 100)) {
      toast.error("Discount must be between 1% and 99%");
      return;
    }
    try {
      const created = await createCourse.mutateAsync({
        title: title.trim(),
        description: description.trim(),
        pass_mark_percentage: 70,
        pricing_type: pricingType,
        price_amount: pricingType === "free" ? null : list,
        discount_percent: pricingType === "discounted" ? pct : null,
        approval_status: "approved",
      });
      toast.success("Course created");
      setTitle("");
      setDescription("");
      setPricingType("free");
      setPriceAmount("");
      setDiscountPercent("");
      onCreated((created as { id: string }).id);
    } catch (err) {
      console.error("Course creation error:", err);
      toast.error("Couldn't create course", { description: (err as Error).message });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New course</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Title</Label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>Pricing model</Label>
            <Select
              value={pricingType}
              onValueChange={(v) => setPricingType(v as CoursePricingType)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {COURSE_PRICING_TYPES.map((p) => (
                  <SelectItem key={p.value} value={p.value}>
                    {p.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {pricingType !== "free" && (
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>{pricingType === "discounted" ? "List price" : "Price"}</Label>
                <Input
                  type="number"
                  value={priceAmount}
                  onChange={(e) => setPriceAmount(e.target.value)}
                />
              </div>
              {pricingType === "discounted" && (
                <div className="space-y-2">
                  <Label>Discount %</Label>
                  <Input
                    type="number"
                    value={discountPercent}
                    onChange={(e) => setDiscountPercent(e.target.value)}
                  />
                </div>
              )}
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={submit} disabled={createCourse.isPending}>
            {createCourse.isPending ? "Creating..." : "Create course"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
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
          scope="own"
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
          <p className="text-xs text-muted-foreground">
            No modules yet Ã¢â‚¬â€ add the first one above.
          </p>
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
  const [submissionType, setSubmissionType] = useState<LessonSubmissionType>(
    lesson.submission_type ?? "any",
  );
  const [submissionGuidance, setSubmissionGuidance] = useState(lesson.submission_guidance ?? "");

  // Resync when the row changes underneath us (refetch after a sibling edit).
  // Previously this state was seeded once and silently went stale.
  useEffect(() => {
    setTitle(lesson.title);
    setContentType(lesson.content_type);
    setContentBody(lesson.content_body ?? "");
    setMediaUrl(lesson.media_url ?? "");
    setSubmissionType(lesson.submission_type ?? "any");
    setSubmissionGuidance(lesson.submission_guidance ?? "");
  }, [lesson.id, lesson.title, lesson.content_type, lesson.content_body, lesson.media_url]);

  const save = () => {
    onUpdate.mutate(
      {
        id: lesson.id,
        title,
        content_type: contentType,
        content_body: contentBody,
        media_url: mediaUrl,
        // Only meaningful for practicals; harmless nulls otherwise.
        submission_type: contentType === "practical" ? submissionType : null,
        submission_guidance: contentType === "practical" ? submissionGuidance || null : null,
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
            <SelectItem value="practical">Practical execution</SelectItem>
            <SelectItem value="assessment">Assessment</SelectItem>
          </SelectContent>
        </Select>
        <Button size="sm" variant="ghost" aria-label={`Delete lesson ${title}`} onClick={onDelete}>
          <Trash2 className="size-3.5 text-rose-500" />
        </Button>
      </div>
      <Textarea
        value={contentBody}
        onChange={(e) => setContentBody(e.target.value)}
        placeholder={
          contentType === "practical"
            ? "Brief the learner: what to build/do, and what to submit as evidence."
            : contentType === "assessment"
              ? "Optional intro shown above the assessment questions."
              : "Lesson content / notes"
        }
        rows={2}
        className="mt-2 text-sm"
      />
      {contentType === "practical" && (
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          <Select
            value={submissionType}
            onValueChange={(v) => setSubmissionType(v as LessonSubmissionType)}
          >
            <SelectTrigger className="h-8 text-xs">
              <SelectValue placeholder="Required evidence" />
            </SelectTrigger>
            <SelectContent>
              {LESSON_SUBMISSION_TYPES.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Input
            value={submissionGuidance}
            onChange={(e) => setSubmissionGuidance(e.target.value)}
            placeholder="Submission guidance (e.g. 300 words + a link)"
            className="h-8 text-sm"
          />
        </div>
      )}

      {contentType === "assessment" && <LessonAssessmentEditor lessonId={lesson.id} />}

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
        key stripped, and every attempt is scored server-side and recorded Ã¢â‚¬â€ so a pass here is
        the real basis for the certificate.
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
      } as any);
      toast.success(isPublished ? "Course published" : "Course saved as draft");
    } catch (err) {
      toast.error("Couldn't save", { description: (err as Error).message });
    }
  };

  return (
    <div className="max-w-2xl space-y-5">
      <div className="rounded-md border border-border p-4 bg-muted/30">
        <div className="text-xs font-semibold uppercase tracking-widest text-gold mb-3">
          Admin Approval
        </div>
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
            You can still publish with items outstanding Ã¢â‚¬â€ the checklist is guidance, except
            the business stage, which is required.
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
        end_date: new Date(end).toISOString(),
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
        <div className="text-xs font-semibold uppercase tracking-widest text-gold mb-3">
          Activate Free Cohort
        </div>
        <p className="text-sm text-muted-foreground mb-4">
          Every 3 months you can activate a free introductory course. Once activated, founders will
          see a banner to join it on their dashboard.
        </p>
        <div className="space-y-3">
          <div>
            <Label htmlFor="c-name">Cohort Name</Label>
            <Input
              id="c-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Q4 2026 Free Intake"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="c-start">Start Date</Label>
              <Input
                id="c-start"
                type="date"
                value={start}
                onChange={(e) => setStart(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="c-end">End Date</Label>
              <Input id="c-end" type="date" value={end} onChange={(e) => setEnd(e.target.value)} />
            </div>
          </div>
          <Button
            onClick={handleCreate}
            disabled={createCohort.isPending || !name || !start || !end}
            className="bg-navy text-navy-foreground mt-2"
          >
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
                  {new Date(c.start_date).toLocaleDateString()} -{" "}
                  {new Date(c.end_date).toLocaleDateString()}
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
