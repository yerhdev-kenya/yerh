import { Link, NavLink } from "react-router-dom";
import { Logo } from "@/components/yerh/Logo";
import { ShieldCheck, PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import { useAuth } from "@/app/auth-context";
import { useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";
import { entrepreneurNav, mentorNav, adminNav } from "@/components/layout/nav-config";
import type { UserRole } from "@/app/auth-context";

interface AppSidebarProps {
  open: boolean;
  isCollapsed: boolean;
  isHovered: boolean;
  timerCollapsed: boolean;
  manualCollapsed: boolean;
  onClose: () => void;
  onToggleCollapse: (e: React.MouseEvent) => void;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
}

function getNav(role: UserRole) {
  if (role === "admin") return adminNav;
  if (role === "mentor") return mentorNav;
  return entrepreneurNav;
}

export function AppSidebar({
  open,
  isCollapsed,
  timerCollapsed,
  manualCollapsed,
  onClose,
  onToggleCollapse,
  onMouseEnter,
  onMouseLeave,
}: AppSidebarProps) {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const nav = getNav(user.role);

  return (
    <aside
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className={`fixed inset-y-0 left-0 z-40 flex flex-col transform bg-sidebar text-sidebar-foreground transition-all duration-300 lg:translate-x-0 ${
        open ? "translate-x-0 w-64" : "-translate-x-full"
      } ${isCollapsed ? "lg:w-20" : "lg:w-64"}`}
    >
      {/* Header */}
      <div className={`shrink-0 flex h-16 items-center border-b border-sidebar-border px-4 transition-all duration-300 ${isCollapsed ? "justify-center" : "justify-between"}`}>
        <Link to="/" className="flex items-center gap-2 group overflow-hidden">
          <div className="shrink-0 flex items-center justify-center">
            <Logo size={35} withWordmark={false} />
          </div>
          <div className={`transition-all duration-300 ${isCollapsed ? "w-0 opacity-0" : "w-auto opacity-100"}`}>
            <div className="font-display text-base font-bold text-sidebar-foreground group-hover:text-gold transition-colors whitespace-nowrap">YERH</div>
            <div className="text-[10px] uppercase tracking-widest text-sidebar-foreground/60 whitespace-nowrap">{user.role}</div>
          </div>
        </Link>
        <div className={`flex items-center gap-1 overflow-hidden transition-all duration-300 ${isCollapsed ? "w-0 opacity-0" : "w-auto opacity-100"}`}>
          <button
            onClick={onToggleCollapse}
            className="hidden lg:grid shrink-0 place-items-center size-8 rounded-md text-sidebar-foreground/50 hover:bg-sidebar-accent hover:text-sidebar-foreground transition-colors duration-300"
            title={timerCollapsed || manualCollapsed ? "Pin sidebar" : "Collapse sidebar"}
          >
            {timerCollapsed || manualCollapsed ? <PanelLeftOpen className="size-4" /> : <PanelLeftClose className="size-4" />}
          </button>
          <button onClick={onClose} className="lg:hidden shrink-0 text-sidebar-foreground/70">
            <X className="size-5" />
          </button>
        </div>
      </div>

      {/* Nav items */}
      <nav className="flex-1 overflow-y-auto space-y-1 px-3 py-4 custom-scrollbar">
        {nav.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onClose}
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

      {/* User footer */}
      <div className={`shrink-0 border-t border-sidebar-border p-4 flex items-center transition-all duration-300 ${isCollapsed ? "justify-center" : "gap-3"}`}>
        <div className="shrink-0 grid size-9 place-items-center rounded-full bg-gold/20 text-gold font-semibold" title={isCollapsed ? user.name : undefined}>
          {user.name.charAt(0)}
        </div>
        <div className={`min-w-0 flex-1 overflow-hidden transition-all duration-300 ${isCollapsed ? "w-0 opacity-0" : "w-auto opacity-100"}`}>
          <div className="truncate text-sm font-medium">{user.name}</div>
          <div className="truncate text-xs text-sidebar-foreground/60">{user.email}</div>
        </div>
        <button
          onClick={() => { signOut(); navigate("/login"); }}
          className={`text-sidebar-foreground/60 hover:text-gold shrink-0 transition-all duration-300 ${isCollapsed ? "hidden" : "block"}`}
          aria-label="Sign out"
          title="Sign out"
        >
          <LogOut className="size-4" />
        </button>
      </div>
    </aside>
  );
}
