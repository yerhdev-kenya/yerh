import { AppShell } from "@/components/yerh/AppShell";
import { StatCard, SectionTitle } from "@/components/yerh/ui-bits";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import {
  Users,
  GraduationCap,
  FolderKanban,
  ShoppingBag,
  TrendingUp,
  Calendar,
} from "lucide-react";

const monthly = [
  { m: "Jan", users: 240, courses: 180 },
  { m: "Feb", users: 380, courses: 260 },
  { m: "Mar", users: 520, courses: 340 },
  { m: "Apr", users: 640, courses: 420 },
  { m: "May", users: 820, courses: 520 },
  { m: "Jun", users: 1040, courses: 690 },
];

const projectsByStage = [
  { name: "Idea", value: 420 },
  { name: "Prototype", value: 280 },
  { name: "Validation", value: 180 },
  { name: "Growth", value: 90 },
  { name: "Scaling", value: 32 },
];

const PIE_COLORS = ["#1a2a52", "#cfa84b", "#3b6fa0", "#7d9b76", "#a0522d"];

const revenue = [
  { m: "Jan", v: 120 },
  { m: "Feb", v: 180 },
  { m: "Mar", v: 240 },
  { m: "Apr", v: 290 },
  { m: "May", v: 360 },
  { m: "Jun", v: 460 },
];

export default function AdminAnalytics() {
  return (
    <AppShell title="Admin · Analytics" subtitle="Platform-wide performance and growth.">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        <StatCard
          label="Total users"
          value="12,480"
          hint="+8.2% MoM"
          icon={<Users className="size-5" />}
          accent
        />
        <StatCard
          label="Active entrepreneurs"
          value="4,210"
          icon={<TrendingUp className="size-5" />}
        />
        <StatCard
          label="Courses completed"
          value="6,940"
          icon={<GraduationCap className="size-5" />}
        />
        <StatCard
          label="Projects created"
          value="1,002"
          icon={<FolderKanban className="size-5" />}
        />
        <StatCard
          label="Marketplace listings"
          value="384"
          icon={<ShoppingBag className="size-5" />}
        />
        <StatCard label="Sessions delivered" value="2,160" icon={<Calendar className="size-5" />} />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="card-soft p-5">
          <SectionTitle title="Growth · users & course completions" />
          <div className="h-72">
            <ResponsiveContainer>
              <BarChart data={monthly}>
                <CartesianGrid stroke="oklch(0.92 0.01 255)" strokeDasharray="4 4" />
                <XAxis dataKey="m" stroke="oklch(0.5 0.03 258)" fontSize={12} />
                <YAxis stroke="oklch(0.5 0.03 258)" fontSize={12} />
                <Tooltip />
                <Bar dataKey="users" fill="oklch(0.24 0.08 264)" radius={[6, 6, 0, 0]} />
                <Bar dataKey="courses" fill="oklch(0.74 0.13 78)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-soft p-5">
          <SectionTitle title="Marketplace volume (KES, thousands)" />
          <div className="h-72">
            <ResponsiveContainer>
              <LineChart data={revenue}>
                <CartesianGrid stroke="oklch(0.92 0.01 255)" strokeDasharray="4 4" />
                <XAxis dataKey="m" fontSize={12} stroke="oklch(0.5 0.03 258)" />
                <YAxis fontSize={12} stroke="oklch(0.5 0.03 258)" />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="v"
                  stroke="oklch(0.74 0.13 78)"
                  strokeWidth={3}
                  dot={{ r: 4, fill: "oklch(0.24 0.08 264)" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-soft p-5 lg:col-span-2">
          <SectionTitle title="Projects by entrepreneurial stage" />
          <div className="h-72">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={projectsByStage} dataKey="value" nameKey="name" outerRadius={100} label>
                  {projectsByStage.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i]} />
                  ))}
                </Pie>
                <Legend />
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
