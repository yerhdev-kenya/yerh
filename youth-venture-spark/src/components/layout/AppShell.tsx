import { DashboardAnnouncementBanner } from "@/components/layout/DashboardAnnouncementBanner";
import { useEffect, useState, type ReactNode } from "react";
import { useLocation, Navigate } from "react-router-dom";
import { useAuth } from "@/app/auth-context";
import { AppSidebar } from "@/components/layout/AppSidebar";
import { AppTopbar } from "@/components/layout/AppTopbar";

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
  const { user } = useAuth();
  const loc = useLocation();
  const [open, setOpen] = useState(false);

  // Auto-collapse logic
  const [timerCollapsed, setTimerCollapsed] = useState(false);
  const [manualCollapsed, setManualCollapsed] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setTimerCollapsed(true), 30000);
    return () => clearTimeout(timer);
  }, []);

  if (!user) {
    if (typeof window !== "undefined" && !loc.pathname.startsWith("/login")) {
      return <Navigate to="/login" replace />;
    }
    return null;
  }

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
      <AppSidebar
        open={open}
        isCollapsed={isCollapsed}
        isHovered={isHovered}
        timerCollapsed={timerCollapsed}
        manualCollapsed={manualCollapsed}
        onClose={() => setOpen(false)}
        onToggleCollapse={toggleCollapse}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      />

      {open && (
        <div className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={() => setOpen(false)} />
      )}

      <div
        className={`transition-all duration-300 flex flex-col min-h-screen ${isCollapsed ? "lg:pl-20" : "lg:pl-64"}`}
      >
        <DashboardAnnouncementBanner />
        <AppTopbar
          title={title}
          subtitle={subtitle}
          actions={actions}
          onMenuOpen={() => setOpen(true)}
        />
        <main className="px-4 py-6 lg:px-8 lg:py-8 flex-1">{children}</main>
      </div>
    </div>
  );
}
