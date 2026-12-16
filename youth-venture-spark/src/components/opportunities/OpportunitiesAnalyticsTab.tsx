import { useMemo, useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Pill, EmptyHint } from "@/components/shared";
import {
  useOpportunityAnalyticsEvents,
  logOpportunityAnalyticsExport,
  type OpportunityAnalyticsEventRow,
} from "@/hooks/useOpportunityTracking";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  Search,
  Download,
  FileSpreadsheet,
  FileText,
  MousePointerClick,
  CheckCircle2,
  TrendingUp,
  UserX,
  Users,
  RotateCcw,
  RefreshCw,
  Filter,
  ChevronDown,
  ChevronUp,
  Building2,
  Mail,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import * as XLSX from "xlsx";
import { jsPDF } from "jspdf";

const CHART_COLORS = ["#1a2a52", "#cfa84b", "#10b981", "#3b6fa0", "#f59e0b", "#ef4444"];

const ROLE_LABELS: Record<string, string> = {
  platform_admin: "Platform Admin",
  content_manager: "Content Manager",
  youth_entrepreneur: "Youth Entrepreneur",
  mentor: "Mentor",
  complementor: "Complementor / Partner",
  guest_public: "Guest / Student",
  anonymous: "Anonymous Visitor",
};

const GENDER_LABELS: Record<string, string> = {
  male: "Male",
  female: "Female",
  other: "Other",
  prefer_not_to_say: "Prefer not to say",
  unspecified: "Unspecified",
};

const SOURCE_LABELS: Record<string, string> = {
  public_hero: "Public Page (Featured Card)",
  public_grid: "Public Page (Card Grid)",
  dashboard_grid: "Dashboard (Card Grid)",
  public_detail: "Public Detail Page",
  dashboard_detail: "Dashboard Detail Page",
  directory_list: "Complementor Directory (Card)",
  directory_apply: "Complementor Directory (Apply)",
  direct: "Direct / Legacy",
};

function formatRole(role: string | null | undefined): string {
  if (!role) return "Unspecified";
  return ROLE_LABELS[role] ?? role.replace(/_/g, " ");
}

function formatGender(gender: string | null | undefined): string {
  if (!gender) return "Unspecified";
  return GENDER_LABELS[gender] ?? gender;
}

function formatSource(source: string | null | undefined): string {
  if (!source) return "Direct";
  return SOURCE_LABELS[source] ?? source.replace(/_/g, " ");
}

function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export type FunnelStageFilter =
  | "all"
  | "card_clicked"
  | "apply_clicked"
  | "interested_not_applied"
  | "converted_both"
  | "applied_direct";

export type DatePreset = "all" | "today" | "7d" | "30d" | "90d" | "custom";
export type AnalyticsViewMode = "funnel" | "opportunities" | "events";

export interface UserOpportunityFunnelRow {
  key: string;
  actorKey: string;
  userId: string | null;
  isAuthenticated: boolean;
  userFullName: string;
  userEmail: string | null;
  userPhone: string | null;
  userGender: string;
  userRole: string;
  userAgeRange: string;
  userInstitutionStatus: string;
  userCountyLocation: string;
  opportunityId: string;
  opportunityTitle: string;
  opportunitySlug: string;
  opportunityCategory: string;
  organizerName: string;
  opportunityType: string;
  opportunityStatus: string;
  clickedCard: boolean;
  viewedDetail: boolean;
  clickedApply: boolean;
  cardClickCount: number;
  detailViewCount: number;
  applyClickCount: number;
  firstCardClickAt: string | null;
  lastCardClickAt: string | null;
  firstApplyAt: string | null;
  lastApplyAt: string | null;
  lastActivityAt: string;
  sources: string[];
  funnelStatus:
    | "Converted (Card → Apply)"
    | "Applied (Direct Link)"
    | "Interested (Card Click Only)"
    | "Viewed Detail Only";
}

export interface OpportunityPerformanceRow {
  opportunityId: string;
  title: string;
  organizerName: string;
  category: string;
  opportunityType: string;
  status: string;
  totalCardClicks: number;
  uniqueCardClickers: number;
  authenticatedCardClickers: number;
  anonymousCardClickers: number;
  totalApplyClicks: number;
  uniqueApplicants: number;
  interestedNotApplied: number;
  conversionRatePct: number;
  lastActivityAt: string | null;
}

interface OpportunitiesAnalyticsTabProps {
  opportunities: any[];
  initialOpportunityId?: string;
  onClearInitialOpportunity?: () => void;
}

export function OpportunitiesAnalyticsTab({
  opportunities,
  initialOpportunityId,
  onClearInitialOpportunity,
}: OpportunitiesAnalyticsTabProps) {
  const { data: events = [], isLoading, isFetching, refetch } = useOpportunityAnalyticsEvents(true);

  // Multi-angle filter states
  const [search, setSearch] = useState("");
  const [opportunityFilter, setOpportunityFilter] = useState<string>(initialOpportunityId || "all");
  const [funnelFilter, setFunnelFilter] = useState<FunnelStageFilter>("all");
  const [datePreset, setDatePreset] = useState<DatePreset>("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [oppStatusFilter, setOppStatusFilter] = useState("all");
  const [oppTypeFilter, setOppTypeFilter] = useState("all");
  const [authFilter, setAuthFilter] = useState<"all" | "authenticated" | "anonymous">("all");
  const [genderFilter, setGenderFilter] = useState("all");
  const [roleFilter, setRoleFilter] = useState("all");
  const [institutionFilter, setInstitutionFilter] = useState("all");
  const [ageRangeFilter, setAgeRangeFilter] = useState("all");
  const [countyFilter, setCountyFilter] = useState("all");
  const [sourceSurfaceFilter, setSourceSurfaceFilter] = useState("all");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [viewMode, setViewMode] = useState<AnalyticsViewMode>("funnel");

  useEffect(() => {
    if (initialOpportunityId) {
      setOpportunityFilter(initialOpportunityId);
    }
  }, [initialOpportunityId]);

  // Dynamic filter option lists built from opportunities + tracked profiles
  const filterOptions = useMemo(() => {
    const categories = new Set<string>();
    const institutions = new Set<string>();
    const ageRanges = new Set<string>();
    const counties = new Set<string>();
    const roles = new Set<string>();

    for (const o of opportunities) {
      const cat = (o.category || "").trim();
      if (cat) categories.add(cat);
    }
    for (const e of events) {
      if (e.opportunity_category && e.opportunity_category !== "Uncategorized") {
        categories.add(e.opportunity_category);
      }
      if (e.user_institution_status?.trim()) institutions.add(e.user_institution_status.trim());
      if (e.user_age_range?.trim()) ageRanges.add(e.user_age_range.trim());
      if (e.user_county_location?.trim()) counties.add(e.user_county_location.trim());
      if (e.user_role?.trim()) roles.add(e.user_role.trim());
    }

    return {
      categories: Array.from(categories).sort(),
      institutions: Array.from(institutions).sort(),
      ageRanges: Array.from(ageRanges).sort(),
      counties: Array.from(counties).sort(),
      roles: Array.from(
        new Set([
          "guest_public",
          "youth_entrepreneur",
          "mentor",
          "complementor",
          "content_manager",
          "platform_admin",
          "anonymous",
          ...roles,
        ]),
      ),
    };
  }, [opportunities, events]);

  // Date window calculation
  const dateBounds = useMemo(() => {
    const now = new Date();
    let start: Date | null = null;
    let end: Date | null = null;

    if (datePreset === "today") {
      start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
    } else if (datePreset === "7d") {
      start = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    } else if (datePreset === "30d") {
      start = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    } else if (datePreset === "90d") {
      start = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
    } else if (datePreset === "custom") {
      if (dateFrom) start = new Date(`${dateFrom}T00:00:00`);
      if (dateTo) end = new Date(`${dateTo}T23:59:59.999`);
    }
    return { start, end };
  }, [datePreset, dateFrom, dateTo]);

  // Step 1: Filter raw events by date, opportunity, demographic & surface attributes
  const baseFilteredEvents = useMemo(() => {
    const q = search.trim().toLowerCase();

    return events.filter((ev) => {
      const ts = new Date(ev.created_at);
      if (dateBounds.start && ts < dateBounds.start) return false;
      if (dateBounds.end && ts > dateBounds.end) return false;

      if (opportunityFilter !== "all" && ev.opportunity_id !== opportunityFilter) return false;

      if (categoryFilter !== "all") {
        const evCat = ev.opportunity_category || "Uncategorized";
        if (evCat !== categoryFilter) return false;
      }

      if (oppStatusFilter !== "all" && ev.opportunity_status !== oppStatusFilter) return false;
      if (oppTypeFilter !== "all" && ev.opportunity_type !== oppTypeFilter) return false;

      if (authFilter === "authenticated" && !ev.is_authenticated) return false;
      if (authFilter === "anonymous" && ev.is_authenticated) return false;

      const normGender = ev.user_gender?.trim() || "unspecified";
      if (genderFilter !== "all" && normGender !== genderFilter) return false;

      const normRole = ev.user_role?.trim() || "anonymous";
      if (roleFilter !== "all" && normRole !== roleFilter) return false;

      const normInst = ev.user_institution_status?.trim() || "unspecified";
      if (institutionFilter !== "all" && normInst !== institutionFilter) return false;

      const normAge = ev.user_age_range?.trim() || "unspecified";
      if (ageRangeFilter !== "all" && normAge !== ageRangeFilter) return false;

      const normCounty = ev.user_county_location?.trim() || "unspecified";
      if (countyFilter !== "all" && normCounty !== countyFilter) return false;

      if (sourceSurfaceFilter !== "all") {
        if (sourceSurfaceFilter === "public" && !ev.source.startsWith("public")) return false;
        if (sourceSurfaceFilter === "dashboard" && !ev.source.startsWith("dashboard")) return false;
        if (sourceSurfaceFilter === "directory" && !ev.source.startsWith("directory")) return false;
      }

      if (q) {
        const haystack = [
          ev.user_full_name,
          ev.user_email,
          ev.user_phone,
          ev.user_county_location,
          ev.opportunity_title,
          ev.organizer_name,
          ev.opportunity_category,
          formatRole(ev.user_role),
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });
  }, [
    events,
    dateBounds,
    opportunityFilter,
    categoryFilter,
    oppStatusFilter,
    oppTypeFilter,
    authFilter,
    genderFilter,
    roleFilter,
    institutionFilter,
    ageRangeFilter,
    countyFilter,
    sourceSurfaceFilter,
    search,
  ]);

  // Step 2: Build User × Opportunity Funnel rows from baseFilteredEvents, then apply funnelFilter
  const allFunnelRows = useMemo<UserOpportunityFunnelRow[]>(() => {
    const map = new Map<string, UserOpportunityFunnelRow>();

    for (const ev of baseFilteredEvents) {
      const actorKey = ev.user_id
        ? `user:${ev.user_id}`
        : ev.user_email
          ? `email:${ev.user_email.toLowerCase()}`
          : `anon:${ev.session_id || ev.event_id}`;
      const pairKey = `${actorKey}::${ev.opportunity_id}`;

      let entry = map.get(pairKey);
      if (!entry) {
        entry = {
          key: pairKey,
          actorKey,
          userId: ev.user_id,
          isAuthenticated: ev.is_authenticated,
          userFullName: ev.user_full_name || "Anonymous Visitor",
          userEmail: ev.user_email,
          userPhone: ev.user_phone,
          userGender: ev.user_gender?.trim() || "unspecified",
          userRole: ev.user_role?.trim() || "anonymous",
          userAgeRange: ev.user_age_range?.trim() || "unspecified",
          userInstitutionStatus: ev.user_institution_status?.trim() || "unspecified",
          userCountyLocation: ev.user_county_location?.trim() || "unspecified",
          opportunityId: ev.opportunity_id,
          opportunityTitle: ev.opportunity_title,
          opportunitySlug: ev.opportunity_slug,
          opportunityCategory: ev.opportunity_category || "Uncategorized",
          organizerName: ev.organizer_name,
          opportunityType: ev.opportunity_type,
          opportunityStatus: ev.opportunity_status,
          clickedCard: false,
          viewedDetail: false,
          clickedApply: false,
          cardClickCount: 0,
          detailViewCount: 0,
          applyClickCount: 0,
          firstCardClickAt: null,
          lastCardClickAt: null,
          firstApplyAt: null,
          lastApplyAt: null,
          lastActivityAt: ev.created_at,
          sources: [],
          funnelStatus: "Viewed Detail Only",
        };
        map.set(pairKey, entry);
      }

      if (new Date(ev.created_at) > new Date(entry.lastActivityAt)) {
        entry.lastActivityAt = ev.created_at;
      }
      if (!entry.sources.includes(ev.source)) {
        entry.sources.push(ev.source);
      }

      if (ev.event_type === "card_click") {
        entry.clickedCard = true;
        entry.cardClickCount += 1;
        if (!entry.firstCardClickAt || new Date(ev.created_at) < new Date(entry.firstCardClickAt)) {
          entry.firstCardClickAt = ev.created_at;
        }
        if (!entry.lastCardClickAt || new Date(ev.created_at) > new Date(entry.lastCardClickAt)) {
          entry.lastCardClickAt = ev.created_at;
        }
      } else if (ev.event_type === "detail_view") {
        entry.viewedDetail = true;
        entry.detailViewCount += 1;
      } else if (ev.event_type === "apply_click") {
        entry.clickedApply = true;
        entry.applyClickCount += 1;
        if (!entry.firstApplyAt || new Date(ev.created_at) < new Date(entry.firstApplyAt)) {
          entry.firstApplyAt = ev.created_at;
        }
        if (!entry.lastApplyAt || new Date(ev.created_at) > new Date(entry.lastApplyAt)) {
          entry.lastApplyAt = ev.created_at;
        }
      }
    }

    const rows = Array.from(map.values());
    for (const r of rows) {
      if (r.clickedCard && r.clickedApply) {
        r.funnelStatus = "Converted (Card → Apply)";
      } else if (r.clickedApply) {
        r.funnelStatus = "Applied (Direct Link)";
      } else if (r.clickedCard) {
        r.funnelStatus = "Interested (Card Click Only)";
      } else {
        r.funnelStatus = "Viewed Detail Only";
      }
    }

    rows.sort(
      (a, b) => new Date(b.lastActivityAt).getTime() - new Date(a.lastActivityAt).getTime(),
    );
    return rows;
  }, [baseFilteredEvents]);

  const filteredFunnelRows = useMemo(() => {
    return allFunnelRows.filter((row) => {
      switch (funnelFilter) {
        case "card_clicked":
          return row.clickedCard;
        case "apply_clicked":
          return row.clickedApply;
        case "interested_not_applied":
          return row.clickedCard && !row.clickedApply;
        case "converted_both":
          return row.clickedCard && row.clickedApply;
        case "applied_direct":
          return !row.clickedCard && row.clickedApply;
        default:
          return true;
      }
    });
  }, [allFunnelRows, funnelFilter]);

  const filteredEventRows = useMemo(() => {
    if (funnelFilter === "all") return baseFilteredEvents;
    const allowedPairKeys = new Set(filteredFunnelRows.map((r) => r.key));
    return baseFilteredEvents.filter((ev) => {
      if (funnelFilter === "card_clicked" && ev.event_type !== "card_click") return false;
      if (funnelFilter === "apply_clicked" && ev.event_type !== "apply_click") return false;
      const actorKey = ev.user_id
        ? `user:${ev.user_id}`
        : ev.user_email
          ? `email:${ev.user_email.toLowerCase()}`
          : `anon:${ev.session_id || ev.event_id}`;
      return allowedPairKeys.has(`${actorKey}::${ev.opportunity_id}`);
    });
  }, [baseFilteredEvents, filteredFunnelRows, funnelFilter]);

  // Step 3: Per-Opportunity performance summary
  const opportunitySummaries = useMemo<OpportunityPerformanceRow[]>(() => {
    const byOpp = new Map<string, OpportunityPerformanceRow>();
    const q = search.trim().toLowerCase();

    // Seed with matching opportunities so zero-click opportunities are also visible when no user-only filter is active
    const hasUserSpecificFilter =
      authFilter !== "all" ||
      genderFilter !== "all" ||
      roleFilter !== "all" ||
      institutionFilter !== "all" ||
      ageRangeFilter !== "all" ||
      countyFilter !== "all" ||
      funnelFilter !== "all";

    if (!hasUserSpecificFilter) {
      for (const o of opportunities) {
        if (opportunityFilter !== "all" && o.id !== opportunityFilter) continue;
        const cat = (o.category || "").trim() || "Uncategorized";
        if (categoryFilter !== "all" && cat !== categoryFilter) continue;
        if (oppStatusFilter !== "all" && o.status !== oppStatusFilter) continue;
        if (oppTypeFilter !== "all" && o.opportunity_type !== oppTypeFilter) continue;
        if (q && !`${o.title} ${o.organizer_name} ${cat}`.toLowerCase().includes(q)) {
          continue;
        }
        byOpp.set(o.id, {
          opportunityId: o.id,
          title: o.title,
          organizerName: o.organizer_name,
          category: cat,
          opportunityType: o.opportunity_type,
          status: o.status,
          totalCardClicks: 0,
          uniqueCardClickers: 0,
          authenticatedCardClickers: 0,
          anonymousCardClickers: 0,
          totalApplyClicks: 0,
          uniqueApplicants: 0,
          interestedNotApplied: 0,
          conversionRatePct: 0,
          lastActivityAt: null,
        });
      }
    }

    for (const row of filteredFunnelRows) {
      let summary = byOpp.get(row.opportunityId);
      if (!summary) {
        summary = {
          opportunityId: row.opportunityId,
          title: row.opportunityTitle,
          organizerName: row.organizerName,
          category: row.opportunityCategory,
          opportunityType: row.opportunityType,
          status: row.opportunityStatus,
          totalCardClicks: 0,
          uniqueCardClickers: 0,
          authenticatedCardClickers: 0,
          anonymousCardClickers: 0,
          totalApplyClicks: 0,
          uniqueApplicants: 0,
          interestedNotApplied: 0,
          conversionRatePct: 0,
          lastActivityAt: null,
        };
        byOpp.set(row.opportunityId, summary);
      }

      summary.totalCardClicks += row.cardClickCount;
      summary.totalApplyClicks += row.applyClickCount;

      if (row.clickedCard) {
        summary.uniqueCardClickers += 1;
        if (row.isAuthenticated) summary.authenticatedCardClickers += 1;
        else summary.anonymousCardClickers += 1;
      }
      if (row.clickedApply) {
        summary.uniqueApplicants += 1;
      }
      if (row.clickedCard && !row.clickedApply) {
        summary.interestedNotApplied += 1;
      }
      if (
        !summary.lastActivityAt ||
        new Date(row.lastActivityAt) > new Date(summary.lastActivityAt)
      ) {
        summary.lastActivityAt = row.lastActivityAt;
      }
    }

    const list = Array.from(byOpp.values());
    for (const s of list) {
      const denom = Math.max(s.uniqueCardClickers, s.uniqueApplicants);
      s.conversionRatePct =
        s.uniqueCardClickers > 0
          ? Math.round((s.uniqueApplicants / denom) * 100)
          : s.uniqueApplicants > 0
            ? 100
            : 0;
    }

    list.sort(
      (a, b) =>
        b.uniqueApplicants - a.uniqueApplicants ||
        b.uniqueCardClickers - a.uniqueCardClickers ||
        a.title.localeCompare(b.title),
    );
    return list;
  }, [
    opportunities,
    filteredFunnelRows,
    opportunityFilter,
    categoryFilter,
    oppStatusFilter,
    oppTypeFilter,
    authFilter,
    genderFilter,
    roleFilter,
    institutionFilter,
    ageRangeFilter,
    countyFilter,
    funnelFilter,
    search,
  ]);

  // Step 4: KPI stats
  const kpis = useMemo(() => {
    const uniqueInterestedActors = new Set<string>();
    const uniqueApplicantActors = new Set<string>();
    let totalCardClicks = 0;
    let totalApplyClicks = 0;
    let interestedOnlyPairs = 0;
    let convertedPairs = 0;
    let authenticatedPairs = 0;

    for (const r of filteredFunnelRows) {
      totalCardClicks += r.cardClickCount;
      totalApplyClicks += r.applyClickCount;
      if (r.isAuthenticated) authenticatedPairs += 1;
      if (r.clickedCard) uniqueInterestedActors.add(r.actorKey);
      if (r.clickedApply) uniqueApplicantActors.add(r.actorKey);
      if (r.clickedCard && !r.clickedApply) interestedOnlyPairs += 1;
      if (r.clickedCard && r.clickedApply) convertedPairs += 1;
    }

    const cardPairs = filteredFunnelRows.filter((r) => r.clickedCard).length;
    const conversionPct =
      cardPairs > 0
        ? Math.round((convertedPairs / cardPairs) * 100)
        : uniqueApplicantActors.size > 0
          ? 100
          : 0;

    const identifiedPct =
      filteredFunnelRows.length > 0
        ? Math.round((authenticatedPairs / filteredFunnelRows.length) * 100)
        : 0;

    return {
      uniqueCardClickers: uniqueInterestedActors.size,
      totalCardClicks,
      uniqueApplicants: uniqueApplicantActors.size,
      totalApplyClicks,
      conversionPct,
      interestedOnlyPairs,
      convertedPairs,
      identifiedPct,
    };
  }, [filteredFunnelRows]);

  // Step 5: Chart datasets
  const dailyTrendData = useMemo(() => {
    const buckets = new Map<
      string,
      { dateKey: string; label: string; cardClicks: number; applyClicks: number }
    >();
    for (const ev of filteredEventRows) {
      if (ev.event_type !== "card_click" && ev.event_type !== "apply_click") continue;
      const d = new Date(ev.created_at);
      const dateKey = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      const b = buckets.get(dateKey) ?? { dateKey, label, cardClicks: 0, applyClicks: 0 };
      if (ev.event_type === "card_click") b.cardClicks += 1;
      if (ev.event_type === "apply_click") b.applyClicks += 1;
      buckets.set(dateKey, b);
    }
    return Array.from(buckets.values())
      .sort((a, b) => a.dateKey.localeCompare(b.dateKey))
      .slice(-21);
  }, [filteredEventRows]);

  const topOpportunitiesChartData = useMemo(() => {
    return opportunitySummaries
      .filter((s) => s.uniqueCardClickers > 0 || s.uniqueApplicants > 0)
      .slice(0, 8)
      .map((s) => ({
        name: s.title.length > 24 ? `${s.title.slice(0, 22)}…` : s.title,
        "Card Clicks (Interest)": s.uniqueCardClickers,
        "Clicked Apply": s.uniqueApplicants,
      }));
  }, [opportunitySummaries]);

  const genderBreakdownData = useMemo(() => {
    const counts = new Map<string, number>();
    for (const r of filteredFunnelRows) {
      const label = formatGender(r.userGender);
      counts.set(label, (counts.get(label) ?? 0) + 1);
    }
    return Array.from(counts.entries()).map(([name, value]) => ({ name, value }));
  }, [filteredFunnelRows]);

  // Active filter count
  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (search.trim()) count++;
    if (opportunityFilter !== "all") count++;
    if (funnelFilter !== "all") count++;
    if (datePreset !== "all") count++;
    if (categoryFilter !== "all") count++;
    if (oppStatusFilter !== "all") count++;
    if (oppTypeFilter !== "all") count++;
    if (authFilter !== "all") count++;
    if (genderFilter !== "all") count++;
    if (roleFilter !== "all") count++;
    if (institutionFilter !== "all") count++;
    if (ageRangeFilter !== "all") count++;
    if (countyFilter !== "all") count++;
    if (sourceSurfaceFilter !== "all") count++;
    return count;
  }, [
    search,
    opportunityFilter,
    funnelFilter,
    datePreset,
    categoryFilter,
    oppStatusFilter,
    oppTypeFilter,
    authFilter,
    genderFilter,
    roleFilter,
    institutionFilter,
    ageRangeFilter,
    countyFilter,
    sourceSurfaceFilter,
  ]);

  const resetAllFilters = () => {
    setSearch("");
    setOpportunityFilter("all");
    setFunnelFilter("all");
    setDatePreset("all");
    setDateFrom("");
    setDateTo("");
    setCategoryFilter("all");
    setOppStatusFilter("all");
    setOppTypeFilter("all");
    setAuthFilter("all");
    setGenderFilter("all");
    setRoleFilter("all");
    setInstitutionFilter("all");
    setAgeRangeFilter("all");
    setCountyFilter("all");
    setSourceSurfaceFilter("all");
    onClearInitialOpportunity?.();
  };

  // Export formatters
  const buildFunnelExportRows = () =>
    filteredFunnelRows.map((r) => ({
      "User Name": r.userFullName,
      Email: r.userEmail ?? "Anonymous",
      Phone: r.userPhone ?? "—",
      "Account State": r.isAuthenticated ? "Signed In" : "Anonymous",
      Role: formatRole(r.userRole),
      Gender: formatGender(r.userGender),
      "Institution Status": r.userInstitutionStatus,
      "Age Range": r.userAgeRange,
      "County / Location": r.userCountyLocation,
      Opportunity: r.opportunityTitle,
      Organizer: r.organizerName,
      Category: r.opportunityCategory,
      "Opportunity Status": r.opportunityStatus,
      "Clicked Card (Showed Interest)": r.clickedCard ? "Yes" : "No",
      "Card Click Count": r.cardClickCount,
      "First Card Click": formatDateTime(r.firstCardClickAt),
      "Clicked Apply": r.clickedApply ? "Yes" : "No",
      "Apply Click Count": r.applyClickCount,
      "Last Applied At": formatDateTime(r.lastApplyAt),
      "Funnel Status": r.funnelStatus,
      "Traffic Surfaces": r.sources.map(formatSource).join("; "),
      "Last Activity": formatDateTime(r.lastActivityAt),
    }));

  const buildSummaryExportRows = () =>
    opportunitySummaries.map((s) => ({
      Opportunity: s.title,
      Organizer: s.organizerName,
      Category: s.category,
      Type: s.opportunityType,
      Status: s.status,
      "Unique Card Clickers (Interest)": s.uniqueCardClickers,
      "Signed-In Card Clickers": s.authenticatedCardClickers,
      "Anonymous Card Clickers": s.anonymousCardClickers,
      "Total Card Clicks": s.totalCardClicks,
      "Unique Applicants (Clicked Apply)": s.uniqueApplicants,
      "Total Apply Clicks": s.totalApplyClicks,
      "Interested Only (Not Applied)": s.interestedNotApplied,
      "Conversion Rate (%)": `${s.conversionRatePct}%`,
      "Last Activity": formatDateTime(s.lastActivityAt),
    }));

  const buildEventExportRows = () =>
    filteredEventRows.map((ev) => ({
      Timestamp: formatDateTime(ev.created_at),
      Action:
        ev.event_type === "card_click"
          ? "Clicked Card (Showed Interest)"
          : ev.event_type === "apply_click"
            ? "Clicked Apply"
            : "Viewed Detail Page",
      Surface: formatSource(ev.source),
      "User Name": ev.user_full_name,
      Email: ev.user_email ?? "Anonymous",
      Phone: ev.user_phone ?? "—",
      Role: formatRole(ev.user_role),
      Gender: formatGender(ev.user_gender),
      "Institution Status": ev.user_institution_status ?? "Unspecified",
      "Age Range": ev.user_age_range ?? "Unspecified",
      County: ev.user_county_location ?? "Unspecified",
      Opportunity: ev.opportunity_title,
      Organizer: ev.organizer_name,
      Category: ev.opportunity_category,
    }));

  const handleExportCsv = () => {
    const rows =
      viewMode === "opportunities"
        ? buildSummaryExportRows()
        : viewMode === "events"
          ? buildEventExportRows()
          : buildFunnelExportRows();

    if (rows.length === 0) {
      toast.info("No matching records to export for the current filters.");
      return;
    }

    const headers = Object.keys(rows[0]);
    const csvLines = [
      headers,
      ...rows.map((row) => headers.map((h) => String((row as Record<string, unknown>)[h] ?? ""))),
    ]
      .map((line) => line.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(","))
      .join("\n");

    const blob = new Blob(["\uFEFF" + csvLines], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    const stamp = new Date().toISOString().slice(0, 10);
    a.download = `yerh_opportunities_${viewMode}_${stamp}.csv`;
    a.click();
    URL.revokeObjectURL(url);

    void logOpportunityAnalyticsExport(
      `export_csv_${viewMode}`,
      opportunityFilter !== "all" ? opportunityFilter : null,
      rows.length,
    );
    toast.success(`Exported ${rows.length} rows to CSV.`);
  };

  const handleExportExcel = () => {
    const funnelData = buildFunnelExportRows();
    const summaryData = buildSummaryExportRows();
    const eventData = buildEventExportRows();

    if (funnelData.length === 0 && summaryData.length === 0) {
      toast.info("No matching records to export for the current filters.");
      return;
    }

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.json_to_sheet(
        funnelData.length
          ? funnelData
          : [{ Note: "No user funnel activity matches active filters" }],
      ),
      "User Interest & Applies",
    );
    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.json_to_sheet(
        summaryData.length ? summaryData : [{ Note: "No opportunities match active filters" }],
      ),
      "Opportunity Summary",
    );
    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.json_to_sheet(
        eventData.length ? eventData : [{ Note: "No raw events match active filters" }],
      ),
      "Raw Event Stream",
    );
    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.json_to_sheet([
        { Filter: "Generated At", Value: new Date().toISOString() },
        { Filter: "Search Query", Value: search || "None" },
        {
          Filter: "Opportunity",
          Value:
            opportunityFilter === "all"
              ? "All Opportunities"
              : opportunities.find((o) => o.id === opportunityFilter)?.title || opportunityFilter,
        },
        { Filter: "Funnel Filter", Value: funnelFilter },
        {
          Filter: "Date Window",
          Value: datePreset === "custom" ? `${dateFrom} to ${dateTo}` : datePreset,
        },
        { Filter: "Category", Value: categoryFilter },
        { Filter: "Account State", Value: authFilter },
        { Filter: "Gender", Value: genderFilter },
        { Filter: "User Role", Value: roleFilter },
        { Filter: "Institution", Value: institutionFilter },
        { Filter: "Age Range", Value: ageRangeFilter },
        { Filter: "County", Value: countyFilter },
        { Filter: "Surface", Value: sourceSurfaceFilter },
      ]),
      "Applied Filters",
    );

    const stamp = new Date().toISOString().slice(0, 10);
    XLSX.writeFile(wb, `yerh_opportunities_analytics_${stamp}.xlsx`);

    void logOpportunityAnalyticsExport(
      "export_xlsx_workbook",
      opportunityFilter !== "all" ? opportunityFilter : null,
      funnelData.length || summaryData.length,
    );
    toast.success("Multi-sheet Excel analytics workbook exported.");
  };

  const handleExportPdf = () => {
    if (filteredFunnelRows.length === 0 && opportunitySummaries.length === 0) {
      toast.info("No matching records to export for the current filters.");
      return;
    }

    const doc = new jsPDF({ orientation: "landscape", unit: "pt" });
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();

    doc.setFontSize(15);
    doc.setTextColor(26, 42, 82);
    doc.text("YERH — Opportunities Engagement & Application Analytics", 36, 38);

    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text(
      `Generated: ${new Date().toLocaleString()}  |  Active Filters: ${activeFilterCount}  |  Unique Card Clickers: ${kpis.uniqueCardClickers}  |  Unique Applicants: ${kpis.uniqueApplicants}  |  Conversion: ${kpis.conversionPct}%`,
      36,
      56,
    );

    let y = 82;
    doc.setFontSize(11);
    doc.setTextColor(26, 42, 82);
    doc.text("User Interest (Card Clicks) vs Applications (Apply Clicks)", 36, y);
    y += 18;

    const cols = [
      { label: "User", x: 36, max: 22 },
      { label: "Email", x: 155, max: 28 },
      { label: "Phone", x: 305, max: 15 },
      { label: "Gender / Role", x: 385, max: 20 },
      { label: "Opportunity", x: 495, max: 28 },
      { label: "Clicked Card?", x: 645, max: 14 },
      { label: "Clicked Apply?", x: 720, max: 18 },
    ];

    doc.setFontSize(8.5);
    doc.setTextColor(71, 85, 105);
    cols.forEach((c) => doc.text(c.label, c.x, y));
    y += 6;
    doc.setDrawColor(226, 232, 240);
    doc.line(36, y, pageWidth - 36, y);
    y += 14;

    doc.setTextColor(15, 23, 42);
    for (const r of filteredFunnelRows) {
      if (y > pageHeight - 40) {
        doc.addPage();
        y = 40;
      }
      const clip = (val: string, len: number) =>
        val.length > len ? `${val.slice(0, len - 1)}…` : val;

      doc.text(clip(r.userFullName, cols[0].max), cols[0].x, y);
      doc.text(clip(r.userEmail ?? "Anonymous", cols[1].max), cols[1].x, y);
      doc.text(clip(r.userPhone ?? "—", cols[2].max), cols[2].x, y);
      doc.text(
        clip(`${formatGender(r.userGender)} · ${formatRole(r.userRole)}`, cols[3].max),
        cols[3].x,
        y,
      );
      doc.text(clip(r.opportunityTitle, cols[4].max), cols[4].x, y);
      doc.text(r.clickedCard ? `Yes (${r.cardClickCount}x)` : "No", cols[5].x, y);
      doc.text(r.clickedApply ? `Yes (${r.applyClickCount}x)` : "No", cols[6].x, y);
      y += 15;
    }

    const stamp = new Date().toISOString().slice(0, 10);
    doc.save(`yerh_opportunities_analytics_${stamp}.pdf`);

    void logOpportunityAnalyticsExport(
      "export_pdf_report",
      opportunityFilter !== "all" ? opportunityFilter : null,
      filteredFunnelRows.length,
    );
    toast.success("PDF analytics report exported.");
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-24 rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-44 rounded-xl" />
        <Skeleton className="h-80 rounded-xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Multi-Angle Filter Control Panel (Collapsible) */}
      <div className="card-soft p-4 sm:p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setFiltersOpen((v) => !v)}
            aria-expanded={filtersOpen}
            className="flex items-center gap-2.5 text-left group w-fit"
          >
            <div className="size-8 rounded-lg bg-navy/5 group-hover:bg-gold/15 flex items-center justify-center transition-colors">
              <Filter className="size-4 text-gold" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-display font-bold text-base text-navy group-hover:text-gold transition-colors">
                  Multi-Angle Analytics Filters
                </h3>
                {activeFilterCount > 0 && (
                  <Pill tone="gold" className="text-[11px]">
                    {activeFilterCount} active
                  </Pill>
                )}
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground group-hover:text-navy ml-1">
                  {filtersOpen ? (
                    <>
                      Hide <ChevronUp className="size-3.5" />
                    </>
                  ) : (
                    <>
                      Show <ChevronDown className="size-3.5" />
                    </>
                  )}
                </span>
              </div>
              {!filtersOpen && (
                <p className="text-[11px] text-muted-foreground">
                  Click to expand search, funnel stage, date range, gender, role, category,
                  institution, and location filters.
                </p>
              )}
            </div>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {activeFilterCount > 0 && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={resetAllFilters}
                className="h-8 text-xs text-rose-600 hover:text-rose-700 hover:bg-rose-50"
              >
                <RotateCcw className="size-3.5 mr-1.5" />
                Reset Filters
              </Button>
            )}

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => refetch()}
              disabled={isFetching}
              className="h-8 text-xs"
              title="Refresh live analytics"
            >
              <RefreshCw className={`size-3.5 mr-1.5 ${isFetching ? "animate-spin" : ""}`} />
              Refresh
            </Button>

            <div className="h-5 w-px bg-border mx-1 hidden sm:block" />

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleExportCsv}
              className="h-8 text-xs font-semibold"
            >
              <Download className="size-3.5 mr-1.5 text-navy" />
              CSV
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleExportExcel}
              className="h-8 text-xs font-semibold"
            >
              <FileSpreadsheet className="size-3.5 mr-1.5 text-emerald-600" />
              Excel (.xlsx)
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleExportPdf}
              className="h-8 text-xs font-semibold"
            >
              <FileText className="size-3.5 mr-1.5 text-rose-600" />
              PDF
            </Button>
          </div>
        </div>

        {filtersOpen && (
          <div className="pt-4 mt-4 border-t border-border/60 space-y-3">
            {/* Primary Filter Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {/* Search */}
              <div className="relative lg:col-span-2">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search user name, email, phone, county, opportunity, organizer…"
                  className="pl-9 h-9 text-xs bg-white"
                />
              </div>

              {/* Opportunity selector */}
              <select
                value={opportunityFilter}
                onChange={(e) => setOpportunityFilter(e.target.value)}
                className="h-9 rounded-md border border-input bg-white px-2.5 text-xs font-medium text-navy"
              >
                <option value="all">All Opportunities ({opportunities.length})</option>
                {opportunities.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.title}
                  </option>
                ))}
              </select>

              {/* Funnel / Action Filter */}
              <select
                value={funnelFilter}
                onChange={(e) => setFunnelFilter(e.target.value as FunnelStageFilter)}
                className="h-9 rounded-md border border-input bg-white px-2.5 text-xs font-medium text-navy"
              >
                <option value="all">All Funnel Stages</option>
                <option value="card_clicked">Clicked Card (Showed Interest)</option>
                <option value="apply_clicked">Clicked Apply (All Applicants)</option>
                <option value="interested_not_applied">Interested Only — Did NOT Apply</option>
                <option value="converted_both">Converted (Clicked Card → Applied)</option>
                <option value="applied_direct">Applied via Direct Link</option>
              </select>

              {/* Date Preset */}
              <select
                value={datePreset}
                onChange={(e) => setDatePreset(e.target.value as DatePreset)}
                className="h-9 rounded-md border border-input bg-white px-2.5 text-xs font-medium text-navy"
              >
                <option value="all">Date: All Time</option>
                <option value="today">Today</option>
                <option value="7d">Last 7 Days</option>
                <option value="30d">Last 30 Days</option>
                <option value="90d">Last 90 Days</option>
                <option value="custom">Custom Date Range…</option>
              </select>
            </div>

            {/* Custom Date Pickers */}
            {datePreset === "custom" && (
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-semibold text-navy">From:</span>
                  <Input
                    type="date"
                    value={dateFrom}
                    onChange={(e) => setDateFrom(e.target.value)}
                    className="h-8 w-40 text-xs bg-white"
                  />
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-semibold text-navy">To:</span>
                  <Input
                    type="date"
                    value={dateTo}
                    onChange={(e) => setDateTo(e.target.value)}
                    className="h-8 w-40 text-xs bg-white"
                  />
                </div>
              </div>
            )}

            {/* Secondary Filter Row (Core dimensions: Account State, Gender, Role, Category, Surface) */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              <select
                value={authFilter}
                onChange={(e) => setAuthFilter(e.target.value as any)}
                className="h-9 rounded-md border border-input bg-white px-2.5 text-xs text-navy"
              >
                <option value="all">Visitors: Signed-In &amp; Anonymous</option>
                <option value="authenticated">Signed-In Users Only</option>
                <option value="anonymous">Anonymous Card Clicks Only</option>
              </select>

              <select
                value={genderFilter}
                onChange={(e) => setGenderFilter(e.target.value)}
                className="h-9 rounded-md border border-input bg-white px-2.5 text-xs text-navy"
              >
                <option value="all">Gender: All</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
                <option value="prefer_not_to_say">Prefer not to say</option>
                <option value="unspecified">Unspecified / Anonymous</option>
              </select>

              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="h-9 rounded-md border border-input bg-white px-2.5 text-xs text-navy"
              >
                <option value="all">User Role: All</option>
                {filterOptions.roles.map((r) => (
                  <option key={r} value={r}>
                    {formatRole(r)}
                  </option>
                ))}
              </select>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="h-9 rounded-md border border-input bg-white px-2.5 text-xs text-navy"
              >
                <option value="all">Category: All</option>
                {filterOptions.categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
                <option value="Uncategorized">Uncategorized</option>
              </select>

              <select
                value={sourceSurfaceFilter}
                onChange={(e) => setSourceSurfaceFilter(e.target.value)}
                className="h-9 rounded-md border border-input bg-white px-2.5 text-xs text-navy"
              >
                <option value="all">Surface: All Pages</option>
                <option value="public">Public Opportunities Page</option>
                <option value="dashboard">Member Dashboard Page</option>
                <option value="directory">Complementor Directory</option>
              </select>
            </div>

            {/* Demographic & Opportunity Angles */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              <select
                value={oppStatusFilter}
                onChange={(e) => setOppStatusFilter(e.target.value)}
                className="h-9 rounded-md border border-input bg-white px-2.5 text-xs text-navy"
              >
                <option value="all">Opp Status: All</option>
                <option value="published">Published</option>
                <option value="closed">Closed</option>
                <option value="draft">Draft</option>
              </select>

              <select
                value={oppTypeFilter}
                onChange={(e) => setOppTypeFilter(e.target.value)}
                className="h-9 rounded-md border border-input bg-white px-2.5 text-xs text-navy"
              >
                <option value="all">Opp Type: External &amp; Internal</option>
                <option value="external">External Portal</option>
                <option value="internal">Internal Program</option>
              </select>

              <select
                value={institutionFilter}
                onChange={(e) => setInstitutionFilter(e.target.value)}
                className="h-9 rounded-md border border-input bg-white px-2.5 text-xs text-navy"
              >
                <option value="all">Institution Status: All</option>
                {filterOptions.institutions.map((inst) => (
                  <option key={inst} value={inst}>
                    {inst}
                  </option>
                ))}
                <option value="unspecified">Unspecified</option>
              </select>

              <select
                value={ageRangeFilter}
                onChange={(e) => setAgeRangeFilter(e.target.value)}
                className="h-9 rounded-md border border-input bg-white px-2.5 text-xs text-navy"
              >
                <option value="all">Age Range: All</option>
                {filterOptions.ageRanges.map((age) => (
                  <option key={age} value={age}>
                    {age}
                  </option>
                ))}
                <option value="unspecified">Unspecified</option>
              </select>

              <select
                value={countyFilter}
                onChange={(e) => setCountyFilter(e.target.value)}
                className="h-9 rounded-md border border-input bg-white px-2.5 text-xs text-navy"
              >
                <option value="all">County / Location: All</option>
                {filterOptions.counties.map((county) => (
                  <option key={county} value={county}>
                    {county}
                  </option>
                ))}
                <option value="unspecified">Unspecified</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white border border-border rounded-xl p-4 shadow-2xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-muted-foreground">
              Showed Interest (Card Clicks)
            </span>
            <MousePointerClick className="size-4 text-navy" />
          </div>
          <p className="font-display font-bold text-2xl text-navy">{kpis.uniqueCardClickers}</p>
          <p className="text-[11px] text-muted-foreground mt-1">
            {kpis.totalCardClicks} total card clicks
          </p>
        </div>

        <div className="bg-white border border-border rounded-xl p-4 shadow-2xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-muted-foreground">
              Clicked Apply (Applicants)
            </span>
            <CheckCircle2 className="size-4 text-emerald-600" />
          </div>
          <p className="font-display font-bold text-2xl text-emerald-700">
            {kpis.uniqueApplicants}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">
            {kpis.totalApplyClicks} total apply clicks
          </p>
        </div>

        <div className="bg-white border border-border rounded-xl p-4 shadow-2xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-muted-foreground">
              Interest → Apply Rate
            </span>
            <TrendingUp className="size-4 text-gold" />
          </div>
          <p className="font-display font-bold text-2xl text-navy">{kpis.conversionPct}%</p>
          <p className="text-[11px] text-muted-foreground mt-1">
            {kpis.convertedPairs} converted from card click
          </p>
        </div>

        <div className="bg-white border border-border rounded-xl p-4 shadow-2xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-muted-foreground">
              Interested Only (No Apply)
            </span>
            <UserX className="size-4 text-amber-600" />
          </div>
          <p className="font-display font-bold text-2xl text-amber-700">
            {kpis.interestedOnlyPairs}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">
            Clicked card without applying yet
          </p>
        </div>

        <div className="bg-white border border-border rounded-xl p-4 shadow-2xs col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-muted-foreground">
              Signed-In Attribution
            </span>
            <ShieldCheck className="size-4 text-navy" />
          </div>
          <p className="font-display font-bold text-2xl text-navy">{kpis.identifiedPct}%</p>
          <p className="text-[11px] text-muted-foreground mt-1">Identified member records</p>
        </div>
      </div>

      {/* Charts Row (rendered whenever there is activity) */}
      {(dailyTrendData.length > 0 || topOpportunitiesChartData.length > 0) && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Opportunity Funnel Chart */}
          <div className="card-soft p-5 lg:col-span-2">
            <h4 className="font-display font-bold text-sm text-navy mb-1">
              Card Clicks (Interest) vs Apply Clicks by Opportunity
            </h4>
            <p className="text-xs text-muted-foreground mb-4">
              Unique people who clicked an opportunity card compared to those who clicked Apply.
            </p>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topOpportunitiesChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="Card Clicks (Interest)" fill="#1a2a52" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Clicked Apply" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Gender Breakdown / Daily Trend */}
          <div className="card-soft p-5">
            <h4 className="font-display font-bold text-sm text-navy mb-1">
              Audience Breakdown by Gender
            </h4>
            <p className="text-xs text-muted-foreground mb-4">
              Distribution across matching interest &amp; application records.
            </p>
            <div className="h-64">
              {genderBreakdownData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={genderBreakdownData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={78}
                      label={({ name, value }) => `${name}: ${value}`}
                    >
                      {genderBreakdownData.map((_, idx) => (
                        <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-muted-foreground">
                  No demographic records yet
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Sub-view Switcher & Detailed Tables */}
      <div className="card-soft p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-4 border-b border-border">
          <div className="inline-flex rounded-lg bg-slate-100 p-1 gap-1 w-fit">
            <button
              type="button"
              onClick={() => setViewMode("funnel")}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                viewMode === "funnel"
                  ? "bg-white text-navy shadow-2xs"
                  : "text-muted-foreground hover:text-navy"
              }`}
            >
              Who Clicked Card vs Applied ({filteredFunnelRows.length})
            </button>
            <button
              type="button"
              onClick={() => setViewMode("opportunities")}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                viewMode === "opportunities"
                  ? "bg-white text-navy shadow-2xs"
                  : "text-muted-foreground hover:text-navy"
              }`}
            >
              Per-Opportunity Summary ({opportunitySummaries.length})
            </button>
            <button
              type="button"
              onClick={() => setViewMode("events")}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                viewMode === "events"
                  ? "bg-white text-navy shadow-2xs"
                  : "text-muted-foreground hover:text-navy"
              }`}
            >
              Chronological Event Log ({filteredEventRows.length})
            </button>
          </div>

          <p className="text-xs text-muted-foreground">
            Exports (CSV, Excel, PDF) automatically reflect your active filters and view.
          </p>
        </div>

        {/* VIEW 1: USER × OPPORTUNITY FUNNEL */}
        {viewMode === "funnel" && (
          <>
            {filteredFunnelRows.length === 0 ? (
              <EmptyHint>
                <div className="flex flex-col items-center py-6">
                  <Users className="size-8 text-muted-foreground mb-3" />
                  <h4 className="font-semibold text-navy">No user engagement records match</h4>
                  <p className="text-xs text-muted-foreground mt-1 max-w-md text-center">
                    As visitors click opportunity cards on the Opportunities page and signed-in
                    members click Apply, their full attribution appears here in real time.
                  </p>
                </div>
              </EmptyHint>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-border text-muted-foreground font-semibold">
                      <th className="py-3 pr-4">User &amp; Contact</th>
                      <th className="py-3 px-3">Demographics &amp; Role</th>
                      <th className="py-3 px-3">Opportunity</th>
                      <th className="py-3 px-3">Clicked Card (Interest)</th>
                      <th className="py-3 px-3">Clicked Apply</th>
                      <th className="py-3 pl-3">Funnel Status &amp; Surface</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {filteredFunnelRows.map((r) => (
                      <tr key={r.key} className="hover:bg-slate-50/70 align-top">
                        <td className="py-3 pr-4">
                          <div className="font-semibold text-navy flex items-center gap-1.5">
                            {r.userFullName}
                            {!r.isAuthenticated && (
                              <span className="text-[10px] font-medium bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">
                                Anon
                              </span>
                            )}
                          </div>
                          {r.userEmail && (
                            <div className="text-muted-foreground flex items-center gap-1 mt-0.5">
                              <Mail className="size-3 shrink-0" />
                              <span>{r.userEmail}</span>
                            </div>
                          )}
                          {r.userPhone && (
                            <div className="text-muted-foreground flex items-center gap-1 mt-0.5">
                              <Phone className="size-3 shrink-0" />
                              <span>{r.userPhone}</span>
                            </div>
                          )}
                        </td>

                        <td className="py-3 px-3 space-y-1">
                          <div>
                            <Pill tone="navy" className="text-[10px]">
                              {formatRole(r.userRole)}
                            </Pill>
                          </div>
                          <div className="text-muted-foreground">
                            {formatGender(r.userGender)}
                            {r.userAgeRange !== "unspecified" ? ` · ${r.userAgeRange}` : ""}
                          </div>
                          {(r.userInstitutionStatus !== "unspecified" ||
                            r.userCountyLocation !== "unspecified") && (
                            <div className="text-[11px] text-muted-foreground">
                              {[
                                r.userInstitutionStatus !== "unspecified"
                                  ? r.userInstitutionStatus
                                  : null,
                                r.userCountyLocation !== "unspecified"
                                  ? r.userCountyLocation
                                  : null,
                              ]
                                .filter(Boolean)
                                .join(" · ")}
                            </div>
                          )}
                        </td>

                        <td className="py-3 px-3">
                          <div className="font-semibold text-navy max-w-xs">
                            {r.opportunityTitle}
                          </div>
                          <div className="text-muted-foreground flex items-center gap-1 mt-0.5">
                            <Building2 className="size-3 shrink-0" />
                            <span>{r.organizerName}</span>
                            {r.opportunityCategory && (
                              <span className="ml-1 bg-navy/5 text-navy px-1.5 py-0.5 rounded text-[10px]">
                                {r.opportunityCategory}
                              </span>
                            )}
                          </div>
                        </td>

                        <td className="py-3 px-3">
                          {r.clickedCard ? (
                            <div>
                              <span className="inline-flex items-center gap-1 font-semibold text-navy bg-navy/5 px-2 py-0.5 rounded-full text-[11px]">
                                <MousePointerClick className="size-3 text-gold" />
                                Yes ({r.cardClickCount}x)
                              </span>
                              <div className="text-[11px] text-muted-foreground mt-1">
                                {formatDateTime(r.firstCardClickAt)}
                              </div>
                            </div>
                          ) : (
                            <span className="text-muted-foreground">
                              Direct link (no card click)
                            </span>
                          )}
                        </td>

                        <td className="py-3 px-3">
                          {r.clickedApply ? (
                            <div>
                              <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full text-[11px]">
                                <CheckCircle2 className="size-3 text-emerald-600" />
                                Applied ({r.applyClickCount}x)
                              </span>
                              <div className="text-[11px] text-muted-foreground mt-1">
                                {formatDateTime(r.lastApplyAt)}
                              </div>
                            </div>
                          ) : (
                            <span className="inline-flex items-center text-[11px] font-medium text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                              Not Applied Yet
                            </span>
                          )}
                        </td>

                        <td className="py-3 pl-3">
                          <div className="font-semibold text-navy text-[11px]">
                            {r.funnelStatus}
                          </div>
                          <div className="text-[11px] text-muted-foreground mt-0.5">
                            {r.sources.map(formatSource).join(", ")}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}

        {/* VIEW 2: PER-OPPORTUNITY SUMMARY */}
        {viewMode === "opportunities" && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-border text-muted-foreground font-semibold">
                  <th className="py-3 pr-4">Opportunity</th>
                  <th className="py-3 px-3">Status &amp; Category</th>
                  <th className="py-3 px-3 text-right">Card Clicks (Unique / Total)</th>
                  <th className="py-3 px-3 text-right">Applies (Unique / Total)</th>
                  <th className="py-3 px-3 text-right">Interested Only</th>
                  <th className="py-3 px-3 text-right">Conversion</th>
                  <th className="py-3 pl-3">Last Activity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {opportunitySummaries.map((s) => (
                  <tr
                    key={s.opportunityId}
                    onClick={() => {
                      setOpportunityFilter(s.opportunityId);
                      setViewMode("funnel");
                    }}
                    className="hover:bg-slate-50 cursor-pointer transition-colors"
                    title="Click to drill down into users for this opportunity"
                  >
                    <td className="py-3 pr-4">
                      <div className="font-semibold text-navy">{s.title}</div>
                      <div className="text-muted-foreground mt-0.5">{s.organizerName}</div>
                    </td>
                    <td className="py-3 px-3">
                      <span className="capitalize font-medium text-navy">{s.status}</span>
                      <span className="mx-1.5 text-muted-foreground">·</span>
                      <span className="text-muted-foreground">{s.category}</span>
                    </td>
                    <td className="py-3 px-3 text-right font-medium text-navy">
                      <span className="font-bold">{s.uniqueCardClickers}</span> users
                      <span className="text-muted-foreground ml-1">
                        ({s.totalCardClicks} clicks)
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right font-medium text-emerald-700">
                      <span className="font-bold">{s.uniqueApplicants}</span> applicants
                      <span className="text-muted-foreground ml-1">
                        ({s.totalApplyClicks} clicks)
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right font-medium text-amber-700">
                      {s.interestedNotApplied}
                    </td>
                    <td className="py-3 px-3 text-right">
                      <span className="inline-block font-bold text-navy bg-gold/15 px-2 py-0.5 rounded-full">
                        {s.conversionRatePct}%
                      </span>
                    </td>
                    <td className="py-3 pl-3 text-muted-foreground">
                      {formatDateTime(s.lastActivityAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* VIEW 3: CHRONOLOGICAL EVENT LOG */}
        {viewMode === "events" && (
          <>
            {filteredEventRows.length === 0 ? (
              <EmptyHint>
                <p className="text-xs text-muted-foreground py-6 text-center">
                  No raw events match your active filters.
                </p>
              </EmptyHint>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-border text-muted-foreground font-semibold">
                      <th className="py-3 pr-4">Timestamp</th>
                      <th className="py-3 px-3">Action</th>
                      <th className="py-3 px-3">User</th>
                      <th className="py-3 px-3">Role &amp; Gender</th>
                      <th className="py-3 px-3">Opportunity</th>
                      <th className="py-3 pl-3">Surface</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {filteredEventRows.slice(0, 300).map((ev) => (
                      <tr key={ev.event_id} className="hover:bg-slate-50/70">
                        <td className="py-2.5 pr-4 whitespace-nowrap text-muted-foreground">
                          {formatDateTime(ev.created_at)}
                        </td>
                        <td className="py-2.5 px-3">
                          {ev.event_type === "apply_click" ? (
                            <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full text-[11px]">
                              <CheckCircle2 className="size-3" /> Clicked Apply
                            </span>
                          ) : ev.event_type === "card_click" ? (
                            <span className="inline-flex items-center gap-1 font-semibold text-navy bg-navy/5 px-2 py-0.5 rounded-full text-[11px]">
                              <MousePointerClick className="size-3 text-gold" /> Clicked Card
                            </span>
                          ) : (
                            <span className="inline-flex items-center text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full text-[11px]">
                              Detail View
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="font-semibold text-navy">{ev.user_full_name}</div>
                          {ev.user_email && (
                            <div className="text-muted-foreground text-[11px]">{ev.user_email}</div>
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-muted-foreground">
                          {formatRole(ev.user_role)} · {formatGender(ev.user_gender)}
                        </td>
                        <td className="py-2.5 px-3 font-medium text-navy">
                          {ev.opportunity_title}
                        </td>
                        <td className="py-2.5 pl-3 text-muted-foreground">
                          {formatSource(ev.source)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
