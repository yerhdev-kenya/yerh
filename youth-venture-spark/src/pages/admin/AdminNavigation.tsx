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
      title="Admin · Navigation"
      subtitle="What appears in each role's sidebar, and in what order. Changes apply immediately for every signed-in user in that role."
    >
      <NavigationEditor />
    </AppShell>
  );
}
