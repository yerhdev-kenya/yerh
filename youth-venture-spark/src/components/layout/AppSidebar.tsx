import { Link, NavLink, useNavigate } from "react-router-dom";
import { Logo } from "@/components/yerh/Logo";
import { PanelLeftClose, PanelLeftOpen, X, LogOut } from "lucide-react";
import { useAuth, type DbRoleName } from "@/app/auth-context";
import { useNavItems } from "@/hooks/useNav";
import type { NavGroup } from "@/lib/rows";
import { ROLE_LABEL } from "@/config/roles";
import { useNavUnreadCounts } from "@/hooks/useNotifications";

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

function navGroupFor(role: DbRoleName, canAccessAdminPortal: boolean): NavGroup {
  if (canAccessAdminPortal) return "admin";
  if (role === "mentor") return "mentor";
  if (role === "complementor") return "complementor";
  return "entrepreneur";
}

export function AppSidebar({
  open,
  isCollapsed,
  onClose,
  onToggleCollapse,
  onMouseEnter,
  onMouseLeave,
}: AppSidebarProps) {
  const { user, signOut, hasPermission } = useAuth();
  const navigate = useNavigate();

  const { data: navItems = [] } = useNavItems(
    user ? navGroupFor(user.role, user.canAccessAdminPortal) : null,
  );
  const nav = navItems.filter((item) => !item.permission || hasPermission(item.permission));
  const unreadCounts = useNavUnreadCounts(nav.map((item) => item.to));

  if (!user) return null;

  const displayName = user.profile.full_name || user.email;

  return (
    <aside
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className={`fixed inset-y-0 left-0 z-40 flex flex-col transform bg-sidebar text-sidebar-foreground transition-all duration-300 lg:translate-x-0 shadow-lg ${
        open ? "translate-x-0 w-72" : "-translate-x-full"
      } ${isCollapsed ? "lg:w-24" : "lg:w-72"}`}
    >
      {/* Header */}
      <div
        className={`shrink-0 flex h-20 items-center border-b border-sidebar-border px-4 transition-all duration-300 justify-between`}
      >
        <Link to="/" className="flex items-center gap-3 group overflow-hidden">
          <div className="shrink-0 flex items-center justify-center pl-1">
            <Logo size={40} withWordmark={false} />
          </div>
          <div
            className={`transition-all duration-300 ${isCollapsed ? "w-0 opacity-0 hidden" : "w-auto opacity-100"}`}
          >
            <div className="font-display text-lg font-bold text-sidebar-foreground group-hover:text-gold transition-colors whitespace-nowrap">
              YERH
            </div>
            <div className="text-xs uppercase tracking-widest text-gold whitespace-nowrap font-medium">
              {ROLE_LABEL[user.role]}
            </div>
          </div>
        </Link>
        <div className={`flex items-center gap-1 shrink-0`}>
          <button
            onClick={onToggleCollapse}
            className="hidden lg:flex shrink-0 place-items-center size-10 rounded-lg text-sidebar-foreground/70 hover:bg-gold/20 hover:text-gold transition-colors duration-300 ring-1 ring-sidebar-border"
            title={isCollapsed ? "Pin sidebar" : "Collapse sidebar"}
          >
            {isCollapsed ? (
              <PanelLeftOpen className="size-5" />
            ) : (
              <PanelLeftClose className="size-5" />
            )}
          </button>
          <button
            onClick={onClose}
            className="lg:hidden shrink-0 text-sidebar-foreground/70 size-10 flex items-center justify-center hover:text-white"
          >
            <X className="size-6" />
          </button>
        </div>
      </div>

      {/* Nav items */}
      <nav className="flex-1 overflow-y-auto space-y-2 px-4 py-6 custom-scrollbar">
        {nav.map(({ to, label, icon: Icon }) => {
          const unread = unreadCounts[to] ?? 0;
          return (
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
              title={isCollapsed ? (unread > 0 ? `${label} (${unread} new)` : label) : undefined}
            >
              <div className="relative shrink-0">
                <Icon className="size-6" />
                {/* Collapsed rail has no room for the pill, so the dot rides
                    the icon; expanded shows the count instead. */}
                {unread > 0 && isCollapsed && (
                  <span className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full bg-gold ring-2 ring-sidebar" />
                )}
              </div>
              <span
                className={`overflow-hidden whitespace-nowrap transition-all duration-300 ${isCollapsed ? "w-0 opacity-0 hidden" : "opacity-100"}`}
              >
                {label}
              </span>
              {unread > 0 && !isCollapsed && (
                <span
                  className="ml-auto grid min-w-5 shrink-0 place-items-center rounded-full bg-gold px-1.5 py-0.5 text-xs font-bold text-navy"
                  aria-label={`${unread} new`}
                >
                  {unread > 99 ? "99+" : unread}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* User footer */}
      <div
        className={`shrink-0 border-t border-sidebar-border p-4 flex flex-col gap-4 transition-all duration-300`}
      >
        <button
          onClick={() => {
            signOut();
            navigate("/login");
          }}
          className={`flex items-center justify-center gap-3 w-full py-3 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white transition-all duration-300 group`}
          aria-label="Sign out"
          title="Sign out"
        >
          <LogOut className="size-6 group-hover:scale-110 transition-transform" />
          <span
            className={`font-bold transition-all duration-300 ${isCollapsed ? "hidden" : "block"}`}
          >
            Sign Out
          </span>
        </button>

        <div className={`flex items-center ${isCollapsed ? "justify-center" : "gap-3"} pb-2`}>
          <div
            className="shrink-0 grid size-10 place-items-center rounded-full bg-sidebar-accent border border-sidebar-border text-white font-bold"
            title={isCollapsed ? displayName : undefined}
          >
            {displayName.charAt(0).toUpperCase()}
          </div>
          <div
            className={`min-w-0 flex-1 overflow-hidden transition-all duration-300 ${isCollapsed ? "hidden" : "block"}`}
          >
            <div className="truncate text-base font-bold text-white">{displayName}</div>
            <div className="truncate text-sm text-sidebar-foreground/60">{user.email}</div>
          </div>
        </div>
      </div>
    </aside>
  );
}
