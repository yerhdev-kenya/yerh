import {
  LayoutDashboard,
  FolderKanban,
  GraduationCap,
  Users,
  ShoppingBag,
  CalendarDays,
  Network,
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
  Briefcase,
  CreditCard,
  Circle,
  type LucideIcon,
} from "lucide-react";

// Nav items are stored as data (nav_items table) rather than code, so an icon
// column can only carry a name, not a component reference. This is the fixed
// vocabulary of names an admin can pick from - adding a genuinely new icon
// still needs a developer, but relabeling, reordering, adding or removing a
// nav entry with an existing icon does not.
export const NAV_ICONS = {
  dashboard: LayoutDashboard,
  folder: FolderKanban,
  "graduation-cap": GraduationCap,
  users: Users,
  "shopping-bag": ShoppingBag,
  "calendar-days": CalendarDays,
  network: Network,
  "book-open": BookOpen,
  award: Award,
  "calendar-check": CalendarCheck,
  "bar-chart": BarChart3,
  "clipboard-check": ClipboardCheck,
  flag: Flag,
  "layout-template": LayoutTemplate,
  "scroll-text": ScrollText,
  sprout: Sprout,
  inbox: Inbox,
  "user-circle": UserCircle,
  newspaper: Newspaper,
  "messages-square": MessagesSquare,
  "message-square-quote": MessageSquareQuote,
  briefcase: Briefcase,
  "credit-card": CreditCard,
} as const satisfies Record<string, LucideIcon>;

export type NavIconName = keyof typeof NAV_ICONS;

export const NAV_ICON_NAMES = Object.keys(NAV_ICONS) as NavIconName[];

/** Falls back to a generic dot rather than throwing on an unrecognised name. */
export function resolveNavIcon(name: string): LucideIcon {
  return NAV_ICONS[name as NavIconName] ?? Circle;
}
