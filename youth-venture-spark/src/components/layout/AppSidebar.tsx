import { Link, NavLink } from "react-router-dom";
import { Logo } from "@/components/yerh/Logo";
import { ShieldCheck, PanelLeftClose, PanelLeftOpen, X, LogOut } from "lucide-react";
import { useAuth } from "@/app/auth-context";
import { useNavigate } from "react-router-dom";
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
      className={`fixed inset-y-0 left-0 z-40 flex flex-col transform bg-sidebar text-sidebar-foreground transition-all duration-300 lg:translate-x-0 shadow-lg ${
        open ? "translate-x-0 w-72" : "-translate-x-full"
      } ${isCollapsed ? "lg:w-24" : "lg:w-72"}`}
    >
      {/* Header */}
      <div className={`shrink-0 flex h-20 items-center border-b border-sidebar-border px-4 transition-all duration-300 justify-between`}>
        <Link to="/" className="flex items-center gap-3 group overflow-hidden">
          <div className="shrink-0 flex items-center justify-center pl-1">
            <Logo size={40} withWordmark={false} />
          </div>
          <div className={`transition-all duration-300 ${isCollapsed ? "w-0 opacity-0 hidden" : "w-auto opacity-100"}`}>
            <div className="font-display text-lg font-bold text-sidebar-foreground group-hover:text-gold transition-colors whitespace-nowrap">YERH</div>
            <div className="text-xs uppercase tracking-widest text-gold whitespace-nowrap font-medium">{user.role}</div>
          </div>
        </Link>
        <div className={`flex items-center gap-1 shrink-0`}>
          <button
            onClick={onToggleCollapse}
            className="hidden lg:flex shrink-0 place-items-center size-10 rounded-lg text-sidebar-foreground/70 hover:bg-gold/20 hover:text-gold transition-colors duration-300 ring-1 ring-sidebar-border"
            title={timerCollapsed || manualCollapsed ? "Pin sidebar" : "Collapse sidebar"}
          >
            {timerCollapsed || manualCollapsed ? <PanelLeftOpen className="size-5" /> : <PanelLeftClose className="size-5" />}
          </button>
          <button onClick={onClose} className="lg:hidden shrink-0 text-sidebar-foreground/70 size-10 flex items-center justify-center hover:text-white">
            <X className="size-6" />
          </button>
        </div>
      </div>

      {/* Nav items */}
      <nav className="flex-1 overflow-y-auto space-y-2 px-4 py-6 custom-scrollbar">
        {nav.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center rounded-lg py-3 text-base font-medium transition-all duration-300 ${
                isActive
                  ? "bg-gold/10 text-gold border-l-4 border-gold shadow-sm"
                  : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-foreground border-l-4 border-transparent"
              } ${isCollapsed ? "justify-center px-0" : "gap-4 px-4"}`
            }
            title={isCollapsed ? label : undefined}
          >
            <Icon className="shrink-0 size-6" />
            <span className={`overflow-hidden whitespace-nowrap transition-all duration-300 ${isCollapsed ? "w-0 opacity-0 hidden" : "opacity-100"}`}>
              {label}
            </span>
          </NavLink>
        ))}
        {user.role !== "admin" && (
          <NavLink
            to="/admin/analytics"
            className={`mt-8 flex items-center rounded-lg py-3 text-sm font-medium text-sidebar-foreground/50 hover:text-gold hover:bg-gold/5 transition-all duration-300 ${isCollapsed ? "justify-center px-0" : "gap-4 px-4"}`}
            title={isCollapsed ? "View admin demo" : undefined}
          >
            <ShieldCheck className="shrink-0 size-6" />
            <span className={`overflow-hidden whitespace-nowrap transition-all duration-300 ${isCollapsed ? "w-0 opacity-0 hidden" : "opacity-100"}`}>
              View admin demo
            </span>
          </NavLink>
        )}
      </nav>

      {/* User footer */}
      <div className={`shrink-0 border-t border-sidebar-border p-4 flex flex-col gap-4 transition-all duration-300`}>
        {/* Signout Button - Always visible now */}
        <button
          onClick={() => { signOut(); navigate("/login"); }}
          className={`flex items-center justify-center gap-3 w-full py-3 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white transition-all duration-300 group`}
          aria-label="Sign out"
          title="Sign out"
        >
          <LogOut className="size-6 group-hover:scale-110 transition-transform" />
          <span className={`font-bold transition-all duration-300 ${isCollapsed ? "hidden" : "block"}`}>
            Sign Out
          </span>
        </button>

        {/* User Info */}
        <div className={`flex items-center ${isCollapsed ? "justify-center" : "gap-3"} pb-2`}>
          <div className="shrink-0 grid size-10 place-items-center rounded-full bg-sidebar-accent border border-sidebar-border text-white font-bold" title={isCollapsed ? user.name : undefined}>
            {user.name.charAt(0)}
          </div>
          <div className={`min-w-0 flex-1 overflow-hidden transition-all duration-300 ${isCollapsed ? "hidden" : "block"}`}>
            <div className="truncate text-base font-bold text-white">{user.name}</div>
            <div className="truncate text-sm text-sidebar-foreground/60">{user.email}</div>
          </div>
        </div>
      </div>
    </aside>
  );
}
