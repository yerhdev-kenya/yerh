import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/client";
import { useAuth } from "@/app/auth-context";
import type {
  Course,
  CourseModule,
  CourseLesson,
  Quiz,
  CourseEnrollment,
  LessonCompletion,
} from "@/lib/rows";

export type CourseWithCounts = Course & { module_count: number; lesson_count: number };

export function useCourses() {
  return useQuery({
    queryKey: ["courses"],
    queryFn: async (): Promise<CourseWithCounts[]> => {
      const { data, error } = await supabase
        .from("courses")
        .select("*, course_modules(id, course_lessons(id))")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []).map((c) => {
        const modules =
          (c as unknown as { course_modules: { id: string; course_lessons: { id: string }[] }[] })
            .course_modules ?? [];
        return {
          ...c,
          module_count: modules.length,
          lesson_count: modules.reduce((sum, m) => sum + (m.course_lessons?.length ?? 0), 0),
        };
      });
    },
  });
}

export type CourseDetail = Course & {
  course_modules: (CourseModule & { course_lessons: CourseLesson[] })[];
  quizzes: Quiz[];
};

export function useCourse(courseId: string | undefined) {
  return useQuery({
    queryKey: ["courses", courseId],
    queryFn: async (): Promise<CourseDetail | null> => {
      if (!courseId) return null;
      const { data, error } = await supabase
        .from("courses")
        .select("*, course_modules(*, course_lessons(*)), quizzes(*)")
        .eq("id", courseId)
        .single();
      if (error) throw error;
      const course = data as unknown as CourseDetail;
      course.course_modules = [...course.course_modules]
        .sort((a, b) => a.order_index - b.order_index)
        .map((m) => ({
          ...m,
          course_lessons: [...m.course_lessons].sort((a, b) => a.order_index - b.order_index),
        }));
      return course;
    },
    enabled: !!courseId,
  });
}

export function useMyEnrollments() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["course_enrollments", user?.id],
    queryFn: async (): Promise<(CourseEnrollment & { courses: Course })[]> => {
      const { data, error } = await supabase
        .from("course_enrollments")
        .select("*, courses(*)")
        .order("enrolled_at", { ascending: false });
      if (error) throw error;
      return data as unknown as (CourseEnrollment & { courses: Course })[];
    },
    enabled: !!user,
  });
}

export function useEnrollment(courseId: string | undefined) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["course_enrollments", user?.id, courseId],
    queryFn: async (): Promise<CourseEnrollment | null> => {
      if (!user || !courseId) return null;
      const { data, error } = await supabase
        .from("course_enrollments")
        .select("*")
        .eq("course_id", courseId)
        .eq("user_id", user.id)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!user && !!courseId,
  });
}

export function useEnrollInCourse() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (courseId: string) => {
      if (!user) throw new Error("Sign in to enroll.");
      const { data, error } = await supabase
        .from("course_enrollments")
        .insert({ user_id: user.id, course_id: courseId })
        .select("*")
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["course_enrollments"] });
    },
  });
}

interface UpdateProgressInput {
  courseId: string;
  progressPercentage: number;
  status: "enrolled" | "in_progress" | "completed";
}

export function useUpdateCourseProgress() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ courseId, progressPercentage, status }: UpdateProgressInput) => {
      if (!user) throw new Error("Sign in required.");
      const { data, error } = await supabase
        .from("course_enrollments")
        .update({
          progress_percentage: progressPercentage,
          status,
          completed_at: status === "completed" ? new Date().toISOString() : null,
        })
        .eq("course_id", courseId)
        .eq("user_id", user.id)
        .select("*")
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["course_enrollments"] }),
  });
}

/** Which lessons (by lesson id) the current user has completed, across all courses. */
export function useLessonCompletions() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["lesson_completions", user?.id],
    queryFn: async (): Promise<LessonCompletion[]> => {
      const { data, error } = await supabase.from("lesson_completions").select("*");
      if (error) throw error;
      return data ?? [];
    },
    enabled: !!user,
  });
}

export function useCompleteLesson() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (lessonId: string) => {
      if (!user) throw new Error("Sign in required.");
      const { error } = await supabase
        .from("lesson_completions")
        .upsert({ user_id: user.id, lesson_id: lessonId }, { onConflict: "user_id,lesson_id" });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lesson_completions"] });
      queryClient.invalidateQueries({ queryKey: ["course_enrollments"] });
    },
  });
}

interface QuizSubmission {
  quizId: string;
  courseId: string;
  scorePercentage: number;
  passed: boolean;
}

/**
 * Quiz attempts aren't persisted as their own table in the current schema —
 * a pass simply advances the enrollment to `completed` (course_enrollments is
 * the source of truth quizzed against by issue_course_certificate()).
 */
export function useSubmitQuiz() {
  const updateProgress = useUpdateCourseProgress();
  return useMutation({
    mutationFn: async ({ courseId, passed }: QuizSubmission) => {
      if (!passed) return;
      await updateProgress.mutateAsync({ courseId, progressPercentage: 100, status: "completed" });
    },
  });
}

export function useAdminCourses() {
  return useQuery({
    queryKey: ["admin", "courses"],
    queryFn: async (): Promise<Course[]> => {
      const { data, error } = await supabase
        .from("courses")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useCreateCourse() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      title: string;
      description: string;
      pass_mark_percentage: number;
    }) => {
      const { data, error } = await supabase
        .from("courses")
        .insert({ ...input, created_by: user?.id })
        .select("*")
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["courses"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "courses"] });
    },
  });
}

export function useUpdateCourse() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...patch }: Partial<Course> & { id: string }) => {
      const { data, error } = await supabase
        .from("courses")
        .update(patch)
        .eq("id", id)
        .select("*")
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["courses"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "courses"] });
    },
  });
}

export function useCreateModule() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { course_id: string; title: string; order_index: number }) => {
      const { data, error } = await supabase
        .from("course_modules")
        .insert(input)
        .select("*")
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["courses"] }),
  });
}

export function useDeleteModule() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("course_modules").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["courses"] }),
  });
}

export function useCreateLesson() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      module_id: string;
      title: string;
      content_type: CourseLesson["content_type"];
      content_body?: string;
      media_url?: string;
      order_index: number;
    }) => {
      const { data, error } = await supabase
        .from("course_lessons")
        .insert(input)
        .select("*")
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["courses"] }),
  });
}

export function useUpdateLesson() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...patch }: Partial<CourseLesson> & { id: string }) => {
      const { error } = await supabase.from("course_lessons").update(patch).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["courses"] }),
  });
}

export function useDeleteLesson() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("course_lessons").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["courses"] }),
  });
}

export function useUpsertQuiz() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      id?: string;
      course_id: string;
      title: string;
      pass_mark: number;
      questions_json: unknown;
    }) => {
      if (input.id) {
        const { error } = await supabase
          .from("quizzes")
          .update({
            title: input.title,
            pass_mark: input.pass_mark,
            questions_json: input.questions_json as never,
          })
          .eq("id", input.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("quizzes").insert({
          course_id: input.course_id,
          title: input.title,
          pass_mark: input.pass_mark,
          questions_json: input.questions_json as never,
        });
        if (error) throw error;
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["courses"] }),
  });
}

export function useDeleteCourse() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("courses").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["courses"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "courses"] });
    },
  });
}
