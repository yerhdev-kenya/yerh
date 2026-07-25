import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AppShell } from "@/components/yerh/AppShell";
import { Pill, EmptyHint } from "@/components/yerh/ui-bits";
import { Button } from "@/components/ui/button";
import { EVENTS, EVENT_REGISTRANTS, type Registrant } from "@/app/mock-data";
import { ArrowLeft, CheckCircle2, Circle, Download } from "lucide-react";
import { toast } from "sonner";

export default function EventAttendance() {
  const { id } = useParams();
  const event = EVENTS.find((e) => e.id === id);
  const [roster, setRoster] = useState<Registrant[]>(() =>
    id ? (EVENT_REGISTRANTS[id] ?? []) : [],
  );

  if (!event) {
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

  const attendedCount = roster.filter((r) => r.attended).length;

  const toggle = (email: string) =>
    setRoster((r) =>
      r.map((reg) => (reg.email === email ? { ...reg, attended: !reg.attended } : reg)),
    );

  const markAll = (attended: boolean) => setRoster((r) => r.map((reg) => ({ ...reg, attended })));

  const exportCsv = () => {
    const rows = [
      ["Name", "Email", "Attended"],
      ...roster.map((r) => [r.name, r.email, r.attended ? "Yes" : "No"]),
    ];
    const csv = rows
      .map((row) => row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${event.name.replace(/\s+/g, "_")}_attendance.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Attendance exported", { description: "CSV file downloaded." });
  };

  return (
    <AppShell
      title="Attendance"
      subtitle={event.name}
      actions={
        <Link to="/admin/events">
          <Button size="sm" variant="outline">
            <ArrowLeft className="size-4" /> Events
          </Button>
        </Link>
      }
    >
      <div className="card-soft mb-4 flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="flex items-center gap-4">
          <div>
            <div className="font-display text-2xl font-bold text-navy">
              {attendedCount}/{roster.length}
            </div>
            <div className="text-xs text-muted-foreground">marked present</div>
          </div>
          <Pill tone="gold">{event.date}</Pill>
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" onClick={() => markAll(true)}>
            Mark all present
          </Button>
          <Button size="sm" variant="outline" onClick={() => markAll(false)}>
            Clear all
          </Button>
          <Button
            size="sm"
            className="bg-navy text-navy-foreground hover:bg-navy/90"
            onClick={exportCsv}
          >
            <Download className="size-4" /> Export CSV
          </Button>
        </div>
      </div>

      <div className="card-soft overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-4 py-3 text-left">Name</th>
              <th className="px-4 py-3 text-left">Email</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {roster.map((r) => (
              <tr key={r.email} className="hover:bg-muted/30">
                <td className="px-4 py-3 font-medium text-navy">{r.name}</td>
                <td className="px-4 py-3 text-muted-foreground">{r.email}</td>
                <td className="px-4 py-3">
                  <Pill tone={r.attended ? "success" : "default"}>
                    {r.attended ? "Present" : "Absent"}
                  </Pill>
                </td>
                <td className="px-4 py-3 text-right">
                  <Button size="sm" variant="ghost" onClick={() => toggle(r.email)}>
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
    </AppShell>
  );
}
