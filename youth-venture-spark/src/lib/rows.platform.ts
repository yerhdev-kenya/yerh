// Row/insert/update aliases for Stephen's track — Platform, People,
// Ventures. Regenerate rather than hand-edit when the schema changes (see
// database.types.ts header). See rows.ts for the frozen barrel this feeds.
import type { Database } from "@/lib/database.types";

type Tables = Database["public"]["Tables"];
type Row<T extends keyof Tables> = Tables[T]["Row"];
type Insert<T extends keyof Tables> = Tables[T]["Insert"];
type Update<T extends keyof Tables> = Tables[T]["Update"];

export type Venture = Row<"ventures">;
export type VentureInsert = Insert<"ventures">;
export type VentureUpdate = Update<"ventures">;
export type MarketplaceListing = Row<"marketplace_listings">;
export type MarketplaceListingInsert = Insert<"marketplace_listings">;
export type MarketplaceInquiry = Row<"marketplace_inquiries">;

export type MentorProfile = Row<"mentor_profiles">;
export type MentorProfileInsert = Insert<"mentor_profiles">;
export type MentorshipMatch = Row<"mentorship_matches">;
export type MentorshipSession = Row<"mentorship_sessions">;
export type MentorshipDocument = Row<"mentorship_documents">;
export type MentorshipDocumentInsert = Insert<"mentorship_documents">;
export type MentorshipEscalation = Row<"mentorship_escalations">;
export type MentorshipEscalationInsert = Insert<"mentorship_escalations">;
export type MentorshipEscalationUpdate = Update<"mentorship_escalations">;
export type IncubationProgram = Row<"incubation_programs">;
export type IncubationMilestone = Row<"incubation_milestones">;
export type IncubationSubmission = Row<"incubation_submissions">;

export type Forum = Row<"forums">;
export type ForumPost = Row<"forum_posts">;
export type ForumMember = Row<"forum_members">;
export type ModerationReport = Row<"moderation_reports">;
export type ModerationReportInsert = Insert<"moderation_reports">;
export type Connection = Row<"connections">;
export type ForumPostReaction = Row<"forum_post_reactions">;
export type ForumPostReactionInsert = Insert<"forum_post_reactions">;
export type ForumPostMention = Row<"forum_post_mentions">;
export type ForumPostMentionInsert = Insert<"forum_post_mentions">;

export type ComplementorProfile = Row<"complementor_profiles">;
export type ComplementorProfileInsert = Insert<"complementor_profiles">;
export type Opportunity = Row<"opportunities">;

export type Inquiry = Row<"inquiries">;
export type InquiryInsert = Insert<"inquiries">;
export type OpportunityInsert = Insert<"opportunities">;
export type OpportunityApplication = Row<"opportunity_applications">;

export type AuditLog = Row<"audit_logs">;

export type AdminListedUser =
  Database["public"]["Functions"]["admin_list_users"]["Returns"][number];

export type NavItemRow = Row<"nav_items">;
export type NavItemInsert = Insert<"nav_items">;
export type NavItemUpdate = Update<"nav_items">;
export type NavGroup = "entrepreneur" | "mentor" | "complementor" | "admin";
