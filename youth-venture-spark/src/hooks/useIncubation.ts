import { useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { SupabaseClient } from "@supabase/supabase-js";
import { supabase } from "@/lib/client";
import { useAuth } from "@/app/auth-context";
import type {
  IncubationProgram,
  IncubationMilestone,
  IncubationSubmission,
  MentorshipMatch,
  Venture,
  Profile,
} from "@/lib/rows";
import {
  CANONICAL_INCUBATION_PROGRAM,
  CANONICAL_INCUBATION_MILESTONES,
  registerMilestones,
  getDatabaseMilestoneId,
  resolveStageNumber,
  resolveMilestoneId,
  getMilestoneDetails,
  getSubmissionStageKey,
  getLocalSubmissions,
  saveLocalSubmission,
  updateLocalSubmissionStatus,
  mergeSubmissions,
  parseSubmissionsFromMatchGoals,
  encodeSubmissionsToMatchGoals,
  broadcastIncubationSync,
  subscribeIncubationSync,
} from "@/lib/incubation-store";

let isDbMilestonesLoaded = false;
let milestonesRegisteredPromise: Promise<void> | null = null;

export async function ensureDatabaseMilestonesRegistered(forceRefresh = false): Promise<void> {
  if (isDbMilestonesLoaded && !forceRefresh) return;
  if (milestonesRegisteredPromise && !forceRefresh) return milestonesRegisteredPromise;

  milestonesRegisteredPromise = (async () => {
    try {
      const { data, error } = await supabase
        .from("incubation_milestones")
        .select("*")
        .order("stage_number", { ascending: true });
      if (!error && data && data.length > 0) {
        registerMilestones(data);
        isDbMilestonesLoaded = true;
      } else {
        registerMilestones(CANONICAL_INCUBATION_MILESTONES);
      }
    } catch {
      registerMilestones(CANONICAL_INCUBATION_MILESTONES);
    } finally {
      if (!isDbMilestonesLoaded) {
        milestonesRegisteredPromise = null; // allow retry once user is authenticated
      }
    }
  })();
  return milestonesRegisteredPromise;
}

// Background attempt at registration
try {
  ensureDatabaseMilestonesRegistered();
} catch {
  // ignore
}

export function useIncubationPrograms() {
  return useQuery({
    queryKey: ["incubation_programs"],
    queryFn: async (): Promise<IncubationProgram[]> => {
      try {
        const { data, error } = await supabase
          .from("incubation_programs")
          .select("*")
          .order("created_at");
        if (!error && data && data.length > 0) {
          return data;
        }
      } catch (err) {
        console.warn(
          "Could not load incubation programs from database, falling back to default:",
          err,
        );
      }
      return [CANONICAL_INCUBATION_PROGRAM];
    },
  });
}

export function useIncubationMilestones(programId: string | undefined) {
  return useQuery({
    queryKey: ["incubation_milestones", programId],
    queryFn: async (): Promise<IncubationMilestone[]> => {
      try {
        let q = supabase
          .from("incubation_milestones")
          .select("*")
          .order("stage_number", { ascending: true });
        if (programId && programId !== CANONICAL_INCUBATION_PROGRAM.id) {
          q = q.eq("program_id", programId);
        }
        const { data, error } = await q;
        if (!error && data && data.length > 0) {
          registerMilestones(data);
          return data;
        }
      } catch (err) {
        console.warn("Could not load milestones from database, falling back to canonical:", err);
      }
      registerMilestones(CANONICAL_INCUBATION_MILESTONES);
      return CANONICAL_INCUBATION_MILESTONES;
    },
    enabled: true,
  });
}

export function useIncubationSubmissions(ventureId: string | undefined) {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  useEffect(() => {
    const unsub = subscribeIncubationSync((msg) => {
      if (msg?.type === "submission_saved" || msg?.type === "submission_status_updated") {
        queryClient.invalidateQueries({ queryKey: ["incubation_submissions"] });
        queryClient.invalidateQueries({ queryKey: ["mentorship_matches"] });
      }
    });
    return unsub;
  }, [queryClient]);

  return useQuery({
    queryKey: ["incubation_submissions", ventureId],
    queryFn: async (): Promise<IncubationSubmission[]> => {
      await ensureDatabaseMilestonesRegistered();
      let remoteSubmissions: IncubationSubmission[] = [];

      if (ventureId) {
        // 1. Direct incubation_submissions table
        try {
          const { data, error } = await supabase
            .from("incubation_submissions")
            .select("*, incubation_milestones(id, stage_name, stage_number)")
            .eq("venture_id", ventureId);
          if (!error && data) {
            remoteSubmissions = data.map((d: any) => ({
              ...d,
              stage_number:
                d.incubation_milestones?.stage_number || resolveStageNumber(d.milestone_id),
            }));
          }
        } catch (err) {
          console.warn("Could not query incubation submissions from Supabase:", err);
        }

        // 2. Also check mentorship_matches for cloud-synced deliverables in goals
        try {
          let matchQuery = supabase
            .from("mentorship_matches")
            .select("id, goals, venture_id, mentee_id, mentor_id");

          if (user?.id) {
            matchQuery = matchQuery.or(`venture_id.eq.${ventureId},mentee_id.eq.${user.id}`);
          } else {
            matchQuery = matchQuery.eq("venture_id", ventureId);
          }

          const { data: matches } = await matchQuery;
          if (matches && matches.length > 0) {
            for (const m of matches) {
              const fromGoals = parseSubmissionsFromMatchGoals(m.goals);
              remoteSubmissions = mergeSubmissions(remoteSubmissions, fromGoals);
            }
          }
        } catch (mErr) {
          console.warn("Could not query match goals for submissions:", mErr);
        }
      }

      const localSubmissions = getLocalSubmissions(ventureId);
      const merged = mergeSubmissions(remoteSubmissions, localSubmissions);

      // Self-healing: Ensure cloud goals contain any local submissions that haven't synced yet
      if (ventureId && merged.length > 0) {
        try {
          let matchQuery = supabase
            .from("mentorship_matches")
            .select("id, goals, venture_id, mentee_id");

          if (user?.id) {
            matchQuery = matchQuery.or(`venture_id.eq.${ventureId},mentee_id.eq.${user.id}`);
          } else {
            matchQuery = matchQuery.eq("venture_id", ventureId);
          }

          const { data: matches } = await matchQuery;
          if (matches && matches.length > 0) {
            for (const m of matches) {
              const cloudList = parseSubmissionsFromMatchGoals(m.goals);
              if (
                cloudList.length < merged.length ||
                JSON.stringify(cloudList) !== JSON.stringify(merged)
              ) {
                const newGoals = encodeSubmissionsToMatchGoals(m.goals, merged);
                const patch: Record<string, any> = { goals: newGoals };
                if (!m.venture_id) patch.venture_id = ventureId;
                await supabase
                  .from("mentorship_matches")
                  .update(patch as any)
                  .eq("id", m.id);
              }
            }
          }
        } catch {
          // ignore self-healing errors
        }
      }

      return merged;
    },
    enabled: !!ventureId,
  });
}

export function useSubmitMilestone() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (input: {
      venture_id: string;
      milestone_id: string;
      stage_number?: number;
      submission_file_url?: string;
      match_id?: string;
    }) => {
      await ensureDatabaseMilestonesRegistered();
      const stageNumber = input.stage_number || resolveStageNumber(input.milestone_id);
      const canonicalMilestoneId = resolveMilestoneId(input.milestone_id);

      // 1. Persist to local store immediately so data is never lost
      const localSaved = saveLocalSubmission({
        venture_id: input.venture_id,
        milestone_id: canonicalMilestoneId,
        stage_number: stageNumber,
        submission_file_url: input.submission_file_url,
        status: "pending",
      });

      // 2. Persist to mentorship_matches.goals in Supabase so it syncs across ALL browsers and devices
      try {
        let matchesQuery = supabase
          .from("mentorship_matches")
          .select("id, goals, venture_id, mentor_id, mentee_id, status, pathway");

        if (input.match_id) {
          matchesQuery = matchesQuery.or(
            `id.eq.${input.match_id},venture_id.eq.${input.venture_id},mentee_id.eq.${user?.id}`,
          );
        } else if (user?.id) {
          matchesQuery = matchesQuery.or(
            `venture_id.eq.${input.venture_id},mentee_id.eq.${user.id}`,
          );
        } else {
          matchesQuery = matchesQuery.eq("venture_id", input.venture_id);
        }

        const { data: matches, error: matchQueryErr } = await matchesQuery;

        if (matches && matches.length > 0) {
          for (const match of matches) {
            const existingList = parseSubmissionsFromMatchGoals(match.goals);
            const merged = mergeSubmissions(existingList, [localSaved]);
            const newGoals = encodeSubmissionsToMatchGoals(match.goals, merged);

            const updatePayload: Record<string, any> = { goals: newGoals };
            if (!match.venture_id && input.venture_id) {
              updatePayload.venture_id = input.venture_id;
            }

            const { error: updErr } = await supabase
              .from("mentorship_matches")
              .update(updatePayload as any)
              .eq("id", match.id);

            if (updErr) {
              console.warn("Could not sync submission to mentorship_matches.goals:", updErr);
            }
          }
        }
      } catch (matchErr) {
        console.warn("Could not sync submission to mentorship_matches.goals:", matchErr);
      }

      // 3. Broadcast cross-tab and cross-window
      broadcastIncubationSync("submission_saved", localSaved);

      // 4. Attempt Supabase upsert / insert with database milestone foreign key
      let remoteData: IncubationSubmission | null = null;
      try {
        let dbMilestoneId = getDatabaseMilestoneId(stageNumber);
        if (!dbMilestoneId) {
          try {
            const { data: dbM } = await supabase
              .from("incubation_milestones")
              .select("id")
              .eq("stage_number", stageNumber)
              .limit(1)
              .maybeSingle();
            if (dbM?.id) {
              dbMilestoneId = dbM.id;
            }
          } catch {
            // ignore
          }
        }

        const targetMilestoneId = dbMilestoneId || canonicalMilestoneId;

        const { data, error } = await supabase
          .from("incubation_submissions")
          .upsert(
            {
              venture_id: input.venture_id,
              milestone_id: targetMilestoneId,
              submission_file_url: input.submission_file_url,
              status: "pending" as const,
              validated_at: null,
            },
            { onConflict: "venture_id,milestone_id" },
          )
          .select("*")
          .single();

        if (!error && data) {
          remoteData = data;
        } else if (error) {
          // If upsert failed, attempt simple insert
          const { data: insData, error: insErr } = await supabase
            .from("incubation_submissions")
            .insert({
              venture_id: input.venture_id,
              milestone_id: targetMilestoneId,
              submission_file_url: input.submission_file_url,
              status: "pending" as const,
              validated_at: null,
            })
            .select("*")
            .single();
          if (!insErr && insData) {
            remoteData = insData;
          } else {
            console.warn(
              "Supabase insert/upsert failed, relying on resilient goals/local store:",
              insErr || error,
            );
          }
        }
      } catch (dbErr) {
        console.warn(
          "Database submission attempt failed, continuing with goals persistence:",
          dbErr,
        );
      }

      return remoteData || localSaved;
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["incubation_submissions"] });
      queryClient.invalidateQueries({ queryKey: ["incubation_cohort"] });
      queryClient.invalidateQueries({ queryKey: ["mentorship_matches"] });
      queryClient.invalidateQueries({ queryKey: ["completed_incubation_milestones"] });

      // Optimistically update the specific venture's submissions
      queryClient.setQueryData<IncubationSubmission[]>(
        ["incubation_submissions", variables.venture_id],
        (old = []) => {
          const targetKey = getSubmissionStageKey({
            venture_id: variables.venture_id,
            milestone_id: variables.milestone_id,
            stage_number: variables.stage_number,
          });
          const filtered = old.filter((s) => getSubmissionStageKey(s) !== targetKey);
          return [...filtered, data];
        },
      );
    },
  });
}

export function useValidateMilestone() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: {
      submissionId: string;
      status: "complete" | "needs_revision";
      mentorNotes?: string;
    }) => {
      await ensureDatabaseMilestonesRegistered();

      // 1. Update local storage store
      updateLocalSubmissionStatus(input.submissionId, input.status, input.mentorNotes);

      // 2. Lookup submission context to identify stage number and venture
      let menteeId: string | null = null;
      let stageNum: number = 1;
      let stageTitle = "Milestone";
      let ventureId: string | null = null;
      let deliverableUrl: string | null = null;

      // Check local submissions first
      const localSub = getLocalSubmissions().find(
        (s) => s.id === input.submissionId || getSubmissionStageKey(s) === input.submissionId,
      );
      if (localSub) {
        stageNum = (localSub as any).stage_number || resolveStageNumber(localSub);
        const m = getMilestoneDetails(stageNum);
        stageTitle = m.stage_name;
        ventureId = localSub.venture_id;
        deliverableUrl = localSub.submission_file_url || null;
      }

      // Check DB submission
      try {
        const { data: existingSub } = await supabase
          .from("incubation_submissions")
          .select(
            "*, ventures(id, business_name, owner_id), incubation_milestones(id, stage_name, stage_number)",
          )
          .eq("id", input.submissionId)
          .maybeSingle();

        if (existingSub) {
          menteeId = (existingSub?.ventures as any)?.owner_id || menteeId;
          const dbStageNum = (existingSub?.incubation_milestones as any)?.stage_number;
          if (dbStageNum) {
            stageNum = dbStageNum;
            stageTitle = (existingSub?.incubation_milestones as any)?.stage_name || stageTitle;
          }
          ventureId = existingSub.venture_id || ventureId;
          deliverableUrl = existingSub.submission_file_url || deliverableUrl;
        }
      } catch (e) {
        console.warn("Could not lookup existing submission in DB:", e);
      }

      // 3. Update mentorship_matches.goals in Supabase so ALL browsers reflect the sign-off / revision
      try {
        const { data: matches } = await supabase
          .from("mentorship_matches")
          .select("id, goals, mentor_id, status, mentee_id, venture_id")
          .eq("pathway", "virtual_incubation");

        for (const match of matches ?? []) {
          const subsList = parseSubmissionsFromMatchGoals(match.goals);

          // Find target submission by ID or by venture + stage number (NEVER by venture alone!)
          const target = subsList.find((s) => {
            if (s.id === input.submissionId) return true;
            if (ventureId && s.venture_id === ventureId) {
              return ((s as any)?.stage_number || resolveStageNumber(s)) === stageNum;
            }
            return false;
          });

          if (target) {
            target.status = input.status;
            target.mentor_notes = input.mentorNotes ?? target.mentor_notes;
            target.validated_at = input.status === "complete" ? new Date().toISOString() : null;

            if (!ventureId) ventureId = target.venture_id || match.venture_id;
            if (!menteeId) menteeId = match.mentee_id;
            if (!deliverableUrl) deliverableUrl = target.submission_file_url || null;
            if (!stageNum || stageNum === 1) {
              stageNum = (target as any)?.stage_number || resolveStageNumber(target);
              stageTitle = getMilestoneDetails(stageNum).stage_name;
            }

            const updatedGoals = encodeSubmissionsToMatchGoals(match.goals, subsList);
            const updateMatchPayload: Record<string, any> = { goals: updatedGoals };

            // Auto-assign mentor and activate match if not yet paired
            if (
              user?.id &&
              (!match.mentor_id || match.mentor_id !== user.id || match.status !== "active")
            ) {
              updateMatchPayload.mentor_id = user.id;
              updateMatchPayload.status = "active";
            }

            await supabase
              .from("mentorship_matches")
              .update(updateMatchPayload as any)
              .eq("id", match.id);
          }
        }
      } catch (syncErr) {
        console.warn("Could not sync validation to mentorship_matches:", syncErr);
      }

      // 4. Perform decision update or upsert in Supabase incubation_submissions table
      try {
        let dbMilestoneId = getDatabaseMilestoneId(stageNum);
        if (!dbMilestoneId) {
          try {
            const { data: dbM } = await supabase
              .from("incubation_milestones")
              .select("id")
              .eq("stage_number", stageNum)
              .limit(1)
              .maybeSingle();
            if (dbM?.id) dbMilestoneId = dbM.id;
          } catch {
            // ignore
          }
        }

        let updatedDb = false;
        // Try updating by submissionId first
        const { data: upData, error: upErr } = await supabase
          .from("incubation_submissions")
          .update({
            status: input.status,
            mentor_notes: input.mentorNotes ?? null,
            validated_at: input.status === "complete" ? new Date().toISOString() : null,
          })
          .eq("id", input.submissionId)
          .select();

        if (!upErr && upData && upData.length > 0) {
          updatedDb = true;
        }

        // If not updated by ID and we have ventureId & dbMilestoneId, update or upsert by venture_id + milestone_id
        if (!updatedDb && ventureId && dbMilestoneId) {
          const { data: upData2, error: upErr2 } = await supabase
            .from("incubation_submissions")
            .update({
              status: input.status,
              mentor_notes: input.mentorNotes ?? null,
              validated_at: input.status === "complete" ? new Date().toISOString() : null,
            })
            .eq("venture_id", ventureId)
            .eq("milestone_id", dbMilestoneId)
            .select();

          if (!upErr2 && upData2 && upData2.length > 0) {
            updatedDb = true;
          } else {
            // Row didn't exist yet in incubation_submissions, upsert it!
            await supabase.from("incubation_submissions").upsert(
              {
                venture_id: ventureId,
                milestone_id: dbMilestoneId,
                status: input.status,
                mentor_notes: input.mentorNotes ?? null,
                validated_at: input.status === "complete" ? new Date().toISOString() : null,
                submission_file_url: deliverableUrl || null,
              },
              { onConflict: "venture_id,milestone_id" },
            );
          }
        }
      } catch (upErr) {
        console.warn("Could not update submission status in DB:", upErr);
      }

      // 5. Broadcast cross-tab sync
      broadcastIncubationSync("submission_status_updated", {
        ...input,
        venture_id: ventureId,
        stage_number: stageNum,
      });

      // 6. Dispatch notification to mentee
      const isApproved = input.status === "complete";
      if (menteeId) {
        try {
          await supabase.from("notifications").insert({
            user_id: menteeId,
            type: "milestone_decision",
            title: isApproved
              ? `Stage ${stageNum} Approved! 🎉`
              : `Stage ${stageNum} Revision Requested`,
            message: isApproved
              ? `Your mentor reviewed and approved Stage ${stageNum}: ${stageTitle}! You can now proceed to the next stage.`
              : `Your mentor reviewed Stage ${stageNum}: ${stageTitle} and requested revisions: "${input.mentorNotes || "Please review deliverables."}". Resubmit to continue.`,
            link_path: "/incubation",
          } as any);
        } catch (notifErr) {
          console.warn("Could not send decision notification to founder:", notifErr);
        }
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["incubation_submissions"] });
      queryClient.invalidateQueries({ queryKey: ["incubation_cohort"] });
      queryClient.invalidateQueries({ queryKey: ["mentorship_matches"] });
      queryClient.invalidateQueries({ queryKey: ["completed_incubation_milestones"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
}

/**
 * Every venture on the virtual_incubation pathway, at any admission stage —
 * the admin cohort view (INC-003/006/009) needs to see pending applications,
 * waitlisted/needs-more-info decisions and terminated ones alongside the
 * active cohort, not just the ones already admitted.
 */
export type IncubationCohortRow = MentorshipMatch & {
  ventures: Venture | null;
  mentee: Profile | null;
};

export function useIncubationCohort() {
  return useQuery({
    queryKey: ["incubation_cohort"],
    queryFn: async (): Promise<IncubationCohortRow[]> => {
      // .admin_notes / .selected_for_demo_day are interim (see
      // database.types.interim.ts) — isolated boundary cast.
      const { data, error } = await (supabase as unknown as SupabaseClient)
        .from("mentorship_matches")
        .select("*, ventures(*), mentee:profiles!mentorship_matches_mentee_id_fkey(*)")
        .eq("pathway", "virtual_incubation")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as IncubationCohortRow[];
    },
  });
}

export interface IncubationStageRollup {
  stage_number: number;
  stage_name: string;
  total: number;
  complete: number;
  pending: number;
  needs_revision: number;
  not_started: number;
}

/**
 * INC-006: per-stage completion counts for a programme, against the admitted
 * cohort (active or completed matches — pending/waitlisted applicants have no
 * venture in the programme yet). One query for milestones, one for the
 * cohort's matches, one for their submissions — grouped client-side, rather
 * than N queries per venture.
 */
export function useIncubationRollup(programId: string | undefined) {
  return useQuery({
    queryKey: ["incubation_rollup", programId],
    queryFn: async (): Promise<IncubationStageRollup[]> => {
      const { data: milestones, error: milestoneError } = await supabase
        .from("incubation_milestones")
        .select("id, stage_number, stage_name")
        .eq("program_id", programId!)
        .order("stage_number", { ascending: true });
      if (milestoneError) throw milestoneError;

      const { data: matches, error: matchError } = await supabase
        .from("mentorship_matches")
        .select("venture_id")
        .eq("pathway", "virtual_incubation")
        .in("status", ["active", "completed"]);
      if (matchError) throw matchError;

      const ventureIds = Array.from(
        new Set((matches ?? []).map((m) => m.venture_id).filter((id): id is string => !!id)),
      );
      const cohortSize = ventureIds.length;
      const stages = milestones ?? [];

      if (stages.length === 0 || cohortSize === 0) {
        return stages.map((m) => ({
          stage_number: m.stage_number,
          stage_name: m.stage_name,
          total: cohortSize,
          complete: 0,
          pending: 0,
          needs_revision: 0,
          not_started: cohortSize,
        }));
      }

      const { data: submissions, error: subError } = await supabase
        .from("incubation_submissions")
        .select("milestone_id, status")
        .in(
          "milestone_id",
          stages.map((m) => m.id),
        )
        .in("venture_id", ventureIds);
      if (subError) throw subError;

      return stages.map((m) => {
        const rows = (submissions ?? []).filter((s) => s.milestone_id === m.id);
        const complete = rows.filter((s) => s.status === "complete").length;
        const pending = rows.filter((s) => s.status === "pending").length;
        const needsRevision = rows.filter((s) => s.status === "needs_revision").length;
        return {
          stage_number: m.stage_number,
          stage_name: m.stage_name,
          total: cohortSize,
          complete,
          pending,
          needs_revision: needsRevision,
          not_started: cohortSize - complete - pending - needsRevision,
        };
      });
    },
    enabled: !!programId,
  });
}

export function useIssueIncubationCertificate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { ventureId: string; programId: string }): Promise<any> => {
      const { data, error } = await supabase.rpc("issue_incubation_certificate", {
        p_venture_id: input.ventureId,
        p_program_id: input.programId,
      });
      if (error) throw error;
      return data as any;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["certificates"] });
      queryClient.invalidateQueries({ queryKey: ["incubation_submissions"] });
    },
  });
}

export function useCreateIncubationProgram() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { title: string; description: string }) => {
      const { data, error } = await supabase
        .from("incubation_programs")
        .insert(input)
        .select("*")
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["incubation_programs"] }),
  });
}

export function useAddMilestone() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      program_id: string;
      stage_number: number;
      stage_name: string;
      required_output_description: string;
    }) => {
      const { data, error } = await supabase
        .from("incubation_milestones")
        .insert(input)
        .select("*")
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["incubation_milestones"] }),
  });
}

export function useUpdateMilestone() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      id: string;
      stage_number?: number;
      stage_name?: string;
      required_output_description?: string;
    }) => {
      const { id, ...updates } = input;
      const { data, error } = await supabase
        .from("incubation_milestones")
        .update(updates)
        .eq("id", id)
        .select("*")
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["incubation_milestones"] }),
  });
}

export function useDeleteMilestone() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("incubation_milestones").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["incubation_milestones"] }),
  });
}

/**
 * Milestone submissions awaiting the signed-in mentor's sign-off.
 *
 * This is the one genuine human assessment in the platform — course quizzes are
 * auto-scored against their pass mark, so a mentor validating a milestone is
 * what "grading" actually means here. Reachable since migration 20260819095000
 * added the matched-mentor branch to the incubation_submissions policies; until
 * then `inc:milestone_validate` was granted but the RLS blocked every write.
 */
export type MentorQueueSubmission = IncubationSubmission & {
  stage_number?: number;
  ventures:
    | (Pick<Venture, "id" | "business_name" | "owner_id"> & {
        sector?: string;
        logo_url?: string | null;
      })
    | null;
  mentee?: Pick<Profile, "id" | "full_name" | "profile_photo_url"> | null;
  incubation_milestones: Pick<IncubationMilestone, "id" | "stage_name" | "stage_number"> | null;
};

export function useMentorSubmissionQueue() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  useEffect(() => {
    const unsub = subscribeIncubationSync((msg) => {
      if (msg?.type === "submission_saved" || msg?.type === "submission_status_updated") {
        queryClient.invalidateQueries({ queryKey: ["incubation_submissions"] });
        queryClient.invalidateQueries({ queryKey: ["mentorship_matches"] });
        queryClient.invalidateQueries({ queryKey: ["incubation_cohort"] });
      }
    });
    return unsub;
  }, [queryClient]);

  return useQuery({
    queryKey: ["incubation_submissions", "mentor_queue", user?.id],
    queryFn: async (): Promise<MentorQueueSubmission[]> => {
      if (!user) return [];

      // Eagerly register database milestones so all Supabase UUIDs are known
      await ensureDatabaseMilestonesRegistered();

      const remoteItems: MentorQueueSubmission[] = [];

      const venturesMap = new Map<
        string,
        {
          id: string;
          business_name: string;
          owner_id: string;
          sector?: string;
          logo_url?: string | null;
        }
      >();
      const menteesMap = new Map<string, Pick<Profile, "id" | "full_name" | "profile_photo_url">>();

      // 1. Query mentorship_matches on the virtual incubation pathway
      try {
        const { data: matches } = await supabase
          .from("mentorship_matches")
          .select(
            "id, mentor_id, mentee_id, venture_id, status, goals, pathway, ventures(id, business_name, owner_id, sector, logo_url), mentee:profiles!mentorship_matches_mentee_id_fkey(id, full_name, profile_photo_url)",
          )
          .eq("pathway", "virtual_incubation");

        for (const match of matches ?? []) {
          const matchVentureId = match.venture_id || (match.ventures as any)?.id;
          if (match.ventures) {
            venturesMap.set(match.ventures.id, match.ventures as any);
          }
          if (match.mentee) {
            menteesMap.set(match.mentee_id, match.mentee as any);
            if ((match.ventures as any)?.owner_id) {
              menteesMap.set((match.ventures as any).owner_id, match.mentee as any);
            }
          }

          // Read deliverables from goals
          const fromGoals = parseSubmissionsFromMatchGoals(match.goals);
          for (const sub of fromGoals) {
            const targetVId = sub.venture_id || matchVentureId;
            const stageNum = (sub as any).stage_number || resolveStageNumber(sub);
            const m = getMilestoneDetails(stageNum);
            const v = (match.ventures as any) ||
              (targetVId ? venturesMap.get(targetVId) : null) || {
                id: targetVId || match.venture_id || match.mentee_id || match.id || "venture",
                business_name: "Youth Enterprise",
                owner_id: match.mentee_id || user.id,
              };
            const menteeProfile =
              (match.mentee as any) || (v?.owner_id ? menteesMap.get(v.owner_id) : null) || null;
            remoteItems.push({
              ...sub,
              venture_id: targetVId,
              stage_number: stageNum,
              milestone_id: m.id,
              ventures: v,
              mentee: menteeProfile,
              incubation_milestones: {
                id: m.id,
                stage_name: m.stage_name,
                stage_number: m.stage_number,
              },
            });
          }
        }
      } catch (err) {
        console.warn("Could not load mentorship matches for queue:", err);
      }

      // 2. Query direct incubation_submissions table
      try {
        const { data: dbSubs } = await supabase
          .from("incubation_submissions")
          .select(
            "*, ventures(id, business_name, owner_id, sector, logo_url), incubation_milestones(id, stage_name, stage_number)",
          )
          .order("created_at", { ascending: false });

        if (dbSubs && dbSubs.length > 0) {
          for (const sub of dbSubs) {
            const stageNum =
              (sub.incubation_milestones as any)?.stage_number ||
              (sub as any).stage_number ||
              resolveStageNumber(sub);
            const m = getMilestoneDetails(stageNum);
            if (sub.ventures) {
              venturesMap.set(sub.ventures.id, sub.ventures as any);
            }
            const menteeProfile = sub.ventures?.owner_id
              ? menteesMap.get(sub.ventures.owner_id)
              : null;
            remoteItems.push({
              ...(sub as any),
              venture_id: sub.venture_id,
              stage_number: stageNum,
              milestone_id: m.id,
              mentee: menteeProfile,
              incubation_milestones: {
                id: m.id,
                stage_name: m.stage_name,
                stage_number: m.stage_number,
              },
            });
          }
        }
      } catch (dbErr) {
        console.warn("Could not load incubation_submissions table:", dbErr);
      }

      // 3. Read local submissions
      const localSubs = getLocalSubmissions();
      // Fetch any missing ventures
      const allVentureIds = new Set<string>();
      for (const item of remoteItems) {
        if (item.venture_id) allVentureIds.add(item.venture_id);
      }
      for (const s of localSubs) {
        if (s.venture_id) allVentureIds.add(s.venture_id);
      }
      const missingVentureIds = Array.from(allVentureIds).filter((id) => !venturesMap.has(id));
      if (missingVentureIds.length > 0) {
        try {
          const { data: vList } = await supabase
            .from("ventures")
            .select("id, business_name, owner_id, sector, logo_url")
            .in("id", missingVentureIds);
          (vList ?? []).forEach((v) => venturesMap.set(v.id, v));
        } catch {
          // ignore
        }
      }

      // Fetch profiles for any owners not yet in menteesMap
      const allOwnerIds = Array.from(
        new Set(
          Array.from(venturesMap.values())
            .map((v) => v.owner_id)
            .filter(Boolean),
        ),
      );
      const missingProfileIds = allOwnerIds.filter((id) => !menteesMap.has(id));
      if (missingProfileIds.length > 0) {
        try {
          const { data: pList } = await supabase
            .from("profiles")
            .select("id, full_name, profile_photo_url")
            .in("id", missingProfileIds);
          (pList ?? []).forEach((p) => menteesMap.set(p.id, p));
        } catch {
          // ignore
        }
      }

      // Re-link ventures and mentees in remoteItems if missing or defaulted
      for (const item of remoteItems) {
        if (
          (!item.ventures || item.ventures.business_name === "Youth Enterprise") &&
          item.venture_id &&
          venturesMap.has(item.venture_id)
        ) {
          item.ventures = venturesMap.get(item.venture_id)!;
        }
        if (!item.mentee && item.ventures?.owner_id && menteesMap.has(item.ventures.owner_id)) {
          item.mentee = menteesMap.get(item.ventures.owner_id)!;
        }
      }

      const formattedLocal = localSubs.map((s) => {
        const stageNum = (s as any).stage_number || resolveStageNumber(s);
        const m = getMilestoneDetails(stageNum);
        const v = venturesMap.get(s.venture_id) || {
          id: s.venture_id,
          business_name: "Youth Enterprise",
          owner_id: user.id,
        };
        const menteeProfile = v.owner_id ? menteesMap.get(v.owner_id) : null;
        return {
          ...s,
          venture_id: s.venture_id,
          stage_number: stageNum,
          milestone_id: m.id,
          ventures: v,
          mentee: menteeProfile,
          incubation_milestones: {
            id: m.id,
            stage_name: m.stage_name,
            stage_number: m.stage_number,
          },
        };
      });

      // 4. Merge all by stage-unique key: venture_id + stage_number
      const queueMap = new Map<string, any>();
      for (const item of remoteItems) {
        const key = getSubmissionStageKey(item);
        if (!queueMap.has(key)) {
          queueMap.set(key, item);
        } else {
          const existing = queueMap.get(key);
          const itemTime = new Date(item.created_at || 0).getTime();
          const existTime = new Date(existing.created_at || 0).getTime();

          // Prioritize pending over previous revisions
          if (item.status === "pending" && existing.status === "needs_revision") {
            queueMap.set(key, {
              ...existing,
              ...item,
              mentee: item.mentee || existing.mentee,
              ventures: item.ventures || existing.ventures,
            });
          } else if (existing.status === "pending" && item.status === "needs_revision") {
            queueMap.set(key, {
              ...item,
              ...existing,
              mentee: existing.mentee || item.mentee,
              ventures: existing.ventures || item.ventures,
            });
          } else if (item.status === "complete" && existing.status !== "complete") {
            queueMap.set(key, {
              ...existing,
              ...item,
              mentee: item.mentee || existing.mentee,
              ventures: item.ventures || existing.ventures,
            });
          } else if (existing.status === "complete" && item.status !== "complete") {
            queueMap.set(key, {
              ...item,
              ...existing,
              mentee: existing.mentee || item.mentee,
              ventures: existing.ventures || item.ventures,
              submission_file_url: item.submission_file_url || existing.submission_file_url,
            });
          } else if (itemTime >= existTime || item.submission_file_url) {
            queueMap.set(key, {
              ...existing,
              ...item,
              mentee: item.mentee || existing.mentee,
              ventures: item.ventures || existing.ventures,
              submission_file_url: item.submission_file_url || existing.submission_file_url,
            });
          }
        }
      }

      for (const item of formattedLocal) {
        const key = getSubmissionStageKey(item);
        if (!queueMap.has(key)) {
          queueMap.set(key, item);
        } else {
          const existing = queueMap.get(key);
          const itemTime = new Date(item.created_at || 0).getTime();
          const existTime = new Date(existing.created_at || 0).getTime();

          if (item.status === "pending" && existing.status === "needs_revision") {
            queueMap.set(key, {
              ...existing,
              ...item,
              mentee: item.mentee || existing.mentee,
              ventures: item.ventures || existing.ventures,
            });
          } else if (item.status === "complete" && existing.status !== "complete") {
            queueMap.set(key, {
              ...existing,
              ...item,
              mentee: item.mentee || existing.mentee,
              ventures: item.ventures || existing.ventures,
            });
          } else if (existing.status === "complete" && item.status !== "complete") {
            queueMap.set(key, {
              ...item,
              ...existing,
              mentee: existing.mentee || item.mentee,
              ventures: existing.ventures || item.ventures,
              submission_file_url: item.submission_file_url || existing.submission_file_url,
            });
          } else if (itemTime >= existTime || item.submission_file_url) {
            queueMap.set(key, {
              ...existing,
              ...item,
              mentee: item.mentee || existing.mentee,
              ventures: item.ventures || existing.ventures,
              submission_file_url: item.submission_file_url || existing.submission_file_url,
            });
          }
        }
      }

      const finalQueue = Array.from(queueMap.values()).sort(
        (a, b) =>
          (a.incubation_milestones?.stage_number ?? 0) -
          (b.incubation_milestones?.stage_number ?? 0),
      );

      // Self-healing: if any local submissions belong to a match and the match cloud goals is missing it, sync it up
      try {
        const { data: matches } = await supabase
          .from("mentorship_matches")
          .select("id, goals, venture_id, mentee_id")
          .eq("pathway", "virtual_incubation");

        for (const match of matches ?? []) {
          const vId = match.venture_id;
          const matchSubmissions = finalQueue.filter(
            (s) => s.venture_id === vId || (s.ventures as any)?.owner_id === match.mentee_id,
          );
          if (matchSubmissions.length > 0) {
            const cloudList = parseSubmissionsFromMatchGoals(match.goals);
            if (cloudList.length < matchSubmissions.length) {
              const newGoals = encodeSubmissionsToMatchGoals(match.goals, matchSubmissions);
              const patch: Record<string, any> = { goals: newGoals };
              if (!match.venture_id && matchSubmissions[0].venture_id) {
                patch.venture_id = matchSubmissions[0].venture_id;
              }
              await supabase
                .from("mentorship_matches")
                .update(patch as any)
                .eq("id", match.id);
            }
          }
        }
      } catch {
        // ignore background self-healing sync
      }

      return finalQueue;
    },
    enabled: !!user,
  });
}
