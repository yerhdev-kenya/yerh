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
  onClose: () => void;
  onToggleCollapse: (e: React.MouseEvent) => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
}

function navGroupFor(role: DbRoleName, canAccessAdminPortal: boolean): NavGroup {
  if (role === "content_manager") return "content_manager";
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
      className={`fixed inset-y-0 left-0 z-40 flex h-screen flex-col bg-sidebar border-r border-sidebar-border transition-all duration-300 ease-in-out w-72 ${
        isCollapsed ? "lg:w-28" : "lg:w-72"
      } ${open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}
    >
      {/* Header */}
      <div className="shrink-0 flex h-20 items-center border-b border-sidebar-border px-4 transition-all duration-300 justify-between">
        <Link to="/" className="flex items-center gap-3 group overflow-hidden">
          <div className="shrink-0 flex items-center justify-center pl-1">
            <Logo size={40} withWordmark={false} />
          </div>
          <div
            className={`transition-all duration-300 ${
              isCollapsed
                ? "w-auto opacity-100 block lg:w-0 lg:opacity-0 lg:hidden"
                : "w-auto opacity-100 block"
            }`}
          >
            <div className="font-display text-lg font-bold text-sidebar-foreground group-hover:text-gold transition-colors whitespace-nowrap">
              YERH
            </div>
            <div className="text-xs uppercase tracking-widest text-gold whitespace-nowrap font-medium">
              {ROLE_LABEL[user.role]}
            </div>
          </div>
        </Link>
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={onToggleCollapse}
            className="hidden lg:flex shrink-0 place-items-center size-10 rounded-lg text-sidebar-foreground/70 hover:bg-gold/20 hover:text-gold transition-colors duration-300"
            title={isCollapsed ? "Pin sidebar" : "Collapse sidebar"}
          >
            {isCollapsed ? (
              <PanelLeftOpen className="size-8" />
            ) : (
              <PanelLeftClose className="size-8" />
            )}
          </button>
          <button
            onClick={onClose}
            className="lg:hidden shrink-0 text-sidebar-foreground/70 size-10 flex items-center justify-center hover:text-white"
            aria-label="Close menu"
          >
            <X className="size-6" />
          </button>
        </div>
      </div>

      {/* Nav items */}
      <nav
        className={`flex-1 overflow-y-auto space-y-2 py-6 custom-scrollbar px-4 ${
          isCollapsed ? "lg:px-2" : "lg:px-4"
        }`}
      >
        {nav.map(({ to, label, icon: Icon }) => {
          const unread = unreadCounts[to] ?? 0;
          return (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex rounded-lg transition-all duration-300 ${
                  isActive
                    ? "bg-gold/10 text-gold border-l-4 border-gold shadow-sm"
                    : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-foreground border-l-4 border-transparent"
                } flex-row items-center py-3 gap-4 px-4 ${
                  isCollapsed
                    ? "lg:flex-col lg:items-center lg:justify-center lg:py-2 lg:gap-1 lg:px-1"
                    : "lg:flex-row lg:items-center lg:py-3 lg:gap-4 lg:px-4"
                }`
              }
              title={isCollapsed ? (unread > 0 ? `${label} (${unread} new)` : label) : undefined}
            >
              <div className="relative shrink-0">
                <Icon className={`size-6 ${isCollapsed ? "lg:size-5" : "lg:size-6"}`} />
                {unread > 0 && isCollapsed && (
                  <span className="hidden lg:block absolute -right-0.5 -top-0.5 size-2.5 rounded-full bg-gold ring-2 ring-sidebar" />
                )}
              </div>
              <span
                className={`transition-all duration-300 whitespace-nowrap text-base flex-1 ${
                  isCollapsed
                    ? "lg:text-xs lg:leading-tight lg:text-center lg:truncate lg:w-full lg:px-0.5"
                    : "lg:whitespace-nowrap lg:text-base lg:flex-1"
                }`}
              >
                {label}
              </span>
              {unread > 0 && (
                <span
                  className={`flex h-5 w-5 items-center justify-center rounded-full bg-gold text-[10px] font-bold text-navy shadow-sm ${
                    isCollapsed ? "lg:hidden" : ""
                  }`}
                >
                  {unread}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* User footer */}
      <div className="shrink-0 border-t border-sidebar-border p-2 transition-all duration-300">
        <button
          onClick={() => {
            signOut();
            navigate("/login");
          }}
          className={`flex flex-row gap-3 items-center justify-center w-full py-2.5 lg:py-1.5 rounded-lg bg-red-500/5 text-red-400 hover:bg-red-500 hover:text-white transition-all duration-300 group ${
            isCollapsed ? "lg:flex-col lg:gap-0.5" : "lg:flex-row lg:gap-3"
          }`}
          aria-label="Sign out"
          title="Sign out"
        >
          <LogOut
            className={`size-5 ${
              isCollapsed ? "lg:size-4" : "lg:size-5"
            } group-hover:scale-110 transition-transform`}
          />
          <span
            className={`transition-all duration-300 font-bold block text-sm ${
              isCollapsed
                ? "lg:text-[9px] lg:leading-tight lg:text-center lg:font-medium"
                : "lg:font-bold lg:block lg:text-sm"
            }`}
          >
            Sign Out
          </span>
        </button>
      </div>
    </aside>
  );
}
