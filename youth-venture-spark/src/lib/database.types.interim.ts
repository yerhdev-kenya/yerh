// Interim, hand-written types for tables whose migration is written and
// committed but not yet applied to the project — the "mid-wave each
// developer types new tables in their own interim file" case the delivery
// plan's file-ownership contract describes for database.types.ts.
//
// nav_items (supabase/migrations/20260819099000_gen007_cms_navigation.sql)
// landed after the Supabase MCP connection dropped mid-session, so it could
// not be applied and database.types.ts could not be regenerated. Once it is
// applied, regenerate database.types.ts and delete this file — rows.platform.ts
// should then source NavItemRow/Insert/Update from Row<"nav_items"> like
// every other alias there, not from here.

export interface NavItemRowInterim {
  id: string;
  nav_group: "entrepreneur" | "mentor" | "complementor" | "admin";
  path: string;
  label: string;
  icon: string;
  permission: string | null;
  order_index: number;
  is_active: boolean;
  updated_by: string | null;
  created_at: string;
  updated_at: string;
}

export type NavItemInsertInterim = Partial<
  Pick<NavItemRowInterim, "id" | "order_index" | "is_active" | "permission" | "updated_by">
> &
  Pick<NavItemRowInterim, "nav_group" | "path" | "label" | "icon">;

export type NavItemUpdateInterim = Partial<NavItemRowInterim>;
