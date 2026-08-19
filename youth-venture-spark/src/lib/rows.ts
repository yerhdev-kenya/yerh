// Convenience row/insert/update aliases over the generated schema so every
// hook and component imports the same names instead of reaching into
// Database["public"]["Tables"][...] inline. Keep this file additive only —
// it must always mirror supabase/migrations exactly, so regenerate rather
// than hand-edit when the schema changes (see database.types.ts header).
import type { Database } from "@/lib/database.types";

type Tables = Database["public"]["Tables"];
type Row<T extends keyof Tables> = Tables[T]["Row"];
type Insert<T extends keyof Tables> = Tables[T]["Insert"];
type Update<T extends keyof Tables> = Tables[T]["Update"];

export type Profile = Row<"profiles">;
export type ProfileUpdate = Update<"profiles">;
export type Role = Row<"roles">;
export type Permission = Row<"permissions">;

export type Course = Row<"courses">;
export type CourseInsert = Insert<"courses">;
export type CourseModule = Row<"course_modules">;
export type CourseLesson = Omit<Row<"course_lessons">, "content_type"> & {
  content_type: "video" | "reading" | "file";
};
export type Quiz = Row<"quizzes">;
export type CourseEnrollment = Row<"course_enrollments">;
export type LessonCompletion = Row<"lesson_completions">;

export type Venture = Row<"ventures">;
export type VentureInsert = Insert<"ventures">;
export type VentureUpdate = Update<"ventures">;
export type MarketplaceListing = Row<"marketplace_listings">;
export type MarketplaceListingInsert = Insert<"marketplace_listings">;
export type MarketplaceInquiry = Row<"marketplace_inquiries">;

export type EventRow = Row<"events">;
export type EventInsert = Insert<"events">;
export type EventRegistration = Row<"event_registrations">;
export type EventFeedback = Row<"event_feedback">;
export type EventResource = Row<"event_resources">;

export type MentorProfile = Row<"mentor_profiles">;
export type MentorProfileInsert = Insert<"mentor_profiles">;
export type MentorshipMatch = Row<"mentorship_matches">;
export type MentorshipSession = Row<"mentorship_sessions">;
export type IncubationProgram = Row<"incubation_programs">;
export type IncubationMilestone = Row<"incubation_milestones">;
export type IncubationSubmission = Row<"incubation_submissions">;

export type Forum = Row<"forums">;
export type ForumPost = Row<"forum_posts">;
export type ForumMember = Row<"forum_members">;
export type ModerationReport = Row<"moderation_reports">;
export type ModerationReportInsert = Insert<"moderation_reports">;
export type Connection = Row<"connections">;

export type ComplementorProfile = Row<"complementor_profiles">;
export type ComplementorProfileInsert = Insert<"complementor_profiles">;
export type Opportunity = Row<"opportunities">;
export type OpportunityInsert = Insert<"opportunities">;
export type OpportunityApplication = Row<"opportunity_applications">;

export type Resource = Row<"resources">;
export type SuccessStory = Row<"success_stories">;
export type BlogPost = Row<"blog_posts">;
export type BlogPostInsert = Insert<"blog_posts">;
export type BlogPostUpdate = Update<"blog_posts">;
export type RoleApplication = Row<"role_applications">;
export type RoleApplicationInsert = Insert<"role_applications">;
export type Testimonial = Row<"testimonials">;
export type TestimonialInsert = Insert<"testimonials">;
export type TestimonialUpdate = Update<"testimonials">;
export type Faq = Row<"faqs">;
export type Banner = Row<"banners">;
export type Announcement = Row<"announcements">;
export type SiteSetting = Row<"site_settings">;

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
export type AuditLog = Row<"audit_logs">;
export type Notification = Row<"notifications">;

export type ApprovalStatus = "pending" | "approved" | "rejected" | "revision_requested";
export type AdminListedUser =
  Database["public"]["Functions"]["admin_list_users"]["Returns"][number];
