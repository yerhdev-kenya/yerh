// @ts-nocheck
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/client";
import { useAuth } from "@/app/auth-context";
import type { MeRecord, MeRecordInsert } from "@/lib/rows";
import { confidenceScoreFrom, type SurveyAnswers } from "@/config/surveys";

export function useMyMeRecords() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["me_records", "mine", user?.id],
    queryFn: async (): Promise<MeRecord[]> => {
      const { data, error } = await supabase
        .from("me_records")
        .select("*")
        .order("recorded_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
    enabled: !!user,
  });
}

export function useSubmitMeRecord() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: Omit<MeRecordInsert, "user_id">) => {
      if (!user) throw new Error("Sign in required.");
      const { error } = await supabase.from("me_records").insert({ ...input, user_id: user.id });
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["me_records"] }),
  });
}

export interface CohortLearnerRow {
  userId: string;
  learnerName: string;
  gender: string | null;
  progressPercentage: number;
  status: string;
  preSurveyDone: boolean;
  postSurveyDone: boolean;
  preConfidence: number | null;
  postConfidence: number | null;
  attended: boolean;
  certificateIssued: boolean;
}

/** Real per-learner cohort report for a single course (backs the admin Reports page). */
export function useCourseCohortReport(courseId: string | undefined) {
  return useQuery({
    queryKey: ["admin", "cohort_report", courseId],
    queryFn: async (): Promise<CohortLearnerRow[]> => {
      const { data: enrollments, error } = await supabase
        .from("course_enrollments")
        .select("user_id, progress_percentage, status, profiles(full_name, gender)")
        .eq("course_id", courseId!);
      if (error) throw error;

      const userIds = (enrollments ?? []).map((e) => e.user_id);
      if (userIds.length === 0) return [];

      const [{ data: records }, { data: certs }] = await Promise.all([
        supabase
          .from("me_records")
          .select("user_id, survey_type, survey_responses")
          .eq("reference_type", "course")
          .eq("reference_id", courseId!)
          .in("user_id", userIds),
        supabase
          .from("certificates")
          .select("user_id")
          .eq("certificate_type", "course")
          .eq("reference_id", courseId!)
          .in("user_id", userIds),
      ]);

      const certifiedUserIds = new Set((certs ?? []).map((c) => c.user_id));

      return ((enrollments as any[]) ?? []).map((e) => {
        const pre = records?.find(
          (r) => r.user_id === e.user_id && r.survey_type === "pre_training",
        );
        const post = records?.find(
          (r) => r.user_id === e.user_id && r.survey_type === "post_training",
        );
        const profile = (
          e as unknown as { profiles: { full_name: string; gender: string | null } | null }
        ).profiles;
        return {
          userId: e.user_id,
          learnerName: profile?.full_name ?? "Unknown",
          gender: profile?.gender ?? null,
          progressPercentage: e.progress_percentage,
          status: e.status,
          preSurveyDone: !!pre,
          postSurveyDone: !!post,
          preConfidence: pre ? confidenceScoreFrom(pre.survey_responses as SurveyAnswers) : null,
          postConfidence: post ? confidenceScoreFrom(post.survey_responses as SurveyAnswers) : null,
          attended: e.status !== "enrolled",
          certificateIssued: certifiedUserIds.has(e.user_id),
        };
      });
    },
    enabled: !!courseId,
  });
}

export interface MeDashboardData {
  totalParticipants: number;
  genderBreakdown: { gender: string; count: number }[];
  courseCompletions: number;
  courseEnrollments: number;
  eventAttendance: number;
  eventRegistrations: number;
  mentorshipMatches: number;
  incubationSubmissionsComplete: number;
  ventureCount: number;
  marketplaceListingCount: number;
  certificatesIssued: number;
  jobsCreated: number;
  revenueGenerated: number;
}

const GENDER_DISPLAY: Record<string, string> = {
  male: "Male",
  female: "Female",
  other: "Other",
  prefer_not_to_say: "Prefer not to say",
};

/**
 * Powers the admin M&E dashboard (YERH-ME-005) directly off live tables —
 * every number here is a real count, not a mock stat.
 */
export function useMeDashboard() {
  return useQuery({
    queryKey: ["admin", "me_dashboard"],
    queryFn: async (): Promise<MeDashboardData> => {
      const fetchAllProfileGenders = async () => {
        const allProfiles: { gender: string | null }[] = [];
        const pageSize = 1000;
        for (let from = 0; ; from += pageSize) {
          const { data, error } = await supabase
            .from("profiles")
            .select("gender")
            .order("id", { ascending: true })
            .range(from, from + pageSize - 1);
          if (error) throw error;
          const batch = (data ?? []) as { gender: string | null }[];
          allProfiles.push(...batch);
          if (batch.length < pageSize) break;
        }
        return allProfiles;
      };

      const [
        profileRows,
        enrollments,
        registrations,
        matches,
        submissions,
        ventures,
        listings,
        certificates,
        meRecords,
      ] = await Promise.all([
        fetchAllProfileGenders(),
        supabase.from("course_enrollments").select("status"),
        supabase.from("event_registrations").select("attended"),
        supabase.from("mentorship_matches").select("id"),
        supabase.from("incubation_submissions").select("status"),
        supabase.from("ventures").select("id"),
        supabase.from("marketplace_listings").select("id"),
        supabase.from("certificates").select("id"),
        supabase.from("me_records").select("jobs_created, revenue_milestone_kes"),
      ]);

      const genderCounts = new Map<string, number>();
      for (const p of profileRows) {
        const raw = (p.gender ?? "").trim().toLowerCase();
        const key = raw ? (GENDER_DISPLAY[raw] ?? p.gender!) : "Not stated";
        genderCounts.set(key, (genderCounts.get(key) ?? 0) + 1);
      }

      return {
        totalParticipants: profileRows.length,
        genderBreakdown: Array.from(genderCounts.entries()).map(([gender, count]) => ({
          gender,
          count,
        })),
        courseEnrollments: enrollments.data?.length ?? 0,
        courseCompletions: ((enrollments.data as any[]) ?? []).filter(
          (e) => e.status === "completed",
        ).length,
        eventRegistrations: registrations.data?.length ?? 0,
        eventAttendance: ((registrations.data as any[]) ?? []).filter((r) => r.attended).length,
        mentorshipMatches: matches.data?.length ?? 0,
        incubationSubmissionsComplete: ((submissions.data as any[]) ?? []).filter(
          (s) => s.status === "complete",
        ).length,
        ventureCount: ventures.data?.length ?? 0,
        marketplaceListingCount: listings.data?.length ?? 0,
        certificatesIssued: certificates.data?.length ?? 0,
        jobsCreated: ((meRecords.data as any[]) ?? []).reduce(
          (acc, curr) => acc + (curr.jobs_created || 0),
          0,
        ),
        revenueGenerated: ((meRecords.data as any[]) ?? []).reduce(
          (acc, curr) => acc + (curr.revenue_milestone_kes || 0),
          0,
        ),
      };
    },
  });
}
