import { Link, NavLink, useNavigate, useLocation, Navigate } from "react-router-dom";
import { useState, useEffect, type ReactNode } from "react";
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
  Award,
  CalendarCheck,
  BarChart3,
  PanelLeftClose,
  PanelLeftOpen,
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
  
  // Auto-collapse logic
  const [timerCollapsed, setTimerCollapsed] = useState(false);
  const [manualCollapsed, setManualCollapsed] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    // Collapse after 30 seconds of being on the dashboard
    const timer = setTimeout(() => {
      setTimerCollapsed(true);
    }, 30000);
    return () => clearTimeout(timer);
  }, []);

  if (!user) {
    if (typeof window !== "undefined" && !loc.pathname.startsWith("/login")) {
      return <Navigate to="/login" replace />;
    }
    return null;
  }

  const nav =
    user.role === "admin" ? adminNav : user.role === "mentor" ? mentorNav : entrepreneurNav;

  // On mobile, we never auto-collapse to the SVG view, it's just a drawer (open/close)
  // The collapsed view only applies to large screens (lg)
  const isCollapsed = (timerCollapsed || manualCollapsed) && !isHovered && !open;

  const toggleCollapse = (e: React.MouseEvent) => {
    e.preventDefault();
    if (timerCollapsed || manualCollapsed) {
      setTimerCollapsed(false);
      setManualCollapsed(false);
    } else {
      setManualCollapsed(true);
    }
  };

  return (
    <div className="min-h-screen bg-surface">
      {/* Sidebar */}
      <aside
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={`fixed inset-y-0 left-0 z-40 flex flex-col transform bg-sidebar text-sidebar-foreground transition-all duration-300 lg:translate-x-0 ${
          open ? "translate-x-0 w-64" : "-translate-x-full"
        } ${isCollapsed ? "lg:w-20" : "lg:w-64"}`}
      >
        <div className={`shrink-0 flex h-16 items-center border-b border-sidebar-border px-4 transition-all duration-300 ${isCollapsed ? "justify-center" : "justify-between"}`}>
          <Link to="/" className="flex items-center gap-2 group overflow-hidden">
            <div className="shrink-0 flex items-center justify-center">
              <Logo size={35} withWordmark={false} />
            </div>
            <div className={`transition-all duration-300 ${isCollapsed ? "w-0 opacity-0" : "w-auto opacity-100"}`}>
              <div className="font-display text-base font-bold text-sidebar-foreground group-hover:text-gold transition-colors whitespace-nowrap">YERH</div>
              <div className="text-[10px] uppercase tracking-widest text-sidebar-foreground/60 whitespace-nowrap">
                {user.role}
              </div>
            </div>
          </Link>
          <div className={`flex items-center gap-1 overflow-hidden transition-all duration-300 ${isCollapsed ? "w-0 opacity-0" : "w-auto opacity-100"}`}>
            <button 
              onClick={toggleCollapse} 
              className="hidden lg:grid shrink-0 place-items-center size-8 rounded-md text-sidebar-foreground/50 hover:bg-sidebar-accent hover:text-sidebar-foreground transition-colors duration-300"
              title={timerCollapsed || manualCollapsed ? "Pin sidebar" : "Collapse sidebar"}
            >
              {timerCollapsed || manualCollapsed ? <PanelLeftOpen className="size-4" /> : <PanelLeftClose className="size-4" />}
            </button>
            <button onClick={() => setOpen(false)} className="lg:hidden shrink-0 text-sidebar-foreground/70">
              <X className="size-5" />
            </button>
          </div>
        </div>
        
        <nav className="flex-1 overflow-y-auto space-y-1 px-3 py-4 custom-scrollbar">
          {nav.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `flex items-center rounded-md py-2.5 text-sm transition-all duration-300 ${
                  isActive
                    ? "bg-sidebar-accent text-sidebar-foreground border-l-2 border-gold"
                    : "text-sidebar-foreground/75 hover:bg-sidebar-accent hover:text-sidebar-foreground border-l-2 border-transparent"
                } ${isCollapsed ? "justify-center px-0" : "gap-3 px-3"}`
              }
              title={isCollapsed ? label : undefined}
            >
              <Icon className="shrink-0 size-5" />
              <span className={`overflow-hidden whitespace-nowrap transition-all duration-300 ${isCollapsed ? "w-0 opacity-0" : "opacity-100"}`}>
                {label}
              </span>
            </NavLink>
          ))}
          {user.role !== "admin" && (
            <NavLink
              to="/admin/analytics"
              className={`mt-6 flex items-center rounded-md py-2.5 text-xs text-sidebar-foreground/50 hover:text-gold transition-all duration-300 ${isCollapsed ? "justify-center px-0" : "gap-3 px-3"}`}
              title={isCollapsed ? "View admin demo" : undefined}
            >
              <ShieldCheck className="shrink-0 size-5" />
              <span className={`overflow-hidden whitespace-nowrap transition-all duration-300 ${isCollapsed ? "w-0 opacity-0" : "opacity-100"}`}>
                View admin demo
              </span>
            </NavLink>
          )}
        </nav>
        
        <div className={`shrink-0 border-t border-sidebar-border p-4 flex items-center transition-all duration-300 ${isCollapsed ? "justify-center" : "gap-3"}`}>
          <div className="shrink-0 grid size-9 place-items-center rounded-full bg-gold/20 text-gold font-semibold" title={isCollapsed ? user.name : undefined}>
            {user.name.charAt(0)}
          </div>
          <div className={`min-w-0 flex-1 overflow-hidden transition-all duration-300 ${isCollapsed ? "w-0 opacity-0" : "w-auto opacity-100"}`}>
            <div className="truncate text-sm font-medium">{user.name}</div>
            <div className="truncate text-xs text-sidebar-foreground/60">{user.email}</div>
          </div>
          <button
            onClick={() => {
              signOut();
              navigate("/login");
            }}
            className={`text-sidebar-foreground/60 hover:text-gold shrink-0 transition-all duration-300 ${isCollapsed ? "hidden" : "block"}`}
            aria-label="Sign out"
            title="Sign out"
          >
            <LogOut className="size-4" />
          </button>
        </div>
      </aside>

      {open && (
        <div className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={() => setOpen(false)} />
      )}

      <div className={`transition-all duration-300 ${isCollapsed ? "lg:pl-20" : "lg:pl-64"}`}>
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
