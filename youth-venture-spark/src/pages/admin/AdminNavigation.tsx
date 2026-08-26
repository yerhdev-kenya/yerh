import { AppShell } from "@/components/layout/AppShell";
import { NavigationEditor } from "@/components/admin/NavigationEditor";

/**
 * Sidebar structure — paths, permissions, ordering. Platform-admin only:
 * this is a routing/permissions concern, not content, so it stays out of
 * the content manager's CMS surface (AdminSiteContent.tsx).
 */
export default function AdminNavigation() {
  return (
    <AppShell
      title="Navigation Settings"
      subtitle="Control what the sidebar looks like for different users across the platform."
    >
      <div className="mx-auto max-w-5xl space-y-8">
        <NavigationEditor />
      </div>
    </AppShell>
  );
}
