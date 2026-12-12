import { useState, useRef, useEffect, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Menu, UserCircle, LayoutDashboard, LogOut, ChevronDown, RefreshCw } from "lucide-react";
import { NotificationBell } from "@/components/layout/NotificationBell";
import { useAuth } from "@/app/auth-context";
import { ROLE_HOME, ROLE_LABEL } from "@/config/roles";
import { useQueryClient } from "@tanstack/react-query";

interface AppTopbarProps {
  title?: string;
  subtitle?: string;
  actions?: ReactNode;
  onMenuOpen: () => void;
}

export function AppTopbar({ title, subtitle, actions, onMenuOpen }: AppTopbarProps) {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<number | null>(null);

  const clearCloseTimer = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const openDropdown = () => {
    clearCloseTimer();
    setDropdownOpen(true);
  };

  const scheduleCloseDropdown = () => {
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setDropdownOpen(false);
    }, 180);
  };

  const toggleDropdown = () => {
    clearCloseTimer();
    setDropdownOpen((prev) => !prev);
  };

  // Click outside or Escape to close user dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        clearCloseTimer();
        setDropdownOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        clearCloseTimer();
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      clearCloseTimer();
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const handleSignOut = async () => {
    setDropdownOpen(false);
    await signOut();
    navigate("/login");
  };

  const initial = user?.profile?.full_name?.charAt(0) || user?.email?.charAt(0) || "Y";

  return (
    <header className="sticky top-0 z-[40] border-b border-border bg-background/85 backdrop-blur">
      <div className="flex h-16 items-center gap-4 px-4 lg:px-8">
        <button
          type="button"
          onClick={onMenuOpen}
          className="lg:hidden inline-flex shrink-0 items-center justify-center size-10 rounded-none border border-border/70 bg-white/90 text-navy shadow-sm transition-colors hover:bg-muted cursor-pointer"
          aria-label="Open sidebar"
        >
          <Menu className="size-5" />
        </button>

        <div className="flex-1 min-w-0">
          {title && (
            <h1 className="font-display text-xl font-semibold tracking-tight text-navy truncate">
              {title}
            </h1>
          )}
          {subtitle && <p className="text-xs text-muted-foreground truncate">{subtitle}</p>}
        </div>

        <div className="flex items-center gap-3">
          {actions}

          {user && (
            <button
              onClick={async () => {
                setIsRefreshing(true);
                await queryClient.invalidateQueries();
                setTimeout(() => setIsRefreshing(false), 800);
              }}
              title="Refresh data"
              className="hidden sm:flex items-center justify-center gap-2 px-3 py-1.5 h-9 rounded-md border border-input bg-white text-sm font-medium text-navy hover:bg-navy/5 hover:text-navy hover:border-navy/30 transition-all cursor-pointer shadow-sm disabled:opacity-70 disabled:cursor-wait"
              disabled={isRefreshing}
            >
              <RefreshCw className={`size-4 ${isRefreshing ? "animate-spin text-navy" : ""}`} />
              {isRefreshing ? "Refreshing..." : "Refresh"}
            </button>
          )}

          <NotificationBell />

          {/* User Profile / Sign Out Dropdown */}
          {user && (
            <div
              ref={dropdownRef}
              className="relative"
              onMouseEnter={openDropdown}
              onMouseLeave={scheduleCloseDropdown}
            >
              <button
                type="button"
                onClick={toggleDropdown}
                className="flex items-center gap-2 p-1 rounded-none transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-gold hover:bg-muted/30"
                aria-label="User profile menu"
                aria-expanded={dropdownOpen}
              >
                <div className="flex items-center justify-center size-8 rounded-none bg-navy text-gold font-display font-bold text-xs shadow-sm overflow-hidden">
                  {user.profile.profile_photo_url ? (
                    <img
                      src={user.profile.profile_photo_url}
                      alt="Profile"
                      className="size-full object-cover"
                    />
                  ) : (
                    initial.toUpperCase()
                  )}
                </div>
                <ChevronDown className="size-3.5 text-muted-foreground hidden sm:block mr-1" />
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 top-full pt-2 z-[110]">
                  <div className="w-80 rounded-2xl border border-gold/30 bg-navy p-5 text-white shadow-2xl overflow-hidden animate-in fade-in-0 zoom-in-95 duration-150">
                    <div className="flex items-center gap-3">
                      <div className="grid size-12 shrink-0 place-items-center rounded-none border-[3px] border-gold bg-navy shadow-md overflow-hidden">
                        {user.profile.profile_photo_url ? (
                          <img
                            src={user.profile.profile_photo_url}
                            alt="Profile"
                            className="size-full object-cover"
                          />
                        ) : (
                          <span className="font-display text-lg font-bold uppercase text-white">
                            {initial.toUpperCase()}
                          </span>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-display font-bold text-white text-base">
                          {user.profile.full_name || "User"}
                        </p>
                        <p className="truncate text-xs text-white/60">{user.email}</p>
                      </div>
                    </div>

                    <span className="mt-3 inline-block rounded-none bg-gold/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-gold">
                      {ROLE_LABEL[user.role]}
                    </span>

                    <div className="mt-4 flex flex-col gap-2.5">
                      <Link
                        to={user.hasDashboard ? ROLE_HOME[user.role] : "/apply"}
                        onClick={() => {
                          clearCloseTimer();
                          setDropdownOpen(false);
                        }}
                        className="flex items-center justify-center gap-2 rounded-none bg-gold py-2.5 text-sm font-bold text-navy transition-colors hover:bg-gold/90 shadow-sm"
                      >
                        <LayoutDashboard className="size-4" />
                        {user.hasDashboard ? "My Dashboard" : "Apply for access"}
                      </Link>

                      <div className="flex gap-2">
                        <Link
                          to="/profile"
                          onClick={() => {
                            clearCloseTimer();
                            setDropdownOpen(false);
                          }}
                          className="flex flex-1 items-center justify-center gap-1.5 rounded-none border border-white/25 py-2 text-sm font-bold text-white transition-colors hover:border-gold hover:text-gold"
                        >
                          <UserCircle className="size-4" />
                          Profile
                        </Link>
                        <button
                          type="button"
                          onClick={handleSignOut}
                          className="flex flex-1 items-center justify-center gap-1.5 rounded-none border border-red-400/40 py-2 text-sm font-bold text-red-300 transition-colors hover:bg-red-500/15 hover:text-red-200 cursor-pointer"
                        >
                          <LogOut className="size-4" />
                          Sign Out
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
