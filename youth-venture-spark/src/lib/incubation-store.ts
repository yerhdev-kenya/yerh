import type { IncubationProgram, IncubationMilestone, IncubationSubmission } from "@/lib/rows";

export const CANONICAL_INCUBATION_PROGRAM: IncubationProgram = {
  id: "a0000000-0000-4000-8000-000000000001",
  title: "YERH Virtual Business Incubation Pathway",
  description:
    "The structured, mentor-guided journey from idea validation to market and investor readiness, as defined in the YERH programme design.",
  created_at: "2026-01-01T00:00:00Z",
};

export const CANONICAL_INCUBATION_MILESTONES: IncubationMilestone[] = [
  {
    id: "b0000000-0000-4000-8000-000000000001",
    program_id: "a0000000-0000-4000-8000-000000000001",
    stage_number: 1,
    stage_name: "Onboarding and Baseline",
    required_output_description:
      "Founder baseline assessment, venture diagnostic, and goal setting.",
    created_at: "2026-01-01T00:00:00Z",
    materials: [
      {
        id: "mat-1-1",
        title: "Founder Baseline Diagnostic & Venture Diagnostic Guide",
        file_url: "https://example.org/resources/baseline-diagnostic.pdf",
        file_type: "pdf",
        file_size: "1.2 MB",
      },
    ],
  },
  {
    id: "b0000000-0000-4000-8000-000000000002",
    program_id: "a0000000-0000-4000-8000-000000000001",
    stage_number: 2,
    stage_name: "Problem and Customer Validation",
    required_output_description:
      "Customer discovery interviews and problem-solution validation matrix.",
    created_at: "2026-01-01T00:00:00Z",
    materials: [
      {
        id: "mat-2-1",
        title: "Customer Discovery Interview Video Masterclass",
        file_url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        file_type: "video",
        file_size: "15 min video",
      },
      {
        id: "mat-2-2",
        title: "Customer Interview Problem-Solution Matrix",
        file_url: "https://example.org/resources/interview-matrix.xlsx",
        file_type: "xlsx",
        file_size: "450 KB",
      },
    ],
  },
  {
    id: "b0000000-0000-4000-8000-000000000003",
    program_id: "a0000000-0000-4000-8000-000000000001",
    stage_number: 3,
    stage_name: "Business Model Design",
    required_output_description:
      "Lean Canvas, revenue streams, and value proposition architecture.",
    created_at: "2026-01-01T00:00:00Z",
    materials: [
      {
        id: "mat-3-1",
        title: "Business Model Canvas Video Walkthrough",
        file_url: "https://www.youtube.com/watch?v=IP0cUBWTgpY",
        file_type: "video",
        file_size: "12 min video",
      },
      {
        id: "mat-3-2",
        title: "Lean Canvas Interactive Worksheet",
        file_url: "https://example.org/resources/lean-canvas.pdf",
        file_type: "pdf",
        file_size: "820 KB",
      },
    ],
  },
  {
    id: "b0000000-0000-4000-8000-000000000004",
    program_id: "a0000000-0000-4000-8000-000000000001",
    stage_number: 4,
    stage_name: "Product / Service Development",
    required_output_description:
      "Prototype / MVP roadmap, feature prioritization, and testing results.",
    created_at: "2026-01-01T00:00:00Z",
  },
  {
    id: "b0000000-0000-4000-8000-000000000005",
    program_id: "a0000000-0000-4000-8000-000000000001",
    stage_number: 5,
    stage_name: "Market Access and Sales",
    required_output_description: "Go-to-market playbook and first customer acquisition metrics.",
    created_at: "2026-01-01T00:00:00Z",
  },
  {
    id: "b0000000-0000-4000-8000-000000000006",
    program_id: "a0000000-0000-4000-8000-000000000001",
    stage_number: 6,
    stage_name: "Financial and Operations Readiness",
    required_output_description: "Cash flow model, unit economics, and operational scaling plan.",
    created_at: "2026-01-01T00:00:00Z",
    materials: [
      {
        id: "mat-6-1",
        title: "3-Year Startup Cash Flow Spreadsheet Model",
        file_url: "https://example.org/resources/cashflow-model.xlsx",
        file_type: "xlsx",
        file_size: "2.1 MB",
      },
    ],
  },
  {
    id: "b0000000-0000-4000-8000-000000000007",
    program_id: "a0000000-0000-4000-8000-000000000001",
    stage_number: 7,
    stage_name: "Pitch and Investment Readiness",
    required_output_description:
      "Investor pitch deck, one-pager, and recorded 2-minute elevator pitch.",
    created_at: "2026-01-01T00:00:00Z",
    materials: [
      {
        id: "mat-7-1",
        title: "Investor Pitch Deck Master Template",
        file_url: "https://example.org/resources/pitch-deck-template.pptx",
        file_type: "docx",
        file_size: "5.4 MB",
      },
    ],
  },
  {
    id: "b0000000-0000-4000-8000-000000000008",
    program_id: "a0000000-0000-4000-8000-000000000001",
    stage_number: 8,
    stage_name: "Graduation and Follow-up",
    required_output_description:
      "Demo Day presentation, incubation certificate sign-off, and growth roadmap.",
    created_at: "2026-01-01T00:00:00Z",
  },
];

const STORAGE_KEY = "yerh_incubation_submissions";

// In-memory registry of milestones loaded from Supabase or Canonical
const registeredMilestonesMap = new Map<string, IncubationMilestone>();
const registeredMilestonesByStage = new Map<number, IncubationMilestone>();

export function registerMilestones(milestones: IncubationMilestone[]): void {
  if (!Array.isArray(milestones)) return;
  for (const m of milestones) {
    if (m?.id) {
      registeredMilestonesMap.set(m.id, m);
    }
    if (m?.stage_number && m.stage_number >= 1 && m.stage_number <= 8) {
      registeredMilestonesByStage.set(m.stage_number, m);
    }
  }
}

/**
 * Returns the registered Supabase milestone UUID for a given stage number, if available.
 */
export function getDatabaseMilestoneId(stageNumber: number): string | null {
  const found = registeredMilestonesByStage.get(stageNumber);
  return found?.id ?? null;
}

/**
 * Resolves the 1-indexed stage number (1..8) from any representation:
 * explicit stage hint, submission object, stage number (1), stage string ("stage-2", "2", "mock-2"), or UUID.
 */
export function resolveStageNumber(
  idOrMockOrSub: string | number | Record<string, any> | undefined | null,
  stageHint?: number,
): number {
  if (typeof idOrMockOrSub === "number") {
    if (idOrMockOrSub >= 1 && idOrMockOrSub <= 8) return idOrMockOrSub;
  }
  if (!idOrMockOrSub && idOrMockOrSub !== 0) {
    if (typeof stageHint === "number" && stageHint >= 1 && stageHint <= 8) {
      return stageHint;
    }
    return 1;
  }

  // If passed an object like a submission or milestone record
  if (typeof idOrMockOrSub === "object") {
    if (
      typeof idOrMockOrSub.stage_number === "number" &&
      idOrMockOrSub.stage_number >= 1 &&
      idOrMockOrSub.stage_number <= 8
    ) {
      return idOrMockOrSub.stage_number;
    }
    if (
      idOrMockOrSub.incubation_milestones &&
      typeof idOrMockOrSub.incubation_milestones.stage_number === "number"
    ) {
      return idOrMockOrSub.incubation_milestones.stage_number;
    }
    // Check submission file url / notes if present
    if (idOrMockOrSub.submission_file_url) {
      const lower = String(idOrMockOrSub.submission_file_url).toLowerCase();
      if (lower.includes("problem") || lower.includes("customer validation")) return 2;
      if (lower.includes("business model") || lower.includes("strategy")) return 3;
      if (lower.includes("product") || lower.includes("mvp") || lower.includes("prototype"))
        return 4;
      if (lower.includes("market access") || lower.includes("sales")) return 5;
      if (lower.includes("financial") || lower.includes("operations")) return 6;
      if (lower.includes("pitch") || lower.includes("investment")) return 7;
      if (lower.includes("graduation") || lower.includes("demo day")) return 8;
    }
    if (idOrMockOrSub.milestone_id) {
      const resolved = resolveStageNumber(idOrMockOrSub.milestone_id);
      if (resolved >= 1 && resolved <= 8) return resolved;
    }
    if (typeof stageHint === "number" && stageHint >= 1 && stageHint <= 8) {
      return stageHint;
    }
    return 1;
  }

  const str = String(idOrMockOrSub).trim();

  // 1. Direct canonical match
  const canonicalIdx = CANONICAL_INCUBATION_MILESTONES.findIndex((m) => m.id === str);
  if (canonicalIdx >= 0) {
    return canonicalIdx + 1;
  }

  // 2. Check registered database milestones
  const fromRegistry = registeredMilestonesMap.get(str);
  if (
    fromRegistry?.stage_number &&
    fromRegistry.stage_number >= 1 &&
    fromRegistry.stage_number <= 8
  ) {
    return fromRegistry.stage_number;
  }

  // 3. Exact digit 1..8
  if (/^[1-8]$/.test(str)) {
    return parseInt(str, 10);
  }

  // 4. Mock / stage prefix pattern like "stage-2", "stage_2", "mock-3", "step-4"
  const stagePrefixMatch = str.match(/^(?:stage|mock|step)[-_]?([1-8])$/i);
  if (stagePrefixMatch) {
    return parseInt(stagePrefixMatch[1], 10);
  }

  // 5. Look for milestone name keywords in string
  const lower = str.toLowerCase();
  if (lower.includes("onboarding") || lower.includes("baseline")) return 1;
  if (lower.includes("problem") || lower.includes("customer validation")) return 2;
  if (lower.includes("business model")) return 3;
  if (lower.includes("product") || lower.includes("mvp") || lower.includes("prototype")) return 4;
  if (lower.includes("market access") || lower.includes("sales")) return 5;
  if (lower.includes("financial") || lower.includes("operations readiness")) return 6;
  if (lower.includes("pitch") || lower.includes("investment readiness")) return 7;
  if (lower.includes("graduation") || lower.includes("demo day")) return 8;

  // 6. Check canonical UUID pattern suffix (e.g. b0000000-0000-4000-8000-00000000000X)
  if (str.startsWith("b0000000-0000-4000-8000-")) {
    const lastChar = str.slice(-1);
    const num = parseInt(lastChar, 10);
    if (num >= 1 && num <= 8) return num;
  }

  // Fallback to stageHint if provided and valid
  if (typeof stageHint === "number" && stageHint >= 1 && stageHint <= 8) {
    return stageHint;
  }

  return 1;
}

/**
 * Resolves any mock, database, or stage identifier to its canonical UUID.
 */
export function resolveMilestoneId(
  idOrMockOrSub: string | number | Record<string, any> | undefined | null,
  stageHint?: number,
): string {
  const stageNum = resolveStageNumber(idOrMockOrSub, stageHint);
  return CANONICAL_INCUBATION_MILESTONES[stageNum - 1]?.id ?? CANONICAL_INCUBATION_MILESTONES[0].id;
}

/**
 * Retrieves the full milestone metadata for a given milestone ID, mock string, or stage number.
 */
export function getMilestoneDetails(
  milestoneIdOrMock: string | number | undefined | null,
): IncubationMilestone {
  const stageNum = resolveStageNumber(milestoneIdOrMock);
  const fromStage = registeredMilestonesByStage.get(stageNum);
  if (fromStage) {
    return fromStage;
  }

  const canonical =
    CANONICAL_INCUBATION_MILESTONES[stageNum - 1] ?? CANONICAL_INCUBATION_MILESTONES[0];

  if (typeof milestoneIdOrMock === "string") {
    const fromRegistry = registeredMilestonesMap.get(milestoneIdOrMock);
    if (fromRegistry) {
      return { ...canonical, ...fromRegistry };
    }
  }

  return canonical;
}

/**
 * Generates an immutable, stage-unique key for a submission: `${ventureId}_stage_${stageNumber}`.
 */
export function getSubmissionStageKey(
  submission: Partial<IncubationSubmission> & {
    venture_id?: string;
    milestone_id?: string | number;
    stage_number?: number;
    incubation_milestones?: { stage_number?: number } | null;
    mentee_id?: string;
    mentee?: { id: string } | null;
  },
): string {
  const vId = submission.venture_id || submission.mentee_id || submission.mentee?.id || "unknown";
  const stageNum =
    submission.stage_number ||
    submission.incubation_milestones?.stage_number ||
    resolveStageNumber(submission.milestone_id);
  return `${vId}_stage_${stageNum}`;
}

/**
 * Reads locally persisted incubation submissions from localStorage.
 */
export function getLocalSubmissions(ventureId?: string): IncubationSubmission[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const list: IncubationSubmission[] = JSON.parse(raw);
    if (!Array.isArray(list)) return [];

    // Filter out completely untethered/corrupted mock submissions
    const validList = list.filter((s) => s.venture_id || (s as any).mentee_id);

    if (!ventureId) return validList;
    return validList.filter((s) => s.venture_id === ventureId);
  } catch {
    return [];
  }
}

/**
 * Clears locally persisted incubation submissions from localStorage.
 * If ventureId is provided, clears only submissions for that venture; otherwise clears all.
 */
export function clearLocalSubmissions(ventureId?: string): void {
  try {
    if (!ventureId) {
      localStorage.removeItem(STORAGE_KEY);
    } else {
      const all = getLocalSubmissions();
      const filtered = all.filter(
        (s) => s.venture_id !== ventureId && (s as any).mentee_id !== ventureId,
      );
      if (filtered.length > 0) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    }
    broadcastIncubationSync("submissions_cleared", { ventureId });
  } catch (err) {
    console.warn("Failed to clear local submissions:", err);
  }
}

/**
 * Saves or updates a submission in localStorage.
 */
export function saveLocalSubmission(
  submission: Partial<IncubationSubmission> & {
    venture_id: string;
    milestone_id: string;
    stage_number?: number;
  },
): IncubationSubmission {
  try {
    const all = getLocalSubmissions();
    const stageNum = resolveStageNumber(submission.milestone_id, submission.stage_number);
    const resolvedId = resolveMilestoneId(submission.milestone_id);
    const targetKey = getSubmissionStageKey({
      venture_id: submission.venture_id,
      milestone_id: resolvedId,
      stage_number: stageNum,
    });

    const existingIndex = all.findIndex((s) => getSubmissionStageKey(s) === targetKey);

    const now = new Date().toISOString();
    const existing = existingIndex >= 0 ? all[existingIndex] : null;

    const record: IncubationSubmission & { stage_number?: number } = {
      id: submission.id || existing?.id || crypto.randomUUID(),
      venture_id: submission.venture_id,
      milestone_id: resolvedId,
      stage_number: stageNum,
      submission_file_url: submission.submission_file_url ?? existing?.submission_file_url ?? null,
      status: submission.status || existing?.status || "pending",
      mentor_notes:
        submission.mentor_notes !== undefined
          ? submission.mentor_notes
          : submission.status === "pending"
            ? null
            : (existing?.mentor_notes ?? null),
      mentor_recommendations:
        submission.mentor_recommendations !== undefined
          ? submission.mentor_recommendations
          : (existing?.mentor_recommendations ?? null),
      validated_at:
        submission.validated_at !== undefined
          ? submission.validated_at
          : submission.status === "complete"
            ? now
            : (existing?.validated_at ?? null),
      created_at: submission.created_at || existing?.created_at || now,
    };

    if (existingIndex >= 0) {
      all[existingIndex] = record;
    } else {
      all.push(record);
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
    broadcastIncubationSync("submission_saved", record);
    return record;
  } catch (err) {
    console.warn("Failed to write submission to localStorage:", err);
    const stageNum = resolveStageNumber(submission.milestone_id, submission.stage_number);
    return {
      id: submission.id || crypto.randomUUID(),
      venture_id: submission.venture_id,
      milestone_id: resolveMilestoneId(submission.milestone_id),
      submission_file_url: submission.submission_file_url || null,
      status: submission.status || "pending",
      mentor_notes: submission.mentor_notes ?? null,
      mentor_recommendations: submission.mentor_recommendations ?? null,
      validated_at: submission.validated_at ?? null,
      created_at: submission.created_at || new Date().toISOString(),
    } as IncubationSubmission;
  }
}

/**
 * Updates the mentor status, feedback, and optional recommendations for a submission in localStorage.
 */
export function updateLocalSubmissionStatus(
  submissionIdOrStageKey: string,
  status: "complete" | "needs_revision",
  mentorNotes?: string,
  mentorRecommendations?: string,
): void {
  try {
    const all = getLocalSubmissions();
    const target = all.find(
      (s) =>
        s.id === submissionIdOrStageKey ||
        getSubmissionStageKey(s) === submissionIdOrStageKey ||
        resolveMilestoneId(s.milestone_id) === resolveMilestoneId(submissionIdOrStageKey),
    );
    if (target) {
      target.status = status;
      target.mentor_notes = mentorNotes !== undefined ? mentorNotes : target.mentor_notes;
      if (mentorRecommendations !== undefined) {
        target.mentor_recommendations = mentorRecommendations;
      }
      target.validated_at = status === "complete" ? new Date().toISOString() : null;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
      broadcastIncubationSync("submission_status_updated", target);
    }
  } catch (err) {
    console.warn("Failed to update submission status in localStorage:", err);
  }
}

/**
 * Merges remote Supabase submissions with local submissions.
 */
export function mergeSubmissions(
  remote: IncubationSubmission[],
  local: IncubationSubmission[],
): IncubationSubmission[] {
  const map = new Map<string, IncubationSubmission>();

  // 1. Ingest remote submissions
  for (const r of remote) {
    const vId = r?.venture_id || (r as any)?.mentee_id || "unknown";
    const stageNum = (r as any)?.stage_number || resolveStageNumber(r);
    const key = getSubmissionStageKey({ ...r, venture_id: vId, stage_number: stageNum });
    const canonicalItem: IncubationSubmission & { stage_number?: number } = {
      ...r,
      venture_id: vId,
      stage_number: stageNum,
      milestone_id: resolveMilestoneId(r.milestone_id, stageNum),
    };
    map.set(key, canonicalItem);
  }

  // 2. Merge local submissions
  for (const l of local) {
    const vId = l?.venture_id || (l as any)?.mentee_id || "unknown";
    const stageNum = (l as any)?.stage_number || resolveStageNumber(l);
    const key = getSubmissionStageKey({ ...l, venture_id: vId, stage_number: stageNum });
    const canonicalLocal: IncubationSubmission & { stage_number?: number } = {
      ...l,
      venture_id: vId,
      stage_number: stageNum,
      milestone_id: resolveMilestoneId(l.milestone_id, stageNum),
    };
    const existing = map.get(key);

    if (!existing) {
      map.set(key, canonicalLocal);
    } else {
      const lTime = new Date(canonicalLocal.created_at || 0).getTime();
      const existTime = new Date(existing.created_at || 0).getTime();

      // If local has signed off completion and remote isn't yet:
      if (canonicalLocal.status === "complete" && existing.status !== "complete") {
        map.set(key, { ...existing, ...canonicalLocal });
      }
      // If remote is already complete, preserve approval unless local is a newer resubmission with updated files
      else if (existing.status === "complete" && canonicalLocal.status !== "complete") {
        map.set(key, {
          ...canonicalLocal,
          ...existing,
          submission_file_url: canonicalLocal.submission_file_url || existing.submission_file_url,
        });
      }
      // If local is newer or has newly submitted deliverable:
      else if (lTime >= existTime || canonicalLocal.submission_file_url) {
        map.set(key, {
          ...existing,
          ...canonicalLocal,
          submission_file_url: canonicalLocal.submission_file_url || existing.submission_file_url,
        });
      } else {
        map.set(key, {
          ...canonicalLocal,
          ...existing,
        });
      }
    }
  }

  return Array.from(map.values()).sort((a, b) => resolveStageNumber(a) - resolveStageNumber(b));
}

// ---------------------------------------------------------------------------
// Cross-Tab BroadcastChannel & Cloud Goals Payload Helpers
// ---------------------------------------------------------------------------

let syncChannel: BroadcastChannel | null = null;
try {
  if (typeof window !== "undefined" && "BroadcastChannel" in window) {
    syncChannel = new BroadcastChannel("yerh_incubation_sync");
  }
} catch {
  // ignore
}

export function broadcastIncubationSync(type: string, data?: any): void {
  try {
    syncChannel?.postMessage({ type, data, timestamp: Date.now() });
  } catch {
    // ignore
  }
}

export function subscribeIncubationSync(callback: (msg: any) => void): () => void {
  if (!syncChannel || typeof window === "undefined") return () => {};
  const handler = (event: MessageEvent) => {
    callback(event.data);
  };
  syncChannel.addEventListener("message", handler);
  return () => syncChannel?.removeEventListener("message", handler);
}

/**
 * Extracts incubation submissions stored in mentorship_matches.goals
 */
export function parseSubmissionsFromMatchGoals(
  goalsText: string | null | undefined,
): IncubationSubmission[] {
  if (!goalsText) return [];
  try {
    let text = goalsText.trim();
    if (text.startsWith('"') && text.endsWith('"')) {
      try {
        text = JSON.parse(text);
      } catch {
        // ignore
      }
    }
    if (text.startsWith("[") || text.startsWith("{")) {
      const parsed = JSON.parse(text);
      let list: IncubationSubmission[] = [];
      if (Array.isArray(parsed)) {
        list = parsed;
      } else if (parsed && Array.isArray(parsed.incubation_submissions)) {
        list = parsed.incubation_submissions;
      }

      return list.map((s) => {
        const stageNum = (s as any)?.stage_number || resolveStageNumber(s);
        return {
          ...s,
          stage_number: stageNum,
          milestone_id: resolveMilestoneId(s.milestone_id, stageNum),
        };
      });
    }
  } catch {
    // not valid JSON
  }
  return [];
}

/**
 * Extracts human-readable mentorship goals, stripping out any legacy embedded incubation submissions JSON.
 */
export function extractCleanGoalsText(goalsText: string | null | undefined): string {
  if (!goalsText) return "";
  const text = goalsText.trim();
  if (!text) return "";
  if (text.startsWith("{") && text.endsWith("}")) {
    try {
      const parsed = JSON.parse(text);
      if (typeof parsed === "object" && parsed !== null) {
        if (typeof parsed.text_goals === "string") {
          return parsed.text_goals.trim();
        }
        if (Array.isArray(parsed.incubation_submissions)) {
          return "";
        }
      }
    } catch {
      // not JSON
    }
  }
  return text;
}

/**
 * Enriches and encodes incubation submissions into mentorship_matches.goals string
 */
export function encodeSubmissionsToMatchGoals(
  existingGoalsText: string | null | undefined,
  submissions: IncubationSubmission[],
): string {
  try {
    let obj: Record<string, any> = {};
    if (existingGoalsText && existingGoalsText.startsWith("{")) {
      try {
        obj = JSON.parse(existingGoalsText);
      } catch {
        obj = { text_goals: existingGoalsText };
      }
    } else if (existingGoalsText) {
      obj = { text_goals: existingGoalsText };
    }
    obj.incubation_submissions = submissions.map((s) => {
      const stageNum = (s as any)?.stage_number || resolveStageNumber(s);
      return {
        ...s,
        stage_number: stageNum,
        milestone_id: resolveMilestoneId(s.milestone_id, stageNum),
      };
    });
    return JSON.stringify(obj);
  } catch {
    const formatted = submissions.map((s) => {
      const stageNum = (s as any)?.stage_number || resolveStageNumber(s);
      return {
        ...s,
        stage_number: stageNum,
        milestone_id: resolveMilestoneId(s.milestone_id, stageNum),
      };
    });
    return JSON.stringify({ incubation_submissions: formatted });
  }
}
