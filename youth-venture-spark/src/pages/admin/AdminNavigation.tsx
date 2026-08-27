import { AppShell } from "@/components/layout/AppShell";
import { NavigationEditor } from "@/components/admin/NavigationEditor";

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
