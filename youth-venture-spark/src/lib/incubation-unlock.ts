import type { IncubationMilestone, IncubationSubmission, MentorshipMatch } from "@/lib/rows";
import { resolveStageNumber } from "@/lib/incubation-store";

export type StageLockState = "locked" | "unlocked" | "pending_review" | "approved" | "rejected";

export interface StageStatusResult {
  milestoneId: string;
  stageNumber: number;
  state: StageLockState;
  submission?: IncubationSubmission;
  isCurrentActive: boolean;
}

/**
 * Evaluates whether a given stage/milestone is unlocked based on preceding stage approvals.
 *
 * Rules:
 * 1. If match is not 'active' (e.g. 'pending', 'waitlisted', 'needs_more_info', 'declined'),
 *    founder cannot submit (returns 'locked' unless preview is explicitly enabled).
 * 2. Stage 1 (the initial milestone in order) is ALWAYS unlocked when active.
 * 3. Stage N (N > 1) is unlocked IF AND ONLY IF all preceding stages (1 to N-1) have
 *    an 'approved' or 'completed' submission.
 */
export function getMilestoneUnlockStatus(
  milestone: IncubationMilestone,
  sortedMilestones: IncubationMilestone[],
  submissions: IncubationSubmission[],
  match: MentorshipMatch | null | undefined,
  allowPreview = false,
): StageLockState {
  const isMatchActive = match?.status === "active";
  if (!isMatchActive && !allowPreview) {
    return "locked";
  }

  // Find index of this milestone in the sorted list
  const currentIndex = sortedMilestones.findIndex(
    (m) => m.id === milestone.id || m.stage_number === milestone.stage_number,
  );

  // If not found, treat as locked for safety
  if (currentIndex === -1) return "locked";

  // Check if current milestone has an existing submission
  const currentSub = submissions.find(
    (s) =>
      s.milestone_id === milestone.id ||
      resolveStageNumber(s.milestone_id) === milestone.stage_number,
  );

  if (currentSub) {
    if (currentSub.status === "approved") return "approved";
    if (currentSub.status === "rejected") return "rejected";
    if (currentSub.status === "submitted" || currentSub.status === "pending") {
      return "pending_review";
    }
  }

  // If it's the very first milestone, it's unlocked by default
  if (currentIndex === 0) {
    return "unlocked";
  }

  // Otherwise, all prior milestones must be approved
  for (let i = 0; i < currentIndex; i++) {
    const priorMilestone = sortedMilestones[i];
    const priorSub = submissions.find(
      (s) =>
        s.milestone_id === priorMilestone.id ||
        resolveStageNumber(s.milestone_id) === priorMilestone.stage_number,
    );
    const isPriorApproved = priorSub?.status === "approved";
    if (!isPriorApproved) {
      return "locked";
    }
  }

  return "unlocked";
}

/**
 * Calculates overall journey progress percentage and locates the current active milestone.
 */
export function calculateJourneyProgress(
  milestones: IncubationMilestone[],
  submissions: IncubationSubmission[],
  match: MentorshipMatch | null | undefined,
): {
  pct: number;
  completedCount: number;
  totalCount: number;
  activeStageNumber: number;
  activeMilestone: IncubationMilestone | null;
  stageStatuses: Map<string, StageLockState>;
} {
  const sorted = [...milestones].sort(
    (a, b) => (a.order_index ?? a.stage_number) - (b.order_index ?? b.stage_number),
  );

  const stageStatuses = new Map<string, StageLockState>();
  let completedCount = 0;
  let activeMilestone: IncubationMilestone | null = null;

  for (const m of sorted) {
    const status = getMilestoneUnlockStatus(m, sorted, submissions, match);
    stageStatuses.set(m.id, status);
    if (status === "approved") {
      completedCount++;
    } else if (
      !activeMilestone &&
      (status === "unlocked" || status === "pending_review" || status === "rejected")
    ) {
      activeMilestone = m;
    }
  }

  // If all completed, active milestone is the last one or null
  if (!activeMilestone && sorted.length > 0) {
    activeMilestone = completedCount === sorted.length ? sorted[sorted.length - 1] : sorted[0];
  }

  const totalCount = sorted.length || 8;
  const pct = Math.min(Math.round((completedCount / totalCount) * 100), 100);
  const activeStageNumber = activeMilestone?.stage_number ?? 1;

  return {
    pct,
    completedCount,
    totalCount,
    activeStageNumber,
    activeMilestone,
    stageStatuses,
  };
}
