import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import { StatCard, SectionTitle, EmptyHint } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { supabase } from "@/lib/client";
import { useMeDashboard } from "@/hooks/useMe";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { Users, GraduationCap, FolderKanban, ShoppingBag, Award, CalendarDays, BarChart3 } from "lucide-react";

const PIE_COLORS = ["#1a2a52", "#cfa84b", "#3b6fa0", "#7d9b76", "#a0522d"];
const STAGE_LABELS: Record<string, string> = {
  idea: "Idea",
  validation: "Validation",
  mvp: "MVP",
  early_growth: "Early growth",
  scaling: "Scaling",
};

function useVenturesByStage() {
  return useQuery({
    queryKey: ["admin", "ventures_by_stage"],
    queryFn: async () => {
      const { data, error } = await supabase.from("ventures").select("stage");
      if (error) {
        console.warn("Failed to fetch ventures by stage:", error);
        return [];
      }
      const counts = new Map<string, number>();
      for (const v of (data as any[]) ?? []) counts.set(v.stage, (counts.get(v.stage) ?? 0) + 1);
      return Array.from(counts.entries()).map(([stage, value]) => ({
        name: STAGE_LABELS[stage] ?? stage,
        value,
      }));
    },
  });
}

function useSignupsByMonth() {
  return useQuery({
    queryKey: ["admin", "signups_by_month"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("created_at")
        .order("created_at");
      if (error) {
        console.warn("Failed to fetch signups by month:", error);
        return [];
      }
      const counts = new Map<string, number>();
      for (const p of (data as any[]) ?? []) {
        const key = new Date(p.created_at).toLocaleDateString("en-US", {
          month: "short",
          year: "2-digit",
        });
        counts.set(key, (counts.get(key) ?? 0) + 1);
      }
      return Array.from(counts.entries()).map(([month, signups]) => ({ month, signups }));
    },
  });
}

export default function AdminAnalytics() {
  const { data: dash, isLoading, error } = useMeDashboard();
  const { data: byStage = [] } = useVenturesByStage();
  const { data: byMonth = [] } = useSignupsByMonth();

  if (isLoading) {
    return (
      <AppShell title="Admin · Analytics" subtitle="Platform-wide performance and growth.">
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-28 rounded-xl" />
            ))}
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <Skeleton className="h-80 rounded-xl" />
            <Skeleton className="h-80 rounded-xl" />
          </div>
        </div>
      </AppShell>
    );
  }

  if (error && !dash) {
    return (
      <AppShell title="Admin · Analytics" subtitle="Platform-wide performance and growth.">
        <div className="card-soft p-8 text-center">
          <p className="text-red-500 font-medium">Failed to load analytics data.</p>
          <p className="text-sm text-muted-foreground mt-1">
            {(error as Error)?.message || "Please check your connection and try again."}
          </p>
        </div>
      </AppShell>
    );
  }

  if (!dash) {
    return (
      <AppShell title="Admin · Analytics" subtitle="Platform-wide performance and growth.">
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-28 rounded-xl" />
            ))}
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell
      title="Admin · Analytics"
      subtitle="Real platform-wide participation and outcomes."
      actions={
        <Button asChild variant="outline" size="sm" className="gap-2 font-semibold">
          <Link to="/admin/opportunities?tab=analytics">
            <BarChart3 className="size-4 text-gold" />
            Opportunity Analytics
          </Link>
        </Button>
      }
    >
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        <StatCard
          label="Total users"
          value={dash.totalParticipants}
          icon={<Users className="size-5" />}
          accent
        />
        <StatCard
          label="Course completions"
          value={dash.courseCompletions}
          hint={`of ${dash.courseEnrollments} enrollments`}
          icon={<GraduationCap className="size-5" />}
        />
        <StatCard
          label="Ventures listed"
          value={dash.ventureCount}
          icon={<FolderKanban className="size-5" />}
        />
        <StatCard
          label="Marketplace listings"
          value={dash.marketplaceListingCount}
          icon={<ShoppingBag className="size-5" />}
        />
        <StatCard
          label="Certificates issued"
          value={dash.certificatesIssued}
          icon={<Award className="size-5" />}
        />
        <StatCard
          label="Event registrations"
          value={dash.eventRegistrations}
          hint={`${dash.eventAttendance} attended`}
          icon={<CalendarDays className="size-5" />}
        />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="card-soft p-5 min-w-0">
          <SectionTitle title="Signups over time" />
          {byMonth.length === 0 ? (
            <EmptyHint>No signups recorded yet.</EmptyHint>
          ) : (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={byMonth}>
                  <CartesianGrid stroke="#e5e5ef" strokeDasharray="4 4" />
                  <XAxis dataKey="month" stroke="#6b6b80" fontSize={12} />
                  <YAxis stroke="#6b6b80" fontSize={12} allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="signups" fill="#02112C" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="card-soft p-5 min-w-0">
          <SectionTitle title="Gender-disaggregated participation" />
          {dash.genderBreakdown.length === 0 ? (
            <EmptyHint>No gender data recorded yet.</EmptyHint>
          ) : (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={dash.genderBreakdown}
                    dataKey="count"
                    nameKey="gender"
                    outerRadius={100}
                    label
                  >
                    {dash.genderBreakdown.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Legend />
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="card-soft p-5 min-w-0 lg:col-span-2">
          <SectionTitle title="Ventures by stage" />
          {byStage.length === 0 ? (
            <EmptyHint>No ventures listed yet.</EmptyHint>
          ) : (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={byStage} dataKey="value" nameKey="name" outerRadius={100} label>
                    {byStage.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Legend />
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
