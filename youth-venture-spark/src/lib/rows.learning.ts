// Row/insert/update aliases for Andrew's track — Learn, Attend, Certify,
// Measure. Regenerate rather than hand-edit when the schema changes (see
// database.types.ts header). See rows.ts for the frozen barrel this feeds.
import type { Database } from "@/lib/database.types";

type Tables = Database["public"]["Tables"];
type Row<T extends keyof Tables> = Tables[T]["Row"];
type Insert<T extends keyof Tables> = Tables[T]["Insert"];

export type Course = Row<"courses">;
export type CourseInsert = Insert<"courses">;
export type CourseModule = Row<"course_modules">;
/**
 * Lesson content types. `practical` and `assessment` are module-level
 * activities added by 20260901090000 — they gate lesson completion (and so
 * certificate eligibility) on a submission / passed attempt rather than a
 * self-tick. Interim columns (`submission_type`, `submission_guidance`) are
 * folded in here until database.types.ts is regenerated.
 */
export type LessonContentType = "video" | "reading" | "file" | "practical" | "assessment";
export type LessonSubmissionType = "text" | "link" | "file" | "any";

export type CourseLesson = Omit<Row<"course_lessons">, "content_type"> & {
  content_type: LessonContentType;
  submission_type?: LessonSubmissionType | null;
  submission_guidance?: string | null;
};

export type Quiz = Row<"quizzes">;
export type CourseEnrollment = Row<"course_enrollments">;
export type LessonCompletion = Row<"lesson_completions">;

export type EventRow = Row<"events">;
export type EventInsert = Insert<"events">;
export type EventRegistration = Row<"event_registrations">;
export type EventFeedback = Row<"event_feedback">;
export type EventResource = Row<"event_resources">;

export type Certificate = Omit<Row<"certificates">, "certificate_type"> & {
  certificate_type: "course" | "bootcamp" | "incubation";
};
export type CertificateVerification = Omit<
  Database["public"]["Views"]["certificate_verifications"]["Row"],
  "certificate_type"
> & {
  certificate_number: string;
  certificate_type: "course" | "bootcamp" | "incubation";
  recipient_name: string;
  issued_at: string;
};
export type CertificateTemplate = Row<"certificate_templates">;

export type MeRecord = Row<"me_records">;
export type MeRecordInsert = Insert<"me_records">;
