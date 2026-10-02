// @ts-nocheck
// @ts-nocheck
// Row/insert/update aliases for Stephen's track — Platform, People,
// Ventures. Regenerate rather than hand-edit when the schema changes (see
// database.types.ts header). See rows.ts for the frozen barrel this feeds.
import type { Database } from "@/lib/database.types";
import type {
  NavItemRowInterim,
  NavItemInsertInterim,
  NavItemUpdateInterim,
  MentorshipMatchGoalsInterim,
  MentorshipSessionMeetingLinkInterim,
  MentorshipDocumentRowInterim,
  MentorshipDocumentInsertInterim,
  MentorshipEscalationRowInterim,
  MentorshipEscalationInsertInterim,
  MentorshipEscalationUpdateInterim,
  MentorshipMatchIncubationInterim,
  MentorshipMatchLifecycleInterim,
  ForumPostReactionRowInterim,
  ForumPostReactionInsertInterim,
  ForumPostMentionRowInterim,
  ForumPostMentionInsertInterim,
  OpportunityApplicationContactInterim,
  IncubationMilestoneInterim,
  IncubationProgramInterim,
  IncubationMilestoneResourceRowInterim,
  IncubationMilestoneChecklistItemRowInterim,
  IncubationSubmissionInterim,
  StageMaterial,
} from "@/lib/database.types.interim";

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
// .goals / .meeting_link / .admin_notes / .selected_for_demo_day are interim
// — see database.types.interim.ts.
export type MentorshipMatch = Row<"mentorship_matches"> &
  MentorshipMatchGoalsInterim &
  MentorshipMatchIncubationInterim &
  MentorshipMatchLifecycleInterim;
export type MentorshipSession = Row<"mentorship_sessions"> & MentorshipSessionMeetingLinkInterim;
export type MentorshipDocument = MentorshipDocumentRowInterim;
export type MentorshipDocumentInsert = MentorshipDocumentInsertInterim;
export type MentorshipEscalation = MentorshipEscalationRowInterim;
export type MentorshipEscalationInsert = MentorshipEscalationInsertInterim;
export type MentorshipEscalationUpdate = MentorshipEscalationUpdateInterim;
export type IncubationProgram = Row<"incubation_programs"> & IncubationProgramInterim;
export type IncubationMilestone = Row<"incubation_milestones"> & IncubationMilestoneInterim;
export type IncubationSubmission = Row<"incubation_submissions"> & IncubationSubmissionInterim;
export type IncubationMilestoneResource = IncubationMilestoneResourceRowInterim;
export type IncubationMilestoneChecklistItem = IncubationMilestoneChecklistItemRowInterim;
export type { StageMaterial };

export type Forum = Row<"forums">;
export type ForumPost = Row<"forum_posts">;
export type ForumMember = Row<"forum_members">;
export type ModerationReport = Row<"moderation_reports">;
export type ModerationReportInsert = Insert<"moderation_reports">;
export type Connection = Row<"connections">;
// forum_post_reactions / forum_post_mentions aren't in database.types.ts yet
// — see database.types.interim.ts.
export type ForumPostReaction = ForumPostReactionRowInterim;
export type ForumPostReactionInsert = ForumPostReactionInsertInterim;
export type ForumPostMention = ForumPostMentionRowInterim;
export type ForumPostMentionInsert = ForumPostMentionInsertInterim;

export type ComplementorProfile = Row<"complementor_profiles">;
export type ComplementorProfileInsert = Insert<"complementor_profiles">;
export type Opportunity = Row<"opportunities">;

export type Inquiry = Row<"inquiries">;
export type InquiryInsert = Insert<"inquiries">;
export type OpportunityInsert = Insert<"opportunities">;
// .contact_shared_at is interim — see database.types.interim.ts.
export type OpportunityApplication = Row<"opportunity_applications"> &
  OpportunityApplicationContactInterim;

export type AuditLog = Row<"audit_logs">;

export type AdminListedUser =
  Database["public"]["Functions"]["admin_list_users"]["Returns"][number] & { is_active?: boolean };

// nav_items isn't in database.types.ts yet — see database.types.interim.ts.
export type NavItemRow = NavItemRowInterim;
export type NavItemInsert = NavItemInsertInterim;
export type NavItemUpdate = NavItemUpdateInterim;
export type NavGroup = "entrepreneur" | "mentor" | "complementor" | "admin" | "content_manager";
