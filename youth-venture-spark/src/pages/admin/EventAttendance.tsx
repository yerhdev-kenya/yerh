import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import { Pill, EmptyHint } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useEvent, useEventRoster, useMarkAttendance } from "@/hooks/useEvents";
import { ArrowLeft, CheckCircle2, Circle, Download } from "lucide-react";
import { toast } from "sonner";

export default function EventAttendance() {
  const { id } = useParams();
  const { data: event, isLoading: eventLoading } = useEvent(id);
  const { data: roster, isLoading: rosterLoading } = useEventRoster(id);
  const markAttendance = useMarkAttendance();
  const [bulkPending, setBulkPending] = useState(false);

  const isLoading = eventLoading || rosterLoading;

  if (!isLoading && !event) {
    return (
      <AppShell
        title="Attendance"
        actions={
          <Link to="/admin/events">
            <Button size="sm" variant="outline">
              <ArrowLeft className="size-4" /> Events
            </Button>
          </Link>
        }
      >
        <EmptyHint>Event not found.</EmptyHint>
      </AppShell>
    );
  }

  const registrants = roster ?? [];
  const attendedCount = registrants.filter((r) => r.attended).length;

  const toggle = (registrationId: string, attended: boolean) => {
    markAttendance.mutate(
      { registrationId, attended: !attended },
      {
        onSuccess: () => toast.success(!attended ? "Marked present" : "Marked absent"),
        onError: (err) => toast.error("Could not update attendance", { description: err.message }),
      },
    );
  };

  const markAll = async (attended: boolean) => {
    setBulkPending(true);
    try {
      await Promise.all(
        registrants
          .filter((r) => r.attended !== attended)
          .map((r) => markAttendance.mutateAsync({ registrationId: r.id, attended })),
      );
      toast.success(attended ? "Everyone marked present" : "Attendance cleared");
    } catch (err) {
      toast.error("Some updates failed", {
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setBulkPending(false);
    }
  };

  const exportCsv = () => {
    if (!event) return;
    const rows = [
      ["Name", "Registered at", "Status"],
      ...registrants.map((r) => [
        r.profiles?.full_name ?? "Unknown",
        new Date(r.registered_at).toLocaleString(),
        r.attended ? "Attended" : "No-show",
      ]),
    ];
    const csv = rows
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${event.title.replace(/\s+/g, "_")}_attendance.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Attendance exported", { description: "CSV file downloaded." });
  };

  return (
    <AppShell
      title="Attendance"
      subtitle={event?.title}
      actions={
        <Link to="/admin/events">
          <Button size="sm" variant="outline">
            <ArrowLeft className="size-4" /> Events
          </Button>
        </Link>
      }
    >
      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-20 w-full rounded-lg" />
          <Skeleton className="h-64 w-full rounded-lg" />
        </div>
      ) : (
        <>
          <div className="card-soft mb-4 flex flex-wrap items-center justify-between gap-4 p-5">
            <div className="flex items-center gap-4">
              <div>
                <div className="font-display text-2xl font-bold text-navy">
                  {attendedCount}/{registrants.length}
                </div>
                <div className="text-xs text-muted-foreground">marked present</div>
              </div>
              {event && <Pill tone="gold">{new Date(event.start_time).toLocaleDateString()}</Pill>}
            </div>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => markAll(true)}
                disabled={bulkPending}
              >
                Mark all present
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => markAll(false)}
                disabled={bulkPending}
              >
                Clear all
              </Button>
              <Button
                size="sm"
                className="bg-navy text-navy-foreground hover:bg-navy/90"
                onClick={exportCsv}
                disabled={registrants.length === 0}
              >
                <Download className="size-4" /> Export CSV
              </Button>
            </div>
          </div>

          {registrants.length === 0 ? (
            <EmptyHint>No one has registered for this event yet.</EmptyHint>
          ) : (
            <div className="card-soft overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3 text-left">Name</th>
                    <th className="px-4 py-3 text-left">Registered</th>
                    <th className="px-4 py-3 text-left">Status</th>
                    <th className="px-4 py-3"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {registrants.map((r) => (
                    <tr key={r.id} className="hover:bg-muted/30">
                      <td className="px-4 py-3 font-medium text-navy">
                        {r.profiles?.full_name ?? "Unknown"}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {new Date(r.registered_at).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3">
                        <Pill tone={r.attended ? "success" : "default"}>
                          {r.attended ? "Present" : "Absent"}
                        </Pill>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => toggle(r.id, r.attended)}
                          disabled={markAttendance.isPending}
                        >
                          {r.attended ? (
                            <CheckCircle2 className="size-4 text-emerald-600" />
                          ) : (
                            <Circle className="size-4 text-muted-foreground" />
                          )}
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </AppShell>
  );
}
