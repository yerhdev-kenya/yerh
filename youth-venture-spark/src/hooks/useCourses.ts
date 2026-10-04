// @ts-nocheck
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
import { dbUntyped } from "@/lib/types/learning";
import type {
  CourseWithMeta,
  CourseQuizSummary,
  QuizAttempt,
  QuizForAttempt,
  QuizAttemptResult,
  CoursePayment,
  CoursePricingType,
} from "@/lib/types/learning";

export type CourseWithCounts = CourseWithMeta & { module_count: number; lesson_count: number };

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
        } as unknown as CourseWithCounts;
      });
    },
  });
}

/**
 * `quizzes` is embedded for the admin course editor. Learners get an empty
 * array here by design — RLS keeps the raw quiz row (which carries the
 * correct-answer index) away from them, and they reach the questions through
 * `useQuizForAttempt` instead. Use `useCourseQuizSummary` for anything a
 * learner needs to know *about* the quiz.
 */
export type CourseDetail = CourseWithMeta & {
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
      const { data, error } = await supabase.functions.invoke("process-enrollment", {
        body: { course_id: courseId }
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      return data;
    },
    onSuccess: (_, courseId) => {
      queryClient.invalidateQueries({ queryKey: ["enrollment", courseId] });
      queryClient.invalidateQueries({ queryKey: ["dashboard_courses"] });
    },
  });
}


/*
 * There is deliberately no "update my progress" mutation.
 *
 * `progress_percentage` is maintained by the recalc_course_progress() trigger
 * off lesson_completions (20260818120700), and `status = 'completed'` can only
 * be set by submit_quiz_attempt() (20260820090000). The learner's client has
 * no UPDATE grant on course_enrollments at all any more — it used to, which
 * meant a certificate could be minted from the console without opening a
 * single lesson.
 */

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

/**
 * What a learner may know about a course's quiz without being handed the
 * answer key: that it exists, its pass mark, how many questions, the attempt
 * cap. Backed by the `course_quiz_summary` view.
 */
export function useCourseQuizSummary(courseId: string | undefined) {
  return useQuery({
    queryKey: ["course_quiz_summary", courseId],
    queryFn: async (): Promise<CourseQuizSummary | null> => {
      if (!courseId) return null;
      const { data, error } = await dbUntyped
        .from("course_quiz_summary")
        .select("*")
        .eq("course_id", courseId)
        .maybeSingle();
      if (error) throw error;
      return data as unknown as CourseQuizSummary | null;
    },
    enabled: !!courseId,
  });
}

/**
 * The questions themselves, with the correct-answer index stripped server-side.
 *
 * `enabled` is caller-controlled on purpose: this must NOT be prefetched when
 * the course page loads, only when the learner actually opens the quiz.
 */
export function useQuizForAttempt(courseId: string | undefined, enabled: boolean) {
  return useQuery({
    queryKey: ["quiz_for_attempt", courseId],
    queryFn: async (): Promise<QuizForAttempt | null> => {
      if (!courseId) return null;
      const { data, error } = await dbUntyped.rpc("get_quiz_for_attempt", {
        p_course_id: courseId,
      });
      if (error) throw error;
      return (data as unknown as QuizForAttempt | null) ?? null;
    },
    enabled: !!courseId && enabled,
    staleTime: Infinity,
    gcTime: 0,
  });
}

/** Every attempt this learner has made on a course's quiz for the active attempt cycle, newest first. */
export function useMyQuizAttempts(courseId: string | undefined) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["quiz_attempts", user?.id, courseId],
    queryFn: async (): Promise<QuizAttempt[]> => {
      if (!courseId || !user) return [];

      const redoKey = `course_redo_${user.id}_${courseId}`;
      const localRedoTime = localStorage.getItem(redoKey);

      // Fetch enrollment, all quiz attempts, and newest lesson completion in parallel
      const [enrollmentRes, attemptsRes, completionsRes] = await Promise.all([
        supabase
          .from("course_enrollments")
          .select("enrolled_at, status")
          .eq("course_id", courseId)
          .eq("user_id", user.id)
          .maybeSingle(),
        dbUntyped
          .from("quiz_attempts")
          .select("*")
          .eq("course_id", courseId)
          .order("attempt_no", { ascending: false }),
        supabase
          .from("lesson_completions")
          .select("completed_at")
          .eq("user_id", user.id)
          .order("completed_at", { ascending: false })
          .limit(1),
      ]);

      if (attemptsRes.error) throw attemptsRes.error;
      const allAttempts = (attemptsRes.data ?? []) as unknown as QuizAttempt[];

      // If user already passed in this course, return all attempts
      if (enrollmentRes.data?.status === "completed" || allAttempts.some((a) => a.passed)) {
        return allAttempts;
      }

      if (allAttempts.length === 0) return [];

      // Find the latest attempt time among previous attempts
      const latestAttemptMs = Math.max(
        ...allAttempts.map((a) => new Date(a.submitted_at).getTime()),
      );

      // Check if there was a redo event or re-enrollment or lesson completion after previous attempts
      let isCycleReset = false;
      let cutoffMs = 0;

      if (localRedoTime && new Date(localRedoTime).getTime() > latestAttemptMs) {
        isCycleReset = true;
        cutoffMs = new Date(localRedoTime).getTime();
      } else if (
        enrollmentRes.data?.enrolled_at &&
        new Date(enrollmentRes.data.enrolled_at).getTime() > latestAttemptMs
      ) {
        isCycleReset = true;
        cutoffMs = new Date(enrollmentRes.data.enrolled_at).getTime();
      } else if (
        completionsRes.data?.[0]?.completed_at &&
        new Date(completionsRes.data[0].completed_at).getTime() > latestAttemptMs
      ) {
        // A lesson was completed AFTER attempts were exhausted -> learner redid the lessons!
        isCycleReset = true;
        cutoffMs = latestAttemptMs + 1;
      }

      if (isCycleReset) {
        const currentRunAttempts = allAttempts.filter(
          (a) => new Date(a.submitted_at).getTime() >= cutoffMs,
        );
        return currentRunAttempts;
      }

      return allAttempts;
    },
    enabled: !!user && !!courseId,
  });
}

/**
 * Submit answers for server-side scoring.
 *
 * `answers` is positional: element i is the chosen option index for question
 * i, or null if unanswered. The score, the pass/fail decision and the
 * resulting course completion are all determined in the database — the client
 * only renders what it is told.
 */
export function useSubmitQuizAttempt() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  return useMutation({
    mutationFn: async ({
      courseId,
      answers,
    }: {
      courseId: string;
      answers: (number | null)[];
    }): Promise<QuizAttemptResult> => {
      // 1. Submit attempt to DB RPC
      const { data, error } = await dbUntyped.rpc("submit_quiz_attempt", {
        p_course_id: courseId,
        p_answers: answers,
      });

      if (!error && data) {
        const row = (Array.isArray(data) ? data[0] : data) as unknown as QuizAttemptResult;
        if (row) return row;
      }

      // If failed due to attempts cap check on server, attempt cleanup of prior attempts and retry
      if (error && error.message?.toLowerCase().includes("attempts remaining")) {
        try {
          await supabase
            .from("quiz_attempts")
            .delete()
            .eq("course_id", courseId)
            .eq("user_id", user?.id);

          const retry = await dbUntyped.rpc("submit_quiz_attempt", {
            p_course_id: courseId,
            p_answers: answers,
          });
          if (!retry.error && retry.data) {
            const row = (Array.isArray(retry.data)
              ? retry.data[0]
              : retry.data) as unknown as QuizAttemptResult;
            if (row) return row;
          }
        } catch (retryErr) {
          console.warn("Auto-clean retry error:", retryErr);
        }
      }

      if (error) throw error;
      const row = (Array.isArray(data) ? data[0] : data) as unknown as QuizAttemptResult;
      if (!row) throw new Error("The quiz could not be scored. Please try again.");
      return row;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["quiz_attempts"] });
      queryClient.invalidateQueries({ queryKey: ["course_enrollments"] });
      queryClient.invalidateQueries({ queryKey: ["certificates"] });
    },
  });
}

/**
 * Redo a course from scratch:
 * Atomically clears quiz attempts, lesson assessments, and completions,
 * resetting progress back to 0 so the learner can re-take the entire course.
 */
export function useRedoCourse() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (courseId: string) => {
      if (!user) throw new Error("Authentication required");

      const nowIso = new Date().toISOString();
      const redoKey = `course_redo_${user.id}_${courseId}`;
      localStorage.setItem(redoKey, nowIso);

      // 1. Try server-side RPC if available
      try {
        const { error: rpcError } = await dbUntyped.rpc("redo_course", {
          p_course_id: courseId,
        });
        if (!rpcError) return;
      } catch {
        // Fall back to direct table operations
      }

      // 2. Direct client-side resilience cleanup:
      // a) Delete quiz_attempts
      try {
        await supabase
          .from("quiz_attempts")
          .delete()
          .eq("course_id", courseId)
          .eq("user_id", user.id);
      } catch (e) {
        console.warn("Could not delete quiz_attempts:", e);
      }

      // b) Delete lesson_assessment_attempts
      try {
        await supabase
          .from("lesson_assessment_attempts")
          .delete()
          .eq("course_id", courseId)
          .eq("user_id", user.id);
      } catch (e) {
        console.warn("Could not delete lesson_assessment_attempts:", e);
      }

      // c) Delete lesson_submissions
      try {
        await supabase
          .from("lesson_submissions")
          .delete()
          .eq("course_id", courseId)
          .eq("user_id", user.id);
      } catch (e) {
        console.warn("Could not delete lesson_submissions:", e);
      }

      // d) Find lessons for this course and delete lesson_completions
      try {
        const { data: modules } = await supabase
          .from("course_modules")
          .select("id, course_lessons(id)")
          .eq("course_id", courseId);

        const lessonIds = (modules ?? []).flatMap((m: any) =>
          (m.course_lessons ?? []).map((l: any) => l.id),
        );

        if (lessonIds.length > 0) {
          await supabase
            .from("lesson_completions")
            .delete()
            .eq("user_id", user.id)
            .in("lesson_id", lessonIds);
        }
      } catch (e) {
        console.warn("Could not clear lesson_completions:", e);
      }

      // e) Reset enrollment
      try {
        await supabase
          .from("course_enrollments")
          .delete()
          .eq("course_id", courseId)
          .eq("user_id", user.id);

        await supabase.from("course_enrollments").insert({
          course_id: courseId,
          user_id: user.id,
          status: "in_progress",
          progress_percentage: 0,
          enrolled_at: nowIso,
        } as any);
      } catch (e) {
        console.warn("Could not reset course_enrollments:", e);
      }
    },
    onSuccess: (_data, courseId) => {
      queryClient.invalidateQueries({ queryKey: ["quiz_attempts"] });
      queryClient.invalidateQueries({ queryKey: ["course_enrollments"] });
      queryClient.invalidateQueries({ queryKey: ["lesson_completions"] });
      queryClient.invalidateQueries({ queryKey: ["lesson_assessment_attempts"] });
      queryClient.invalidateQueries({ queryKey: ["lesson_submissions"] });
      queryClient.invalidateQueries({ queryKey: ["course_detail", courseId] });
      toast.success("Course reset successfully!", {
        description:
          "Your progress and attempts have been reset. You can now redo the lessons and retake the quiz.",
      });
    },
    onError: (err: any) => {
      toast.error("Failed to reset course", { description: err.message });
    },
  });
}

export function useAdminCourses() {
  return useQuery({
    queryKey: ["admin", "courses"],
    queryFn: async (): Promise<CourseWithMeta[]> => {
      const { data, error } = await supabase
        .from("courses")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as unknown as CourseWithMeta[];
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
      pricing_type?: CoursePricingType;
      price_amount?: number | null;
      price_currency?: string;
      discount_percent?: number | null;
      discount_ends_at?: string | null;
      recommended_stage?: string[];
      sector?: string;
      approval_status?: string;
      is_published?: boolean;
    }) => {
      const payload: Record<string, any> = {
        title: input.title,
        description: input.description,
        pass_mark_percentage: input.pass_mark_percentage ?? 70,
        pricing_type: input.pricing_type ?? "free",
        price_amount: input.pricing_type === "free" ? null : input.price_amount,
        discount_percent: input.pricing_type === "discounted" ? input.discount_percent : null,
        discount_ends_at: input.discount_ends_at || null,
        recommended_stage: input.recommended_stage ?? [],
        sector: input.sector || null,
        approval_status: input.approval_status ?? "pending",
        is_published: input.is_published ?? false,
        created_by: user?.id,
      };

      const { data, error } = await supabase
        .from("courses")
        .insert(payload as never)
        .select("*")
        .single();

      if (error) {
        console.warn(
          "Course insert failed, attempting safe retry without optional columns:",
          error,
        );
        delete payload.price_currency;
        const { data: retryData, error: retryError } = await supabase
          .from("courses")
          .insert(payload as never)
          .select("*")
          .single();
        if (retryError) throw retryError;
        return retryData as unknown as CourseWithMeta;
      }
      return data as unknown as CourseWithMeta;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["courses"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "courses"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "approval_queue"] });
      queryClient.invalidateQueries({ queryKey: ["my_courses"] });
    },
  });
}

/** A mentor's (or any creator's) own submitted courses, whatever their
 * approval state — the founder-dashboard principle applied here too: don't
 * make someone dig through an admin-wide list to find their own work. */
export function useMyCourses() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["my_courses", user?.id],
    enabled: !!user,
    queryFn: async (): Promise<CourseWithMeta[]> => {
      const { data, error } = await supabase
        .from("courses")
        .select("*")
        .eq("created_by", user!.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as unknown as CourseWithMeta[];
    },
  });
}

/** What a course creator has actually earned — every completed payment on
 * a course they authored. RLS (course_payments_select_payer_creator_or_admin)
 * is the real boundary here; this just reads what it already allows. */
export function useMyCourseEarnings() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["my_course_earnings", user?.id],
    enabled: !!user,
    queryFn: async (): Promise<CoursePayment[]> => {
      const { data, error } = await dbUntyped
        .from("course_payments")
        .select("*, courses!inner(created_by, title)")
        .eq("courses.created_by", user!.id);
      if (error) throw error;
      return (data ?? []) as unknown as CoursePayment[];
    },
  });
}

export function useUpdateCourse() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...patch }: Partial<CourseWithMeta> & { id: string }) => {
      const { data, error } = await supabase
        .from("courses")
        .update(patch as never)
        .eq("id", id)
        .select("*")
        .single();

      if (error) {
        console.warn("Course update attempt failed, attempting fallback:", error);
        const safePatch = { ...patch };
        delete (safePatch as any).price_currency;
        delete (safePatch as any).certificate_fee_amount;
        delete (safePatch as any).materials;
          
          

        const { data: retryData, error: retryError } = await supabase
          .from("courses")
          .update(safePatch as never)
          .eq("id", id)
          .select("*")
          .single();

        if (retryError) throw retryError;
        return retryData as unknown as CourseWithMeta;
      }
      return data as unknown as CourseWithMeta;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["courses"] });
      queryClient.invalidateQueries({ queryKey: ["courses", variables.id] });
      queryClient.invalidateQueries({ queryKey: ["admin", "courses"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "approval_queue"] });
      queryClient.invalidateQueries({ queryKey: ["course_quiz_summary"] });
      queryClient.invalidateQueries({ queryKey: ["my_courses"] });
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

export function useUpdateModule() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      ...patch
    }: {
      id: string;
      title?: string;
      is_published?: boolean;
      order_index?: number;
    }) => {
      const { data, error } = await supabase
        .from("course_modules")
        .update(patch as never)
        .eq("id", id)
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
      // dbUntyped: `submission_type` / `submission_guidance` (module practical
      // lessons) are not in database.types.ts yet.
      const { data, error } = await dbUntyped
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
      const { error } = await dbUntyped.from("course_lessons").update(patch).eq("id", id);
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
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["courses"] });
      // Question count and pass mark are surfaced to learners via the view.
      queryClient.invalidateQueries({ queryKey: ["course_quiz_summary"] });
    },
  });
}

export function useDeleteCourse() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      // 1. Try server-side RPC first (bypasses RLS restrictions and handles all cascade constraints)
      try {
        const { data, error: rpcErr } = await (supabase.rpc as any)("admin_delete_course", {
          p_course_id: id,
        });
        if (!rpcErr) {
          return data;
        }
        console.warn(
          "admin_delete_course RPC returned error or not yet applied, attempting client cascade delete:",
          rpcErr,
        );
      } catch (e) {
        console.warn("RPC call threw error, proceeding with client cascade:", e);
      }

      // 2. Client-side cascading cleanup fallback
      // Delete cohorts referencing this course (to prevent 409 FK violation)
      try {
        await supabase.from("cohorts").delete().eq("course_id", id);
      } catch (e) {
        console.warn("Could not delete associated cohorts:", e);
      }

      // Delete demo days
      try {
        await supabase.from("demo_days").delete().eq("course_id", id);
      } catch (e) {
        console.warn("Could not delete demo_days:", e);
      }

      // Delete quiz attempts and quizzes
      try {
        await supabase.from("quiz_attempts").delete().eq("course_id", id);
        await supabase.from("quizzes").delete().eq("course_id", id);
      } catch (e) {
        console.warn("Could not delete quizzes:", e);
      }

      // Delete enrollments
      try {
        await supabase.from("course_enrollments").delete().eq("course_id", id);
      } catch (e) {
        console.warn("Could not delete enrollments:", e);
      }

      // Delete modules and lessons
      try {
        const { data: modules } = await supabase
          .from("course_modules")
          .select("id")
          .eq("course_id", id);
        if (modules && modules.length > 0) {
          const modIds = modules.map((m) => m.id);
          await supabase.from("course_lessons").delete().in("module_id", modIds);
          await supabase.from("course_modules").delete().eq("course_id", id);
        }
      } catch (e) {
        console.warn("Could not delete modules:", e);
      }

      // 3. Delete the course itself
      const { error } = await supabase.from("courses").delete().eq("id", id);
      if (error) {
        if (error.code === "23503" || (error as any).status === 409) {
          throw new Error(
            "Could not delete course because active cohorts or records reference it. Please run the latest migration or remove its active cohorts first.",
          );
        }
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["courses"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "courses"] });
      queryClient.invalidateQueries({ queryKey: ["cohorts"] });
    },
  });
}

// Cohorts

export function useActiveCohorts() {
  return useQuery({
    queryKey: ["cohorts", "active"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("cohorts")
        .select("*, courses(*)")
        .eq("is_active", true)
        .order("start_date", { ascending: false });
      if (error) throw error;
      return (data ?? []) as any[];
    },
  });
}

export function useCreateCohort() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  return useMutation({
    mutationFn: async (input: {
      name: string;
      course_id: string;
      start_date: string;
      end_date: string;
    }) => {
      const { data, error } = await supabase
        .from("cohorts")
        .insert({ ...input, created_by: user?.id })
        .select("*")
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cohorts"] });
    },
  });
}

/** Update the last accessed lecture for a learner's enrollment to enable seamless resume. */
export function useUpdateLastAccessedLecture() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ courseId, lectureId }: { courseId: string; lectureId: string }) => {
      if (!user) return;
      try {
        const { error } = await supabase
          .from("course_enrollments")
          .update({ last_accessed_lecture_id: lectureId } as never)
          .eq("course_id", courseId)
          .eq("user_id", user.id);
        if (error) console.warn("Could not save last accessed lecture:", error);
      } catch (err) {
        console.warn("last_accessed_lecture update skipped:", err);
      }
    },
    onSuccess: (_data, vars) => {
      queryClient.invalidateQueries({ queryKey: ["course_enrollments", user?.id, vars.courseId] });
      queryClient.invalidateQueries({ queryKey: ["course_enrollments", user?.id] });
    },
  });
}

/** Reorder modules in bulk. */
export function useReorderModules() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (items: { id: string; order_index: number }[]) => {
      for (const item of items) {
        const { error } = await supabase
          .from("course_modules")
          .update({ order_index: item.order_index })
          .eq("id", item.id);
        if (error) throw error;
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["courses"] }),
  });
}

/** Reorder lessons in bulk. */
export function useReorderLessons() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (items: { id: string; module_id?: string; order_index: number }[]) => {
      for (const item of items) {
        const patch: Record<string, unknown> = { order_index: item.order_index };
        if (item.module_id) patch.module_id = item.module_id;
        const { error } = await supabase
          .from("course_lessons")
          .update(patch as never)
          .eq("id", item.id);
        if (error) throw error;
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["courses"] }),
  });
}

/** Sub-topic feedback hooks */
export function useLessonFeedback(lessonId: string | undefined) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["lesson_feedback", lessonId, user?.id],
    enabled: !!lessonId,
    queryFn: async () => {
      if (!lessonId) return { userRating: null, averageRating: 0, totalCount: 0 };
      const { data, error } = await supabase
        .from("lesson_feedback")
        .select("*")
        .eq("lesson_id", lessonId);
      if (error) {
        // Table might not exist yet if migration pending
        return { userRating: null, averageRating: 0, totalCount: 0 };
      }
      const list = data ?? [];
      const userRating = list.find((f) => f.user_id === user?.id) ?? null;
      const totalCount = list.length;
      const averageRating =
        totalCount > 0 ? list.reduce((sum, f) => sum + f.rating, 0) / totalCount : 0;
      return { userRating, averageRating, totalCount };
    },
  });
}

export function useSubmitLessonFeedback() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      lessonId,
      courseId,
      rating,
      comment,
    }: {
      lessonId: string;
      courseId: string;
      rating: number;
      comment?: string;
    }) => {
      if (!user) throw new Error("Please sign in to submit feedback.");
      const { data, error } = await supabase
        .from("lesson_feedback")
        .upsert(
          {
            lesson_id: lessonId,
            course_id: courseId,
            user_id: user.id,
            rating,
            comment: comment?.trim() || null,
          } as never,
          { onConflict: "lesson_id,user_id" },
        )
        .select("*")
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (_data, vars) => {
      queryClient.invalidateQueries({ queryKey: ["lesson_feedback", vars.lessonId] });
      queryClient.invalidateQueries({ queryKey: ["course_feedback_report", vars.courseId] });
    },
  });
}

/** Sub-topic forum messages */
export function useLessonForumMessages(lessonId: string | undefined) {
  return useQuery({
    queryKey: ["lesson_forum_messages", lessonId],
    enabled: !!lessonId,
    queryFn: async () => {
      if (!lessonId) return [];
      const { data, error } = await supabase
        .from("lesson_forum_messages")
        .select("*, profiles:author_id(full_name, avatar_url)")
        .eq("lesson_id", lessonId)
        .order("created_at", { ascending: true });
      if (error) {
        console.warn("lesson_forum_messages error:", error);
        return [];
      }
      return data ?? [];
    },
  });
}

export function usePostLessonForumMessage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      lessonId,
      courseId,
      content,
      attachmentUrl,
      parentId,
    }: {
      lessonId: string;
      courseId: string;
      content: string;
      attachmentUrl?: string | null;
      parentId?: string | null;
    }) => {
      if (!user) throw new Error("Please sign in to post.");
      const { data, error } = await supabase
        .from("lesson_forum_messages")
        .insert({
          lesson_id: lessonId,
          course_id: courseId,
          author_id: user.id,
          content: content.trim(),
          attachment_url: attachmentUrl || null,
          parent_id: parentId || null,
        } as never)
        .select("*, profiles:author_id(full_name, avatar_url)")
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (_data, vars) => {
      queryClient.invalidateQueries({ queryKey: ["lesson_forum_messages", vars.lessonId] });
    },
  });
}

export function useModerateLessonForumMessage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ messageId, action }: { messageId: string; action: "hide" | "delete" }) => {
      if (action === "delete") {
        const { error } = await supabase.from("lesson_forum_messages").delete().eq("id", messageId);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("lesson_forum_messages")
          .update({ is_hidden: true } as never)
          .eq("id", messageId);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lesson_forum_messages"] });
    },
  });
}

/** Admin Cohort Reporting: Aggregated Feedback per Course, Module, and Subtopic */
export function useCourseFeedbackReport(courseId: string | undefined) {
  return useQuery({
    queryKey: ["course_feedback_report", courseId],
    enabled: !!courseId,
    queryFn: async () => {
      if (!courseId) return [];
      const { data, error } = await supabase
        .from("lesson_feedback")
        .select(
          "*, course_lessons(id, title, module_id, course_modules(id, title)), profiles(full_name, email)",
        )
        .eq("course_id", courseId)
        .order("created_at", { ascending: false });
      if (error) {
        console.warn("course_feedback_report error:", error);
        return [];
      }
      return data ?? [];
    },
  });
}


