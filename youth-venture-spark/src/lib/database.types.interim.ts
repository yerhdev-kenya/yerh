// Interim, hand-written types for tables whose migration is written and
// committed but not yet applied to the project — the "mid-wave each
// developer types new tables in their own interim file" case the delivery
// plan's file-ownership contract describes for database.types.ts.
//
// nav_items (supabase/migrations/20260819099000_gen007_cms_navigation.sql)
// landed after the Supabase MCP connection dropped mid-session, so it could
// not be applied and database.types.ts could not be regenerated. Once it is
// applied, regenerate database.types.ts and delete this file — rows.platform.ts
// should then source NavItemRow/Insert/Update from Row<"nav_items"> like
// every other alias there, not from here.

export interface NavItemRowInterim {
  id: string;
  nav_group: "entrepreneur" | "mentor" | "complementor" | "admin" | "content_manager";
  path: string;
  label: string;
  icon: string;
  permission: string | null;
  order_index: number;
  is_active: boolean;
  updated_by: string | null;
  created_at: string;
  updated_at: string;
}

export type NavItemInsertInterim = Partial<
  Pick<NavItemRowInterim, "id" | "order_index" | "is_active" | "permission" | "updated_by">
> &
  Pick<NavItemRowInterim, "nav_group" | "path" | "label" | "icon">;

export type NavItemUpdateInterim = Partial<NavItemRowInterim>;

// mentorship_matches.goals, mentorship_sessions.meeting_link,
// mentorship_documents and mentorship_escalations
// (supabase/migrations/20260819100000_mentorship_workspace.sql) — same
// situation: written and committed, not yet applied. rows.platform.ts
// should switch MentorshipMatch/MentorshipSession back to the generated
// Row<"..."> aliases (they already exist there; only the two new fields and
// two new tables are interim) once regenerated, and delete the additions
// below.

export interface MentorshipMatchGoalsInterim {
  goals: string | null;
}

export interface MentorshipSessionMeetingLinkInterim {
  meeting_link: string | null;
}

export interface MentorshipDocumentRowInterim {
  id: string;
  match_id: string;
  uploaded_by: string | null;
  file_path: string;
  file_name: string;
  created_at: string;
}

export type MentorshipDocumentInsertInterim = Pick<
  MentorshipDocumentRowInterim,
  "match_id" | "uploaded_by" | "file_path" | "file_name"
>;

export interface MentorshipEscalationRowInterim {
  id: string;
  match_id: string;
  raised_by: string;
  reason: string;
  status: "open" | "resolved";
  admin_notes: string | null;
  created_at: string;
  resolved_at: string | null;
  resolved_by: string | null;
}

export type MentorshipEscalationInsertInterim = Pick<
  MentorshipEscalationRowInterim,
  "match_id" | "raised_by" | "reason"
>;

export type MentorshipEscalationUpdateInterim = Partial<
  Pick<MentorshipEscalationRowInterim, "status" | "admin_notes" | "resolved_at" | "resolved_by">
>;

// mentorship_matches.admin_notes / .selected_for_demo_day
// (supabase/migrations/20260820100000_incubation_admission_demoday.sql) —
// same situation: written and committed, not yet applied. Fold back into
// MentorshipMatchGoalsInterim above (or drop entirely, sourcing straight
// from Row<"mentorship_matches">) once regenerated.
export interface MentorshipMatchIncubationInterim {
  admin_notes: string | null;
  selected_for_demo_day: boolean;
}

export type MatchStatus =
  | "pending"
  | "requested"
  | "assigned"
  | "declined"
  | "active"
  | "paused"
  | "completed"
  | "cancelled"
  | "reassigned"
  | "waitlisted"
  | "needs_more_info"
  | "terminated";

export interface MentorshipMatchLifecycleInterim {
  status: MatchStatus;
  requested_by?: string | null;
  assigned_by?: string | null;
  assigned_at?: string | null;
  acknowledged_at?: string | null;
  declined_reason?: string | null;
  ended_reason?: string | null;
  source?: string | null;
  goals_summary?: string | null;
  started_at?: string | null;
  ended_at?: string | null;
}

// forum_post_reactions, forum_post_mentions, and
// opportunity_applications.contact_shared_at
// (supabase/migrations/20260820103000_community_partners.sql) — same
// situation: written and committed, not yet applied. Once regenerated,
// source OpportunityApplication straight from Row<"opportunity_applications">
// and drop the two Row/Insert interim pairs below in favour of
// Row<"forum_post_reactions"> / Row<"forum_post_mentions">.

export interface ForumPostReactionRowInterim {
  id: string;
  post_id: string;
  user_id: string;
  created_at: string;
}

export type ForumPostReactionInsertInterim = Pick<
  ForumPostReactionRowInterim,
  "post_id" | "user_id"
>;

export interface ForumPostMentionRowInterim {
  id: string;
  post_id: string;
  mentioned_user_id: string;
  created_at: string;
}

export type ForumPostMentionInsertInterim = Pick<
  ForumPostMentionRowInterim,
  "post_id" | "mentioned_user_id"
>;

export interface OpportunityApplicationContactInterim {
  contact_shared_at: string | null;
}

export interface StageMaterial {
  id: string;
  title: string;
  url?: string;
  file_url?: string;
  file_type?: string | null;
  file_size?: string | null;
  instructions?: string | null;
}

export interface IncubationMilestoneInterim {
  order_index?: number;
  estimated_weeks?: number;
  is_active?: boolean;
  materials?: StageMaterial[] | null;
}

export interface IncubationProgramInterim {
  track_code?: string;
  is_active?: boolean;
}

export interface IncubationMilestoneResourceRowInterim {
  id: string;
  milestone_id: string;
  resource_id: string;
  is_required_template: boolean;
  instructions: string | null;
  created_at: string;
  resources?: {
    id: string;
    title: string;
    category: string;
    file_url: string;
    description?: string | null;
  } | null;
}

export interface IncubationMilestoneChecklistItemRowInterim {
  id: string;
  milestone_id: string;
  title: string;
  description: string | null;
  is_required: boolean;
  order_index: number;
  created_at: string;
}

export interface IncubationSubmissionInterim {
  mentor_recommendations?: string | null;
  stage_number?: number;
  incubation_milestones?: { stage_number?: number; title?: string; [key: string]: any } | null;
  ventures?: {
    id?: string;
    business_name?: string;
    sector?: string | null;
    [key: string]: any;
  } | null;
  mentee?: { id: string; full_name?: string; [key: string]: any } | null;
}
