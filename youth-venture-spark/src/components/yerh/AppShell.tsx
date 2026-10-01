import { Link, NavLink, useNavigate, useLocation, Navigate } from "react-router-dom";
import { useState, type ReactNode } from "react";
import { useAuth } from "@/app/auth-context";
import { Logo } from "@/components/yerh/Logo";
import { Button } from "@/components/ui/button";
import {
  LayoutDashboard,
  FolderKanban,
  GraduationCap,
  Users,
  ShoppingBag,
  CalendarDays,
  Network as NetIcon,
  BookOpen,
  ShieldCheck,
  LogOut,
  Menu,
  X,
  Bell,
  FileText,
  Award,
  CalendarCheck,
  BarChart3,
} from "lucide-react";

const entrepreneurNav = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/projects", label: "Projects", icon: FolderKanban },
  { to: "/courses", label: "Courses", icon: GraduationCap },
  { to: "/mentorship", label: "Mentorship", icon: Users },
  { to: "/marketplace", label: "Marketplace", icon: ShoppingBag },
  { to: "/events", label: "Events", icon: CalendarDays },
  { to: "/events/mine", label: "My Events", icon: CalendarCheck },
  { to: "/network", label: "Network", icon: NetIcon },
  { to: "/resources", label: "Resources", icon: BookOpen },
  { to: "/certificates", label: "Certificates", icon: Award },
];

const mentorNav = [
  { to: "/mentor", label: "Mentor Hub", icon: LayoutDashboard },
  { to: "/mentorship", label: "Directory", icon: Users },
  { to: "/admin/courses", label: "Courses I Facilitate", icon: GraduationCap },
  { to: "/admin/events", label: "Events I Facilitate", icon: CalendarDays },
  { to: "/network", label: "Network", icon: NetIcon },
  { to: "/resources", label: "Resources", icon: BookOpen },
];

const adminNav = [
  { to: "/admin/analytics", label: "Analytics", icon: LayoutDashboard },
  { to: "/admin/users", label: "Users", icon: Users },
  { to: "/admin/courses", label: "Courses", icon: GraduationCap },
  { to: "/admin/marketplace", label: "Marketplace", icon: ShoppingBag },
  { to: "/admin/events", label: "Events", icon: CalendarDays },
  { to: "/admin/cms", label: "CMS Content", icon: FileText },
  { to: "/admin/reports", label: "Reports", icon: BarChart3 },
];

export function AppShell({
  children,
  title,
  subtitle,
  actions,
}: {
  children: ReactNode;
  title?: string;
  subtitle?: string;
  actions?: ReactNode;
}) {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const loc = useLocation();
  const [open, setOpen] = useState(false);

  if (!user) {
    if (typeof window !== "undefined" && !loc.pathname.startsWith("/login")) {
      return <Navigate to="/login" replace />;
    }
    return null;
  }

  const nav = user.isPlatformAdmin
    ? adminNav
    : user.role === "mentor"
      ? mentorNav
      : entrepreneurNav;

  const displayName = user.profile?.full_name || user.email || "User";

  return (
    <div className="min-h-screen bg-surface">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 transform bg-sidebar text-sidebar-foreground transition-transform lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-sidebar-border px-5">
          <Link to="/" className="flex items-center gap-2">
            <div className="grid size-9 place-items-center rounded-md bg-gold text-gold-foreground font-bold">
              Y
            </div>
            <div>
              <div className="font-display text-base font-bold text-sidebar-foreground">YERH</div>
              <div className="text-[10px] uppercase tracking-widest text-sidebar-foreground/60">
                {user.role}
              </div>
            </div>
          </Link>
          <button onClick={() => setOpen(false)} className="lg:hidden text-sidebar-foreground/70">
            <X className="size-5" />
          </button>
        </div>
        <nav className="space-y-1 px-3 py-4">
          {nav.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-md px-3 py-2.5 text-sm transition-colors ${
                  isActive
                    ? "bg-sidebar-accent text-sidebar-foreground border-l-2 border-gold"
                    : "text-sidebar-foreground/75 hover:bg-sidebar-accent hover:text-sidebar-foreground"
                }`
              }
            >
              <Icon className="size-4" />
              {label}
            </NavLink>
          ))}
          {!user.isPlatformAdmin && (
            <NavLink
              to="/admin/analytics"
              className="mt-6 flex items-center gap-3 rounded-md px-3 py-2.5 text-xs text-sidebar-foreground/50 hover:text-gold"
            >
              <ShieldCheck className="size-4" />
              View admin demo
            </NavLink>
          )}
        </nav>
        <div className="absolute inset-x-0 bottom-0 border-t border-sidebar-border p-4">
          <div className="flex items-center gap-3">
            <div className="grid size-9 place-items-center rounded-full bg-gold/20 text-gold font-semibold">
              {displayName.charAt(0)}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-medium">{displayName}</div>
              <div className="truncate text-xs text-sidebar-foreground/60">{user.email}</div>
            </div>
            <button
              onClick={() => {
                signOut();
                navigate("/");
              }}
              className="text-sidebar-foreground/60 hover:text-gold"
              aria-label="Sign out"
            >
              <LogOut className="size-4" />
            </button>
          </div>
        </div>
      </aside>

      {open && (
        <div className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={() => setOpen(false)} />
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 border-b border-border bg-background/85 backdrop-blur">
          <div className="flex h-16 items-center gap-4 px-4 lg:px-8">
            <button onClick={() => setOpen(true)} className="lg:hidden">
              <Menu className="size-5" />
            </button>
            <div className="flex-1">
              {title && (
                <h1 className="font-display text-xl font-semibold tracking-tight text-navy">
                  {title}
                </h1>
              )}
              {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
            </div>
            <div className="flex items-center gap-2">
              {actions}
              <Button variant="ghost" size="icon">
                <Bell className="size-4" />
              </Button>
            </div>
          </div>
        </header>
        <main className="px-4 py-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
