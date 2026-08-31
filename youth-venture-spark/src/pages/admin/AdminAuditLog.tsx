import { AppShell } from "@/components/layout/AppShell";
import { Pill, EmptyHint } from "@/components/shared";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuditLogs } from "@/hooks/useAdmin";
import { ScrollText } from "lucide-react";

export default function AdminAuditLog() {
  const { data: logs = [], isLoading } = useAuditLogs();

  return (
    <AppShell
      title="Admin · Audit Log"
      subtitle="Every approval, role change, suspension and certificate issuance, logged server-side."
    >
      {isLoading && <Skeleton className="h-96 rounded-xl" />}

      {!isLoading && logs.length === 0 && (
        <EmptyHint>
          <ScrollText className="mx-auto mb-2 size-6 text-muted-foreground" /> No audited actions
          yet.
        </EmptyHint>
      )}

      {!isLoading && logs.length > 0 && (
        <div className="card-soft overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-4 py-3 text-left">Action</th>
                <th className="px-4 py-3 text-left">Entity</th>
                <th className="px-4 py-3 text-left">By</th>
                <th className="px-4 py-3 text-left">Details</th>
                <th className="px-4 py-3 text-left">When</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {logs.map((l) => (
                <tr key={l.id} className="hover:bg-muted/30">
                  <td className="px-4 py-3">
                    <Pill tone="navy">{l.action.replace(/_/g, " ")}</Pill>
                  </td>
                  <td className="px-4 py-3 text-navy">{l.entity_type.replace(/_/g, " ")}</td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {l.profiles?.full_name ?? "System"}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                    {l.details ? JSON.stringify(l.details) : "—"}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {new Date(l.created_at).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AppShell>
  );
}
