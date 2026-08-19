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
  ClipboardCheck,
  Flag,
  LayoutTemplate,
  ScrollText,
  Sprout,
  Inbox,
  UserCircle,
  Newspaper,
  MessagesSquare,
  MessageSquareQuote,
} from "lucide-react";

export interface NavItem {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  /** Only shown when the signed-in user has this permission (platform_admin always passes). */
  permission?: string;
}

export const entrepreneurNav: NavItem[] = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/inbox", label: "Inbox", icon: Inbox },
  { to: "/projects", label: "My Venture", icon: FolderKanban },
  { to: "/courses", label: "Courses", icon: GraduationCap },
  { to: "/mentorship", label: "Mentorship", icon: Users },
  { to: "/marketplace", label: "Marketplace", icon: ShoppingBag },
  { to: "/dashboard/events", label: "Bootcamps & Events", icon: CalendarDays },
  { to: "/events/mine", label: "My Events", icon: CalendarCheck },
  { to: "/network", label: "Network", icon: NetIcon },
  { to: "/community", label: "Community", icon: MessagesSquare },
  { to: "/opportunities", label: "Opportunities", icon: Sprout },
  { to: "/resources", label: "Resources", icon: BookOpen },
  { to: "/certificates", label: "Certificates", icon: Award },
  { to: "/profile", label: "My Profile", icon: UserCircle },
];

export const mentorNav: NavItem[] = [
  { to: "/mentor", label: "Mentor Hub", icon: LayoutDashboard },
  { to: "/inbox", label: "Inbox", icon: Inbox },
  { to: "/mentorship", label: "Directory", icon: Users },
  { to: "/network", label: "Network", icon: NetIcon },
  { to: "/community", label: "Community", icon: MessagesSquare },
  { to: "/resources", label: "Resources", icon: BookOpen },
  { to: "/profile", label: "My Profile", icon: UserCircle },
];

export const complementorNav: NavItem[] = [
  { to: "/complementor", label: "Dashboard", icon: LayoutDashboard },
  { to: "/inbox", label: "Inbox", icon: Inbox },
  { to: "/venture-discovery", label: "Discover Ventures", icon: Sprout },
  { to: "/opportunities", label: "Opportunities", icon: ShoppingBag },
  { to: "/network", label: "Network", icon: NetIcon },
  { to: "/community", label: "Community", icon: MessagesSquare },
  { to: "/profile", label: "My Profile", icon: UserCircle },
];

// Admin portal — shared by platform_admin and content_manager. Each item's
// `permission` gates visibility, so a content_manager sees Courses, Blog,
// Moderation and Resources but not Users or Audit Log, while platform_admin
// (which bypasses every permission check) sees everything.
export const adminNav: NavItem[] = [
  {
    to: "/admin/analytics",
    label: "Analytics",
    icon: LayoutDashboard,
    permission: "me:dashboard_view",
  },
  { to: "/inbox", label: "Inbox", icon: Inbox },
  {
    to: "/admin/approvals",
    label: "Approvals",
    icon: ClipboardCheck,
    permission: "sys:access_admin_portal",
  },
  { to: "/admin/users", label: "Users", icon: Users, permission: "user:read" },
  { to: "/admin/courses", label: "Courses", icon: GraduationCap, permission: "lms:course_manage" },
  {
    to: "/admin/marketplace",
    label: "Marketplace",
    icon: ShoppingBag,
    permission: "mkt:listing_moderate",
  },
  { to: "/admin/events", label: "Events", icon: CalendarDays, permission: "evt:event_manage" },
  {
    to: "/admin/mentorship",
    label: "Mentorship & Incubation",
    icon: Sprout,
    permission: "inc:program_manage",
  },
  {
    to: "/admin/complementors",
    label: "Complementors",
    icon: FolderKanban,
    permission: "sys:access_admin_portal",
  },
  { to: "/admin/moderation", label: "Moderation", icon: Flag, permission: "net:content_moderate" },
  { to: "/admin/blog", label: "Blog & News", icon: Newspaper, permission: "cms:manage" },
  {
    to: "/admin/site-content",
    label: "Site Content",
    icon: MessageSquareQuote,
    permission: "cms:manage",
  },
  {
    to: "/admin/resources",
    label: "Resources & CMS",
    icon: LayoutTemplate,
    permission: "res:library_manage",
  },
  { to: "/admin/reports", label: "Reports", icon: BarChart3, permission: "me:report_export" },
  {
    to: "/admin/audit-log",
    label: "Audit Log",
    icon: ScrollText,
    permission: "sys:view_audit_logs",
  },
  { to: "/profile", label: "My Profile", icon: UserCircle },
];
