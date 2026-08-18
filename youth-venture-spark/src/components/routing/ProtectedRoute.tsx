import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth, type DbRoleName } from "@/app/auth-context";
import { ROLE_HOME } from "@/config/roles";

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

  if (loading) return null;

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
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
