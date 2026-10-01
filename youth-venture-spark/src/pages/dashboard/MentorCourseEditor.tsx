import { useParams, useNavigate, Link } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import { CourseEditor } from "@/pages/admin/AdminCourses";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useDeleteCourse } from "@/hooks/useCourses";
import { toast } from "sonner";
import { useState } from "react";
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
import type { CourseDetail } from "@/hooks/useCourses";

export default function MentorCourseEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const deleteCourse = useDeleteCourse();
  const [deleteTarget, setDeleteTarget] = useState<CourseDetail | null>(null);

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteCourse.mutateAsync(deleteTarget.id);
      toast.success("Course removed", { description: deleteTarget.title });
      navigate("/dashboard");
    } catch (err) {
      toast.error("Couldn't delete course", { description: (err as Error).message });
    }
    setDeleteTarget(null);
  };

  if (!id) return null;

  return (
    <AppShell title="Edit Course" subtitle="Build your course content">
      <div className="mb-6 flex items-center justify-between">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="/">Home</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href="/mentor">Dashboard</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Edit Course</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <Button variant="outline" size="sm" asChild>
          <Link to="/mentor">
            <ArrowLeft className="size-4 mr-1" /> Back to Dashboard
          </Link>
        </Button>
      </div>

      <div className="card-soft">
        <CourseEditor
          courseId={id}
          onRequestDelete={setDeleteTarget}
          onFinish={() => navigate("/mentor")}
        />
      </div>

      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete <strong>{deleteTarget?.title}</strong> and remove all its
              modules and lessons. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteCourse.isPending ? "Deleting…" : "Yes, delete course"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppShell>
  );
}
