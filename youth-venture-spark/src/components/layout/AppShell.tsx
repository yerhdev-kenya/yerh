import { DashboardAnnouncementBanner } from "@/components/layout/DashboardAnnouncementBanner";
import { useEffect, useState, type ReactNode } from "react";
import { useLocation, Navigate } from "react-router-dom";
import { useAuth } from "@/app/auth-context";
import { AppSidebar } from "@/components/layout/AppSidebar";
import { AppTopbar } from "@/components/layout/AppTopbar";
import { useIsMobile } from "@/hooks/use-mobile";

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
  const { user, loading } = useAuth();
  const loc = useLocation();
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(false);

  // Default to mini sidebar on desktop
  const [isCollapsed, setIsCollapsed] = useState(true);
  const [isHovered, setIsHovered] = useState(false);

  // Automatically close mobile sidebar on route navigation
  useEffect(() => {
    setOpen(false);
  }, [loc.pathname]);

  // Auto-collapse after 5s idle on desktop only
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (!isMobile && !isCollapsed && !isHovered) {
      timer = setTimeout(() => {
        setIsCollapsed(true);
      }, 5000);
    }
    return () => clearTimeout(timer);
  }, [isMobile, isCollapsed, isHovered]);

  if (loading) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center">
        <div className="size-8 border-4 border-navy/20 border-t-gold rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    if (typeof window !== "undefined" && !loc.pathname.startsWith("/login")) {
      return <Navigate to="/login" state={{ from: loc.pathname }} replace />;
    }
    return null;
  }

  const toggleCollapse = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsCollapsed(!isCollapsed);
  };

  return (
    <div className="min-h-screen bg-surface overflow-x-hidden">
      <AppSidebar
        open={open}
        isCollapsed={isCollapsed}
        onClose={() => setOpen(false)}
        onToggleCollapse={toggleCollapse}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      />

      {open && (
        <div className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={() => setOpen(false)} />
      )}

      <div
        className={`transition-all duration-300 flex flex-col min-h-screen w-full min-w-0 ${isCollapsed ? "lg:pl-28" : "lg:pl-72"}`}
      >
        <DashboardAnnouncementBanner />
        <AppTopbar
          title={title}
          subtitle={subtitle}
          actions={actions}
          onMenuOpen={() => setOpen(true)}
        />
        <main className="px-4 py-6 lg:px-8 lg:py-8 flex-1 min-w-0 w-full overflow-x-hidden">
          {children}
        </main>
      </div>
    </div>
  );
}
