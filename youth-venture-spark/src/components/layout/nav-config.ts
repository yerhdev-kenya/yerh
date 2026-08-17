import {
  LayoutDashboard,
  FolderKanban,
  GraduationCap,
  Users,
  ShoppingBag,
  CalendarDays,
  Network as NetIcon,
  BookOpen,
  Award,
  CalendarCheck,
  BarChart3,
} from "lucide-react";

export const entrepreneurNav = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/projects", label: "Projects", icon: FolderKanban },
  { to: "/courses", label: "Courses", icon: GraduationCap },
  { to: "/mentorship", label: "Mentorship", icon: Users },
  { to: "/marketplace", label: "Marketplace", icon: ShoppingBag },
  { to: "/dashboard/events", label: "Events", icon: CalendarDays },
  { to: "/events/mine", label: "My Events", icon: CalendarCheck },
  { to: "/network", label: "Network", icon: NetIcon },
  { to: "/resources", label: "Resources", icon: BookOpen },
  { to: "/certificates", label: "Certificates", icon: Award },
];

export const mentorNav = [
  { to: "/mentor", label: "Mentor Hub", icon: LayoutDashboard },
  { to: "/mentorship", label: "Directory", icon: Users },
  { to: "/admin/courses", label: "Courses I Facilitate", icon: GraduationCap },
  { to: "/admin/events", label: "Events I Facilitate", icon: CalendarDays },
  { to: "/network", label: "Network", icon: NetIcon },
  { to: "/resources", label: "Resources", icon: BookOpen },
];

export const complementorNav = [
  { to: "/complementor", label: "Dashboard", icon: LayoutDashboard },
  { to: "/venture-discovery", label: "Discover Ventures", icon: NetIcon },
  { to: "/opportunities", label: "Opportunities", icon: ShoppingBag },
  { to: "/network", label: "Network", icon: NetIcon },
];

export const adminNav = [
  { to: "/admin/analytics", label: "Analytics", icon: LayoutDashboard },
  { to: "/admin/users", label: "Users", icon: Users },
  { to: "/admin/courses", label: "Courses", icon: GraduationCap },
  { to: "/admin/marketplace", label: "Marketplace", icon: ShoppingBag },
  { to: "/admin/events", label: "Events", icon: CalendarDays },
  { to: "/admin/reports", label: "Reports", icon: BarChart3 },
];
