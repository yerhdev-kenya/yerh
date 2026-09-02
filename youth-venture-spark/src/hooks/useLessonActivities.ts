/**
 * Module-level practical + assessment lessons (migration 20260901090000).
 *
 * These sit alongside the course-level final quiz in useCourses.ts: a
 * practical lesson is completed by submitting evidence, an assessment lesson
 * by passing a short module quiz. Both write `lesson_completions` server-side,
 * which is what feeds progress and certificate eligibility.
 *
 * Everything goes through `dbUntyped` for the same reason the course quiz
 * hooks do — these tables/RPCs are not in database.types.ts yet.
 */
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/app/auth-context";
import { dbUntyped } from "@/lib/types/learning";
import type {
  LessonAssessment,
  LessonAssessmentAttempt,
  LessonAssessmentForAttempt,
  LessonAssessmentResult,
  LessonAssessmentSummary,
  LessonSubmission,
} from "@/lib/types/learning";
import type { QuizQuestionDraft } from "@/lib/types/learning";

/* -------------------------------------------------------------------------- */
/*  Authoring (admin / course owner)                                           */
/* -------------------------------------------------------------------------- */

/** The full assessment definition, answer key included. RLS: author or admin. */
export function useLessonAssessment(lessonId: string | undefined) {
  return useQuery({
    queryKey: ["lesson_assessments", lessonId],
    queryFn: async (): Promise<LessonAssessment | null> => {
      if (!lessonId) return null;
      const { data, error } = await dbUntyped
        .from("lesson_assessments")
        .select("*")
        .eq("lesson_id", lessonId)
        .maybeSingle();
      if (error) throw error;
      return (data as LessonAssessment | null) ?? null;
    },
    enabled: !!lessonId,
  });
}

export function useSaveLessonAssessment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      lesson_id: string;
      title: string;
      questions_json: QuizQuestionDraft[];
      pass_mark: number;
      max_attempts: number | null;
    }) => {
      const { error } = await dbUntyped
        .from("lesson_assessments")
        .upsert(input, { onConflict: "lesson_id" });
      if (error) throw error;
    },
    onSuccess: (_data, input) => {
      queryClient.invalidateQueries({ queryKey: ["lesson_assessments", input.lesson_id] });
      queryClient.invalidateQueries({ queryKey: ["lesson_assessment_summary"] });
    },
  });
}

/* -------------------------------------------------------------------------- */
/*  Learner reads                                                              */
/* -------------------------------------------------------------------------- */

/** Answer-free summaries for every assessment lesson in a course. */
export function useCourseAssessmentSummaries(courseId: string | undefined) {
  return useQuery({
    queryKey: ["lesson_assessment_summary", courseId],
    queryFn: async (): Promise<LessonAssessmentSummary[]> => {
      if (!courseId) return [];
      const { data, error } = await dbUntyped
        .from("lesson_assessment_summary")
        .select("*")
        .eq("course_id", courseId);
      if (error) throw error;
      return (data ?? []) as LessonAssessmentSummary[];
    },
    enabled: !!courseId,
  });
}

/** The current user's practical submissions for a course. */
export function useMyLessonSubmissions(courseId: string | undefined) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["lesson_submissions", courseId, user?.id],
    queryFn: async (): Promise<LessonSubmission[]> => {
      if (!courseId) return [];
      const { data, error } = await dbUntyped
        .from("lesson_submissions")
        .select("*")
        .eq("course_id", courseId);
      if (error) throw error;
      return (data ?? []) as LessonSubmission[];
    },
    enabled: !!courseId && !!user,
  });
}

/** The current user's module assessment attempts for a course. */
export function useMyLessonAttempts(courseId: string | undefined) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["lesson_assessment_attempts", courseId, user?.id],
    queryFn: async (): Promise<LessonAssessmentAttempt[]> => {
      if (!courseId) return [];
      const { data, error } = await dbUntyped
        .from("lesson_assessment_attempts")
        .select("*")
        .eq("course_id", courseId)
        .order("attempt_no", { ascending: true });
      if (error) throw error;
      return (data ?? []) as LessonAssessmentAttempt[];
    },
    enabled: !!courseId && !!user,
  });
}

/** Questions for an attempt — the answer key never leaves the database. */
export function useLessonAssessmentForAttempt(lessonId: string | undefined, enabled = true) {
  return useQuery({
    queryKey: ["lesson_assessment_attempt_view", lessonId],
    queryFn: async (): Promise<LessonAssessmentForAttempt | null> => {
      if (!lessonId) return null;
      const { data, error } = await dbUntyped.rpc("get_lesson_assessment", {
        p_lesson_id: lessonId,
      });
      if (error) throw error;
      return (data as LessonAssessmentForAttempt | null) ?? null;
    },
    enabled: !!lessonId && enabled,
  });
}

/* -------------------------------------------------------------------------- */
/*  Learner writes                                                             */
/* -------------------------------------------------------------------------- */

export function useSubmitLessonPractical() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { lessonId: string; text?: string | null; url?: string | null }) => {
      const { data, error } = await dbUntyped.rpc("submit_lesson_practical", {
        p_lesson_id: input.lessonId,
        p_text: input.text ?? null,
        p_url: input.url ?? null,
      });
      if (error) throw error;
      return data as LessonSubmission;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lesson_submissions"] });
      queryClient.invalidateQueries({ queryKey: ["lesson_completions"] });
      queryClient.invalidateQueries({ queryKey: ["course_enrollments"] });
    },
  });
}

export function useSubmitLessonAssessment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { lessonId: string; answers: (number | null)[] }) => {
      const { data, error } = await dbUntyped.rpc("submit_lesson_assessment", {
        p_lesson_id: input.lessonId,
        p_answers: input.answers,
      });
      if (error) throw error;
      const rows = (data ?? []) as LessonAssessmentResult[];
      return Array.isArray(rows) ? rows[0] : (data as LessonAssessmentResult);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lesson_assessment_attempts"] });
      queryClient.invalidateQueries({ queryKey: ["lesson_completions"] });
      queryClient.invalidateQueries({ queryKey: ["course_enrollments"] });
    },
  });
}
