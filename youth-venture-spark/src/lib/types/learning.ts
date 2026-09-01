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

/**
 * Monetization columns added by 20260827083000_mentor_course_monetization and
 * extended by 20260831060000_course_pricing_tiers.
 *
 * A course is free, paid, or discounted. For a discounted course
 * `price_amount` is the strike-through list price and `discount_percent` is
 * taken off it; `effective_price` is computed in the database so the client
 * can never disagree with what is actually charged.
 */
export type CoursePricingType = "free" | "paid" | "discounted";

export interface CourseMonetization {
  pricing_type: CoursePricingType;
  price_amount: number | null;
  price_currency?: string;
  discount_percent?: number | null;
  discount_ends_at?: string | null;
  /** Generated in the database — read-only. */
  effective_price?: number | null;
  platform_fee_percent: number | null;
}

export const COURSE_PRICING_TYPES: { value: CoursePricingType; label: string; hint: string }[] = [
  { value: "free", label: "Free", hint: "Open to every learner, no payment needed." },
  { value: "paid", label: "Paid", hint: "Learners pay the full price to enrol." },
  {
    value: "discounted",
    label: "Discounted",
    hint: "Paid, but with a percentage off the list price for a period.",
  },
];

type PricingShape = Pick<
  CourseMonetization,
  "pricing_type" | "price_amount" | "price_currency" | "discount_percent" | "discount_ends_at"
>;

/** True when a discounted course's offer window is still open. */
export function isDiscountActive(course: Partial<PricingShape> | null | undefined): boolean {
  if (!course || course.pricing_type !== "discounted") return false;
  if (!course.discount_percent) return false;
  if (!course.discount_ends_at) return true;
  return new Date(course.discount_ends_at).getTime() > Date.now();
}

/** What the learner actually pays right now. 0 for free courses. */
export function courseEffectivePrice(course: Partial<PricingShape> | null | undefined): number {
  if (!course || course.pricing_type === "free" || !course.pricing_type) return 0;
  const list = Number(course.price_amount ?? 0);
  if (!isDiscountActive(course)) return list;
  return Math.round(list * (100 - Number(course.discount_percent))) / 100;
}

/**
 * Display strings for a course price: `now` is what to charge, `was` is the
 * strike-through list price when a discount is running.
 */
export function formatCoursePrice(course: Partial<PricingShape> | null | undefined): {
  now: string;
  was: string | null;
  isFree: boolean;
  discountLabel: string | null;
} {
  const currency = course?.price_currency ?? "KES";
  if (!course || course.pricing_type === "free" || !course.pricing_type) {
    return { now: "Free", was: null, isFree: true, discountLabel: null };
  }
  const price = courseEffectivePrice(course);
  const discounted = isDiscountActive(course);
  return {
    now: `${currency} ${price.toLocaleString()}`,
    was: discounted ? `${currency} ${Number(course.price_amount ?? 0).toLocaleString()}` : null,
    isFree: false,
    discountLabel: discounted ? `${Number(course.discount_percent)}% off` : null,
  };
}

export type CourseLevel = "beginner" | "intermediate" | "advanced";

export const COURSE_LEVELS: { value: CourseLevel; label: string }[] = [
  { value: "beginner", label: "Beginner" },
  { value: "intermediate", label: "Intermediate" },
  { value: "advanced", label: "Advanced" },
];

/** A `courses` row including the new metadata columns. */
export type CourseWithMeta = Course & CourseMeta & CourseMonetization;

/** `public.course_payments` - written only by record_course_payment(). */
export interface CoursePayment {
  id: string;
  course_id: string;
  payer_id: string | null;
  provider: "mpesa" | "card";
  provider_reference: string | null;
  amount: number;
  currency: string;
  platform_fee_percent_applied: number;
  platform_fee_amount: number;
  mentor_payout_amount: number;
  status: "pending" | "completed" | "failed" | "refunded";
  created_at: string;
  completed_at: string | null;
}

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

/* -------------------------------------------------------------------------- */
/*  Module-level activities (20260901090000)                                   */
/*                                                                             */
/*  A lesson may now be a `practical` (learner submits evidence of execution)  */
/*  or an `assessment` (short module quiz). Both gate lesson completion, and   */
/*  therefore feed course certificate eligibility, alongside the unchanged     */
/*  course-level final quiz.                                                   */
/* -------------------------------------------------------------------------- */

import type { LessonContentType, LessonSubmissionType } from "@/lib/rows";

export const LESSON_CONTENT_TYPES: {
  value: LessonContentType;
  label: string;
  hint: string;
}[] = [
  { value: "reading", label: "Reading", hint: "Written material the learner reads through." },
  { value: "video", label: "Video", hint: "An embedded video lesson." },
  { value: "file", label: "File", hint: "A downloadable resource." },
  {
    value: "practical",
    label: "Practical execution",
    hint: "The learner must submit proof of work before the lesson counts.",
  },
  {
    value: "assessment",
    label: "Assessment",
    hint: "A module-level quiz the learner must pass before moving on.",
  },
];

export const LESSON_SUBMISSION_TYPES: { value: LessonSubmissionType; label: string }[] = [
  { value: "any", label: "Write-up or link" },
  { value: "text", label: "Written response only" },
  { value: "link", label: "Link only" },
  { value: "file", label: "File upload only" },
];

/** Lesson types whose completion is earned, never self-ticked. */
export const GATED_LESSON_TYPES: LessonContentType[] = ["practical", "assessment"];

export function isGatedLesson(type: LessonContentType | null | undefined): boolean {
  return !!type && GATED_LESSON_TYPES.includes(type);
}

/** `public.lesson_assessments` — carries the answer key, admin/author only. */
export interface LessonAssessment {
  id: string;
  lesson_id: string;
  title: string;
  questions_json: QuizQuestionDraft[];
  pass_mark: number;
  max_attempts: number | null;
  created_at: string;
}

/** `public.lesson_assessment_summary` — answer-free, safe for learners. */
export interface LessonAssessmentSummary {
  lesson_id: string;
  course_id: string;
  title: string;
  pass_mark: number;
  max_attempts: number | null;
  question_count: number;
}

/** Return shape of get_lesson_assessment(). Null when none is authored yet. */
export interface LessonAssessmentForAttempt {
  lesson_id: string;
  title: string;
  pass_mark: number;
  max_attempts: number | null;
  questions: QuizQuestionForAttempt[];
}

/** Return shape of submit_lesson_assessment(). */
export interface LessonAssessmentResult {
  attempt_no: number;
  score_percentage: number;
  passed: boolean;
  attempts_remaining: number | null;
}

/** `public.lesson_assessment_attempts`. */
export interface LessonAssessmentAttempt {
  id: string;
  lesson_id: string;
  course_id: string;
  user_id: string;
  attempt_no: number;
  score_percentage: number;
  passed: boolean;
  submitted_at: string;
}

/** `public.lesson_submissions` — written only by submit_lesson_practical(). */
export interface LessonSubmission {
  id: string;
  lesson_id: string;
  user_id: string;
  course_id: string;
  submission_text: string | null;
  submission_url: string | null;
  submitted_at: string;
}
