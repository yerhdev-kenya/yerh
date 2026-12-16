import { useEffect, useMemo, useRef } from "react";
import { useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import type { NavigateFunction } from "react-router-dom";
import { toast } from "sonner";
import { supabase } from "@/lib/client";
import { useAuth, type AppUser } from "@/app/auth-context";
import type { PublicOpportunity } from "@/pages/opportunities/PublicOpportunitiesList";

const OPP_SESSION_STORAGE_KEY = "yerh_opp_session_id";
export const POST_AUTH_REDIRECT_KEY = "yerh_post_auth_redirect";

export function getOpportunitySessionId(): string {
  try {
    const existing = localStorage.getItem(OPP_SESSION_STORAGE_KEY);
    if (existing && existing.length >= 12) return existing;
    const generated =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? `opp_${crypto.randomUUID()}`
        : `opp_${Date.now()}_${Math.random().toString(36).slice(2, 12)}`;
    localStorage.setItem(OPP_SESSION_STORAGE_KEY, generated);
    return generated;
  } catch {
    return `opp_ephemeral_${Date.now()}`;
  }
}

export type OpportunityEventType = "card_click" | "detail_view" | "apply_click";

export async function recordOpportunityEvent(
  opportunityId: string,
  eventType: OpportunityEventType,
  source: string,
  metadata: Record<string, unknown> = {},
): Promise<string | null> {
  if (!opportunityId) return null;
  try {
    const { data, error } = await (supabase.rpc as any)("track_opportunity_event", {
      p_opportunity_id: opportunityId,
      p_event_type: eventType,
      p_source: source,
      p_session_id: getOpportunitySessionId(),
      p_metadata: metadata,
    });
    if (error) {
      console.warn(`[opportunity-tracking] ${eventType} warning:`, error.message);
      return null;
    }
    return (data as string) ?? null;
  } catch (err) {
    console.warn(`[opportunity-tracking] ${eventType} error:`, err);
    return null;
  }
}

/**
 * Non-blocking card-click tracker ("Showed Interest").
 * Never delays navigation when a user clicks an opportunity card.
 */
export function trackOpportunityCardClick(opportunityId: string, source: string): void {
  void recordOpportunityEvent(opportunityId, "card_click", source);
}

/**
 * Fires once per (opportunityId, userId ?? "anon") on detail page view.
 * When a user signs in via `/login?redirect=...` and lands back on the detail page,
 * this call automatically stitches their pre-login anonymous card click to their account.
 */
export function useTrackOpportunityDetailView(
  opportunityId: string | undefined,
  userId: string | undefined,
  source: string,
) {
  const queryClient = useQueryClient();
  const lastTrackedKey = useRef<string | null>(null);

  useEffect(() => {
    if (!opportunityId) return;
    const key = `${opportunityId}:${userId ?? "anon"}`;
    if (lastTrackedKey.current === key) return;
    lastTrackedKey.current = key;

    void recordOpportunityEvent(opportunityId, "detail_view", source).then(() => {
      if (userId) {
        queryClient.invalidateQueries({ queryKey: ["my_opportunity_interactions", userId] });
      }
    });
  }, [opportunityId, userId, source, queryClient]);
}

export interface MyOpportunityInteraction {
  opportunity_id: string;
  clicked_card: boolean;
  viewed_detail: boolean;
  applied: boolean;
  first_clicked_at: string | null;
  last_applied_at: string | null;
  apply_count: number;
}

export function useMyOpportunityInteractions() {
  const { user } = useAuth();

  const query = useQuery<MyOpportunityInteraction[]>({
    queryKey: ["my_opportunity_interactions", user?.id],
    enabled: !!user?.id,
    staleTime: 30_000,
    queryFn: async () => {
      const { data, error } = await (supabase.rpc as any)("get_my_opportunity_interactions");
      if (error) throw error;
      return (data ?? []) as MyOpportunityInteraction[];
    },
  });

  const { appliedIds, clickedIds, byOpportunityId } = useMemo(() => {
    const applied = new Set<string>();
    const clicked = new Set<string>();
    const map = new Map<string, MyOpportunityInteraction>();

    for (const row of query.data ?? []) {
      map.set(row.opportunity_id, row);
      if (row.applied) applied.add(row.opportunity_id);
      if (row.clicked_card || row.viewed_detail) clicked.add(row.opportunity_id);
    }

    return { appliedIds: applied, clickedIds: clicked, byOpportunityId: map };
  }, [query.data]);

  return {
    ...query,
    appliedIds,
    clickedIds,
    byOpportunityId,
  };
}

/**
 * Unified, loophole-free Apply handler:
 * - No email-typing modal ever opens.
 * - Unauthenticated users are redirected cleanly to `/login?redirect=<currentPath>`.
 * - Authenticated users have their `apply_click` attributed immediately while opening
 *   external URLs synchronously within the click gesture so mobile/Safari popup blockers
 *   never block the application tab.
 */
export function executeOpportunityApplication({
  opp,
  user,
  source,
  currentPath,
  navigate,
  queryClient,
  overrideUrl,
}: {
  opp: PublicOpportunity & { application_email?: string | null };
  user: AppUser | null;
  source: string;
  currentPath: string;
  navigate: NavigateFunction;
  queryClient: QueryClient;
  overrideUrl?: string;
}): void {
  const isClosed =
    opp.status === "closed" ||
    opp.status === "archived" ||
    (!opp.is_rolling && !!opp.deadline_at && new Date(opp.deadline_at) <= new Date());

  if (isClosed) {
    toast.error("Applications for this opportunity are closed.");
    return;
  }

  if (!user) {
    toast.info("Please sign in to your YERH account to apply in one click.");
    navigate(`/login?redirect=${encodeURIComponent(currentPath)}`);
    return;
  }

  const clickedLinkUrl = overrideUrl?.trim();
  if (clickedLinkUrl) {
    if (clickedLinkUrl.startsWith("mailto:")) {
      void recordOpportunityEvent(opp.id, "apply_click", source, {
        destination: "description_link",
        link_url: clickedLinkUrl,
      }).then(() => {
        queryClient.invalidateQueries({ queryKey: ["my_opportunity_interactions", user.id] });
        queryClient.invalidateQueries({ queryKey: ["opportunity_analytics_events"] });
      });
      window.location.href = clickedLinkUrl;
      toast.success("Application click recorded — opening your email client.");
      return;
    }

    if (clickedLinkUrl.startsWith("/")) {
      void recordOpportunityEvent(opp.id, "apply_click", source, {
        destination: "description_link",
        link_url: clickedLinkUrl,
      }).then(() => {
        queryClient.invalidateQueries({ queryKey: ["my_opportunity_interactions", user.id] });
        queryClient.invalidateQueries({ queryKey: ["opportunity_analytics_events"] });
      });
      toast.success("Application click recorded!");
      navigate(clickedLinkUrl);
      return;
    }

    window.open(clickedLinkUrl, "_blank", "noopener,noreferrer");
    void recordOpportunityEvent(opp.id, "apply_click", source, {
      destination: "description_link",
      link_url: clickedLinkUrl,
    }).then(() => {
      queryClient.invalidateQueries({ queryKey: ["my_opportunity_interactions", user.id] });
      queryClient.invalidateQueries({ queryKey: ["opportunity_analytics_events"] });
    });
    toast.success("Application opened in a new tab. Your application click has been recorded!");
    return;
  }

  const externalUrl = opp.external_url?.trim();
  const hasExternalUrl = !!externalUrl && externalUrl !== "#";
  const targetEmail = (opp.application_email || opp.contact_email || "").trim();
  const hasEmailApply =
    !hasExternalUrl &&
    (opp.application_method === "email" || !!opp.application_email || !!targetEmail);
  const internalPath = opp.internal_path?.trim();

  // Open external destination synchronously inside user click event to avoid popup blockers
  if (hasExternalUrl) {
    window.open(externalUrl, "_blank", "noopener,noreferrer");
  }

  void recordOpportunityEvent(opp.id, "apply_click", source, {
    destination: hasExternalUrl
      ? "external_url"
      : hasEmailApply
        ? "email"
        : internalPath
          ? "internal_path"
          : "instructions",
  }).then(() => {
    queryClient.invalidateQueries({ queryKey: ["my_opportunity_interactions", user.id] });
    queryClient.invalidateQueries({ queryKey: ["opportunity_analytics_events"] });
  });

  if (hasExternalUrl) {
    toast.success("Application opened in a new tab. Your application click has been recorded!");
    return;
  }

  if (hasEmailApply && targetEmail) {
    const subject = encodeURIComponent(`Application: ${opp.title}`);
    window.location.href = `mailto:${targetEmail}?subject=${subject}`;
    toast.success(`Application recorded — opening your email client for ${targetEmail}.`);
    return;
  }

  if (internalPath) {
    toast.success("Redirecting you to the application form…");
    navigate(internalPath);
    return;
  }

  toast.success(
    "Your application has been recorded under your YERH account! Follow any remaining instructions on this page.",
  );
}

export interface OpportunityAnalyticsEventRow {
  event_id: string;
  event_type: "card_click" | "detail_view" | "apply_click" | string;
  source: string;
  session_id: string | null;
  created_at: string;
  opportunity_id: string;
  opportunity_title: string;
  opportunity_slug: string;
  opportunity_category: string;
  organizer_name: string;
  opportunity_type: string;
  opportunity_status: string;
  location_mode: string;
  is_featured: boolean;
  deadline_at: string | null;
  is_rolling: boolean;
  user_id: string | null;
  is_authenticated: boolean;
  user_full_name: string;
  user_email: string | null;
  user_phone: string | null;
  user_gender: string | null;
  user_age_range: string | null;
  user_institution_status: string | null;
  user_county_location: string | null;
  user_role: string;
  user_joined_at: string | null;
}

export function useOpportunityAnalyticsEvents(enabled = true) {
  return useQuery<OpportunityAnalyticsEventRow[]>({
    queryKey: ["opportunity_analytics_events"],
    enabled,
    staleTime: 15_000,
    queryFn: async () => {
      const { data, error } = await (supabase.rpc as any)("get_opportunity_analytics_events");
      if (error) throw error;
      return (data ?? []) as OpportunityAnalyticsEventRow[];
    },
  });
}

export async function logOpportunityAnalyticsExport(
  action: string,
  opportunityId: string | null,
  recordCount: number,
): Promise<void> {
  try {
    await (supabase.rpc as any)("log_opportunity_analytics_export", {
      p_action: action,
      p_opportunity_id: opportunityId,
      p_record_count: recordCount,
    });
  } catch (err) {
    console.warn("[opportunity-analytics] export audit log warning:", err);
  }
}
