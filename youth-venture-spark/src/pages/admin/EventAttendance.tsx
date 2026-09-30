import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import QRCode from "qrcode";
import { AppShell } from "@/components/layout/AppShell";
import { Pill, EmptyHint } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useEvent,
  useEventRoster,
  useMarkAttendance,
  useEventCheckinCode,
} from "@/hooks/useEvents";
import { buildCheckinParam } from "@/lib/types/events";
import { ArrowLeft, CheckCircle2, Circle, Download, QrCode } from "lucide-react";
import { toast } from "sonner";

/**
 * The live check-in panel: a rotating QR plus the same code in large type.
 *
 * Participants scan with their phone's native camera (the QR is a normal URL
 * into the app) or type the six digits if scanning is awkward. The code is
 * derived server-side from a per-event secret and the current 60-second
 * window, so nothing here is guessable and nothing needs storing.
 */
function LiveCheckinPanel({
  eventId,
  eventCode,
}: {
  eventId: string;
  eventCode?: string | null;
}) {
  const [open, setOpen] = useState(false);
  const { data: checkin, isLoading, error } = useEventCheckinCode(eventId, open && !eventCode);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);

  const effectiveCode = eventCode || checkin?.code;
  const checkinUrl = effectiveCode
    ? `${window.location.origin}/events/mine?checkin=${buildCheckinParam(eventId, effectiveCode)}`
    : null;

  useEffect(() => {
    if (!checkinUrl) {
      setQrDataUrl(null);
      return;
    }
    let active = true;
    QRCode.toDataURL(checkinUrl, { margin: 1, width: 480 }).then((url) => {
      if (active) setQrDataUrl(url);
    });
    return () => {
      active = false;
    };
  }, [checkinUrl]);

  const openProjection = () => {
    if (!qrDataUrl || !effectiveCode) return;
    const win = window.open("", "_blank");
    if (!win) return;
    
    win.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Event Check-in</title>
          <style>
            body { 
              margin: 0; 
              display: flex; 
              flex-direction: column; 
              align-items: center; 
              justify-content: center; 
              height: 100vh; 
              font-family: system-ui, -apple-system, sans-serif;
              background-color: #f8fafc;
              color: #0f172a;
            }
            .code-title {
              font-size: 3rem;
              text-transform: uppercase;
              letter-spacing: 0.1em;
              color: #64748b;
              margin-bottom: 1rem;
            }
            .code {
              font-size: 10rem;
              font-weight: 800;
              letter-spacing: 0.2em;
              color: #0f172a;
              margin-bottom: 2rem;
              font-family: monospace;
            }
            img {
              width: 500px;
              height: 500px;
              border-radius: 2rem;
              box-shadow: 0 10px 25px rgba(0,0,0,0.1);
              padding: 1rem;
              background: white;
            }
          </style>
        </head>
        <body>
          <div class="code-title">Event Check-in Code</div>
          <div class="code">${effectiveCode}</div>
          <img src="${qrDataUrl}" alt="QR Code" />
        </body>
      </html>
    `);
    win.document.close();
  };

  return (
    <div className="card-soft mb-4 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="font-display font-semibold text-navy">Live check-in</div>
          <p className="text-xs text-muted-foreground">
            Show this to the room. Participants scan it, or type the code.
          </p>
        </div>
        <Button
          size="sm"
          variant={open ? "outline" : "default"}
          className={open ? "" : "bg-navy text-navy-foreground hover:bg-navy/90"}
          onClick={() => setOpen((o) => !o)}
        >
          <QrCode className="size-4" /> {open ? "Hide" : "Start check-in"}
        </Button>
      </div>

      {open && (
        <div className="mt-4 flex flex-col items-center gap-4 rounded-xl border border-border bg-muted/20 p-6 sm:flex-row sm:justify-center relative">
          {error && !eventCode ? (
            <p className="text-sm text-rose-600">
              {(error as Error).message ||
                "You do not have permission to run check-in for this event."}
            </p>
          ) : !eventCode && (isLoading || !checkin) ? (
            <Skeleton className="size-56 rounded-xl" />
          ) : (
            <>
              {qrDataUrl && (
                <img
                  src={qrDataUrl}
                  alt="Check-in QR code"
                  className="size-56 rounded-xl bg-white p-2 shadow-sm cursor-pointer hover:shadow-md transition-shadow"
                  onClick={openProjection}
                  title="Click to project full screen"
                />
              )}
              <div className="text-center sm:text-left flex-1">
                <div className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                  {eventCode ? "Event Check-in Code" : "Or read this out"}
                </div>
                <div className="mt-1 font-mono text-5xl font-bold tracking-[0.2em] text-navy">
                  {effectiveCode}
                </div>
                <div className="mt-2 text-xs text-muted-foreground mb-4">
                  {eventCode
                    ? "Attendees enter this code on the events page or scan the QR code"
                    : "Changes every minute · refreshes automatically"}
                </div>
                <Button size="sm" variant="outline" onClick={openProjection}>
                  Project Fullscreen
                </Button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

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

  const registrants = [...(roster ?? [])].sort(
    (a, b) => new Date(b.registered_at).getTime() - new Date(a.registered_at).getTime()
  );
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
          {id && <LiveCheckinPanel eventId={id} eventCode={event?.check_in_code} />}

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
