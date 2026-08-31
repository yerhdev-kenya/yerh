// Constants both track route modules need. Neither track owns a table this
// depends on, so it lives outside rows.ts and either dev may extend it —
// unlike YerhApp.tsx/rows.ts, this isn't a frozen file.
export const ADMIN_PORTAL_ROLES = ["platform_admin", "content_manager"] as const;

/** Roles that have a dashboard — guests must apply and be approved first. */
export const DASHBOARD_ROLES = [
  "guest_public",
  "youth_entrepreneur",
  "mentor",
  "complementor",
  "content_manager",
  "platform_admin",
] as const;
