import { PROJECTS } from "@/app/mock-data";
import { StatCard } from "@/components/shared/StatCard";
import { FolderKanban, GraduationCap, ShoppingBag, Users, CalendarDays } from "lucide-react";

export function QuickStatsGrid() {
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
      <StatCard
        label="Active projects"
        value={PROJECTS.length}
        icon={<FolderKanban className="size-5" />}
        accent
      />
      <StatCard
        label="Completed courses"
        value={2}
        hint="of 5 enrolled"
        icon={<GraduationCap className="size-5" />}
      />
      <StatCard
        label="Marketplace listings"
        value={3}
        icon={<ShoppingBag className="size-5" />}
      />
      <StatCard
        label="Mentor sessions"
        value={7}
        hint="2 upcoming"
        icon={<Users className="size-5" />}
      />
      <StatCard label="Events joined" value={4} icon={<CalendarDays className="size-5" />} />
    </div>
  );
}
