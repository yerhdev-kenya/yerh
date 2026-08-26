/**
 * INTERIM types for the J1 learning schema — delete this file once
 * database.types.ts is regenerated.
 *
 * Per the delivery-plan file contract, `database.types.ts` and `rows.ts` are
 * frozen and regenerated only by Stephen on the integration branch, after both
 * tracks' migrations are applied. Until then each developer "types new tables
 * in their own interim file" — this is Andrew's.
 *
 * Everything here mirrors:
 *   supabase/migrations/20260820090000_assessment_integrity.sql
 *   supabase/migrations/20260820091000_course_metadata.sql
 *
 * Once the generated types catch up: delete this file, fold `CourseMeta` into
 * the generated `Course`, and re-export `QuizAttempt` from rows.ts.
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Course } from "@/lib/rows";
import { supabase } from "@/lib/client";

/**
 * Untyped view of the same client, for the schema objects the generated types
 * do not know about yet: the `quiz_attempts` table, the `course_quiz_summary`
 * view, and the `get_quiz_for_attempt` / `submit_quiz_attempt` RPCs.
 *
 * Identical client at runtime — this only loosens compile-time checking, and
 * the interfaces below supply the real shape at each call site. Delete along
 * with the rest of this file once database.types.ts is regenerated, and the
 * calls go back to plain `supabase`.
 */
export const dbUntyped = supabase as unknown as SupabaseClient;

/** Columns added to `courses` by 20260820090000 + 20260820091000. */
export interface CourseMeta {
  summary: string | null;
  category: string | null;
  level: CourseLevel | null;
  estimated_minutes: number | null;
  instructor_name: string | null;
  instructor_title: string | null;
  learning_outcomes: string[];
  prerequisites: string | null;
  /** NULL = unlimited attempts. */
  max_quiz_attempts: number | null;
}

export type CourseLevel = "beginner" | "intermediate" | "advanced";

export const COURSE_LEVELS: { value: CourseLevel; label: string }[] = [
  { value: "beginner", label: "Beginner" },
  { value: "intermediate", label: "Intermediate" },
  { value: "advanced", label: "Advanced" },
];

/** A `courses` row including the new metadata columns. */
export type CourseWithMeta = Course & CourseMeta;

/** `public.quiz_attempts` — written only by submit_quiz_attempt(). */
export interface QuizAttempt {
  id: string;
  quiz_id: string;
  course_id: string;
  user_id: string;
  attempt_no: number;
  score_percentage: number;
  passed: boolean;
  answers: unknown;
  submitted_at: string;
}

/** `public.course_quiz_summary` — answer-free, safe for learners. */
export interface CourseQuizSummary {
  quiz_id: string;
  course_id: string;
  title: string;
  pass_mark: number;
  question_count: number;
  max_quiz_attempts: number | null;
}

/** A single question as served by get_quiz_for_attempt() — no `answer` key. */
export interface QuizQuestionForAttempt {
  question: string;
  options: string[];
}

/** Return shape of get_quiz_for_attempt(). Null when the course has no quiz. */
export interface QuizForAttempt {
  quiz_id: string;
  title: string;
  pass_mark: number;
  questions: QuizQuestionForAttempt[];
}

/** Return shape of submit_quiz_attempt(). */
export interface QuizAttemptResult {
  attempt_no: number;
  score_percentage: number;
  passed: boolean;
  /** NULL when the course sets no attempt cap. */
  attempts_remaining: number | null;
}

/**
 * The authoring shape of a question, including the correct-answer index.
 * Only ever handled inside the admin course editor — RLS keeps the raw
 * `quizzes` row away from learners entirely.
 */
export interface QuizQuestionDraft {
  question: string;
  options: string[];
  answer: number;
}

/** Human-readable course duration, e.g. 240 → "4h", 90 → "1h 30m". */
export function formatDuration(minutes: number | null | undefined): string | null {
  if (!minutes || minutes <= 0) return null;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (!hours) return `${mins}m`;
  return mins ? `${hours}h ${mins}m` : `${hours}h`;
}
