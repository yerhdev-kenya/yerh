import { useEffect, useState, type ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { useAuth, type DbRoleName } from "@/app/auth-context";
import { ROLE_HOME } from "@/config/roles";

function ProtectedRouteLoader() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setVisible(true), 150);
    return () => window.clearTimeout(timer);
  }, []);

  if (!visible) return null;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-background">
      <div className="flex size-12 items-center justify-center rounded-full bg-navy/5 ring-1 ring-navy/10">
        <Loader2 className="size-6 animate-spin text-gold" />
      </div>
      <p className="text-sm font-medium text-muted-foreground">Loading workspace…</p>
    </div>
  );
}

interface ProtectedRouteProps {
  children: ReactNode;
  /** Roles allowed to view this route. Omit to allow any signed-in user with a dashboard. */
  roles?: DbRoleName[];
  /** Required permission name (see supabase/seed-data/permissions.csv). Checked in addition to `roles`. */
  permission?: string;
  /**
   * Set false for routes a guest may use while signed in but not yet approved
   * for a role (e.g. the application flow itself).
   */
  requiresDashboard?: boolean;
}

export function ProtectedRoute({
  children,
  roles,
  permission,
  requiresDashboard = true,
}: ProtectedRouteProps) {
  const { user, loading, hasPermission } = useAuth();
  const location = useLocation();

  if (loading) return <ProtectedRouteLoader />;

  if (!user) {
    const redirectTarget = `${location.pathname}${location.search}`;
    return (
      <Navigate
        to={`/login?redirect=${encodeURIComponent(redirectTarget)}`}
        state={{ from: location.pathname }}
        replace
      />
    );
  }

  // Resume pending post-OAuth redirect (e.g. returning from Google sign-in to an opportunity)
  try {
    const pendingRedirect = localStorage.getItem("yerh_post_auth_redirect");
    if (
      pendingRedirect &&
      pendingRedirect.startsWith("/") &&
      pendingRedirect !== location.pathname
    ) {
      localStorage.removeItem("yerh_post_auth_redirect");
      return <Navigate to={pendingRedirect} replace />;
    }
  } catch {
    // ignore storage access issues
  }

  // Guests can browse the public site but have no dashboard until they apply
  // for a role and an administrator approves it.
  if (requiresDashboard && !user.hasDashboard) {
    return <Navigate to="/apply" replace />;
  }

  const roleAllowed = !roles || roles.includes(user.role);
  const permissionAllowed = !permission || hasPermission(permission);

  if (!roleAllowed || !permissionAllowed) {
    return <Navigate to={ROLE_HOME[user.role]} replace />;
  }

  return <>{children}</>;
}
