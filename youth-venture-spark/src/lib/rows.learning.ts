// Row/insert/update aliases for Andrew's track — Learn, Attend, Certify,
// Measure. Regenerate rather than hand-edit when the schema changes (see
// database.types.ts header). See rows.ts for the frozen barrel this feeds.
import type { Database } from "@/lib/database.types";

type Tables = Database["public"]["Tables"];
type Row<T extends keyof Tables> = Tables[T]["Row"];
type Insert<T extends keyof Tables> = Tables[T]["Insert"];

export interface CourseMaterial {
  id: string;
  title: string;
  file_url: string;
  file_size?: string | null;
  file_type?: string | null;
}

export type Course = Row<"courses"> & {
  materials?: CourseMaterial[] | null;
  certificate_fee_amount?: number | null;
};
export type CourseInsert = Insert<"courses">;

export type CourseModule = Row<"course_modules"> & {
  is_published?: boolean;
};

export interface BookPage {
  pageNumber: number;
  text: string;
  imageUrl?: string;
  title?: string;
}

export type LessonContentType = "video" | "reading" | "file" | "practical" | "assessment";
export type LessonSubmissionType = "text" | "link" | "file" | "any";

export type CourseLesson = Omit<Row<"course_lessons">, "content_type"> & {
  content_type: LessonContentType;
  submission_type?: LessonSubmissionType | null;
  submission_guidance?: string | null;
  is_published?: boolean;
  duration_seconds?: number;
  quiz_id?: string | null;
  extracted_pages?: BookPage[] | null;
};

export type Quiz = Row<"quizzes">;
export type CourseEnrollment = Row<"course_enrollments"> & {
  last_accessed_lecture_id?: string | null;
};
export type LessonCompletion = Row<"lesson_completions">;

export interface LessonFeedback {
  id: string;
  lesson_id: string;
  course_id: string;
  user_id: string;
  rating: number;
  comment?: string | null;
  created_at: string;
}

export interface LessonForumMessage {
  id: string;
  lesson_id: string;
  course_id: string;
  author_id: string;
  content: string;
  attachment_url?: string | null;
  parent_id?: string | null;
  is_hidden: boolean;
  created_at: string;
  profiles?: {
    full_name: string;
    avatar_url?: string | null;
  } | null;
}

export interface CertificatePayment {
  id: string;
  user_id: string;
  course_id: string;
  amount: number;
  currency: string;
  payment_method: string;
  reference?: string | null;
  status: string;
  created_at: string;
}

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
