import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth, type DbRoleName } from "@/app/auth-context";

interface ProtectedRouteProps {
  children: ReactNode;
  /** Roles allowed to view this route. Omit to allow any signed-in user. */
  roles?: DbRoleName[];
  /** Required permission name (see supabase/seed-data/permissions.csv). Checked in addition to `roles`. */
  permission?: string;
}

export function ProtectedRoute({ children, roles, permission }: ProtectedRouteProps) {
  const { user, loading, hasPermission } = useAuth();
  const location = useLocation();

  if (loading) return null;

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  const roleAllowed = !roles || roles.includes(user.role);
  const permissionAllowed = !permission || hasPermission(permission);

  if (!roleAllowed || !permissionAllowed) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}
