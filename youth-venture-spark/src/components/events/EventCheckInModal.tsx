import { useState } from "react";
import { format } from "date-fns";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Pill } from "@/components/shared";
import { StakeholderLogoGrid } from "@/components/events/StakeholderLogoGrid";
import { deliveryModeLabel } from "@/components/events/EventListingCard";
import { useCheckInWithToken } from "@/hooks/useEvents";
import type { EventWithMeta } from "@/lib/types/events";
import type { EventRow } from "@/lib/rows";
import {
  MapPin,
  Video,
  Calendar,
  ExternalLink,
  CheckCircle2,
  Navigation,
  X,
} from "lucide-react";
import { toast } from "sonner";

interface EventCheckInModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  event: EventWithMeta | (EventRow & Partial<EventWithMeta>);
  isAttended?: boolean;
  onCheckInSuccess?: () => void;
}

export function EventCheckInModal({
  open,
  onOpenChange,
  event,
  isAttended = false,
  onCheckInSuccess,
}: EventCheckInModalProps) {
  const [codeEntry, setCodeEntry] = useState("");
  const [attendedLocally, setAttendedLocally] = useState(isAttended);
  const checkInMutation = useCheckInWithToken();

  const isVirtual = event.delivery_mode === "virtual";
  const isHybrid = event.delivery_mode === "hybrid";
  const hasPhysicalVenue = !isVirtual || !!event.venue_name;
  const hasVirtualMeet = isVirtual || isHybrid || !!event.meeting_link;

  const handleCheckIn = () => {
    if (!codeEntry.trim()) {
      toast.error("Please enter the check-in code.");
      return;
    }

    checkInMutation.mutate(
      { eventId: event.id, code: codeEntry.trim().toUpperCase() },
      {
        onSuccess: () => {
          toast.success("You are checked in!", { description: event.title });
          setAttendedLocally(true);
          setCodeEntry("");
          onCheckInSuccess?.();
          
          if (event.meeting_link) {
            window.open(event.meeting_link, "_blank", "noopener,noreferrer");
          }
        },
        onError: (err: Error) => {
          toast.error("Check-in failed", { description: err.message });
        },
      },
    );
  };

  const mapsQuery = encodeURIComponent(
    [event.venue_name, event.venue_address].filter(Boolean).join(", ") || event.title,
  );
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`;

  const formattedDate = (() => {
    try {
      return format(new Date(event.start_time), "EEEE, MMMM d, yyyy · h:mm a");
    } catch {
      return event.start_time;
    }
  })();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl p-6 rounded-3xl">
        <DialogHeader className="space-y-3 text-left">
          <div className="flex flex-wrap items-center gap-2">
            <Pill tone="gold" className="text-[10px] uppercase font-bold tracking-wider">
              {event.event_type || "Event"}
            </Pill>
            <Pill tone="navy" className="text-[10px] uppercase font-bold tracking-wider">
              {deliveryModeLabel(event.delivery_mode)}
            </Pill>
            {attendedLocally && (
              <Pill tone="success" className="text-[10px] uppercase font-bold tracking-wider">
                Checked In
              </Pill>
            )}
          </div>

          <DialogTitle className="font-display text-2xl font-bold text-navy leading-snug">
            {event.title}
          </DialogTitle>

          <DialogDescription className="text-xs text-muted-foreground flex items-center gap-1.5 pt-1">
            <Calendar className="size-3.5 text-gold shrink-0" />
            <span>{formattedDate}</span>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 py-3">
          {/* Physical Venue Details Card */}
          {hasPhysicalVenue && (
            <div className="rounded-2xl border border-navy/20 bg-gradient-to-br from-navy/5 via-white to-gold/5 p-4 sm:p-5 shadow-xs">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="size-10 rounded-xl bg-navy text-white flex items-center justify-center shrink-0 shadow-xs">
                    <MapPin className="size-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-navy text-base">
                      {event.venue_name || "Physical Venue Location"}
                    </h4>
                    {event.venue_address && (
                      <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                        {event.venue_address}
                      </p>
                    )}
                    <p className="text-[11px] text-muted-foreground/80 mt-1">
                      Event is taking place in-person at this location.
                    </p>
                  </div>
                </div>

                {(event.venue_name || event.venue_address) && (
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="shrink-0 inline-flex items-center gap-1 text-xs font-semibold text-navy bg-white border border-border/80 px-3 py-1.5 rounded-full hover:bg-navy/5 hover:border-navy transition-all shadow-2xs"
                  >
                    <Navigation className="size-3 text-gold" />
                    <span>Map</span>
                    <ExternalLink className="size-2.5 opacity-60" />
                  </a>
                )}
              </div>
            </div>
          )}

          {/* Virtual Meet Button / Card */}
          {hasVirtualMeet && (
            <div className="rounded-2xl border border-gold/40 bg-gold/5 p-4 sm:p-5 shadow-xs">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="size-10 rounded-xl bg-gold/20 text-navy flex items-center justify-center shrink-0">
                    <Video className="size-5 text-navy" />
                  </div>
                  <div>
                    <h4 className="font-bold text-navy text-sm">Online Virtual Meeting</h4>
                    <p className="text-xs text-muted-foreground">
                      {event.meeting_link
                        ? "Connect to the live virtual stream"
                        : "Meeting link will be available prior to the session start."}
                    </p>
                  </div>
                </div>

                {event.meeting_link ? (
                  <a
                    href={event.meeting_link}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full sm:w-auto"
                  >
                    <Button className="w-full sm:w-auto bg-navy text-white hover:bg-navy/90 font-bold rounded-full px-5 h-10 shadow-xs">
                      <Video className="size-4 mr-1.5" />
                      Join Virtual Meet
                      <ExternalLink className="size-3.5 ml-1 opacity-70" />
                    </Button>
                  </a>
                ) : (
                  <span className="text-xs italic text-muted-foreground">Link coming soon</span>
                )}
              </div>
            </div>
          )}

          {/* Event Description */}
          {event.description && (
            <div className="rounded-2xl border border-border/60 bg-surface/30 p-4 sm:p-5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-navy mb-2">
                About this event
              </h4>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
                {event.description}
              </p>
            </div>
          )}

          {/* Check-In Action Section */}
          <div className="rounded-2xl border border-border/70 bg-white p-4 sm:p-5 shadow-xs">
            <h4 className="text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
              Attendance Check-In
            </h4>
            {attendedLocally ? (
              <div className="flex items-center gap-2 text-emerald-700 bg-emerald-50 border border-emerald-200/60 rounded-xl p-3 text-xs font-semibold">
                <CheckCircle2 className="size-4 shrink-0 text-emerald-600" />
                <span>You are successfully checked in for this event!</span>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-xs text-muted-foreground">
                  Enter the check-in code provided by the organizer or facilitator to confirm your attendance.
                </p>
                <div className="flex flex-col sm:flex-row gap-2">
                  <Input
                    value={codeEntry}
                    onChange={(e) =>
                      setCodeEntry(
                        e.target.value
                          .toUpperCase()
                          .replace(/[^A-Z0-9_-]/g, "")
                          .slice(0, 12),
                      )
                    }
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && codeEntry.trim().length >= 4) {
                        handleCheckIn();
                      }
                    }}
                    placeholder="ENTER CODE"
                    className="h-10 text-center font-mono font-bold tracking-[0.2em] uppercase max-w-xs"
                  />
                  <Button
                    onClick={handleCheckIn}
                    disabled={codeEntry.trim().length < 4 || checkInMutation.isPending}
                    className="bg-gold text-navy hover:bg-gold/90 font-bold rounded-xl px-5 h-10 shadow-xs"
                  >
                    <CheckCircle2 className="size-4 mr-1.5" />
                    {checkInMutation.isPending ? "Confirming..." : "Confirm Check-In"}
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Sponsors, Partners & Stakeholders */}
          <StakeholderLogoGrid eventId={event.id} />
        </div>

        <DialogFooter className="mt-4 pt-3 border-t border-border/40 flex items-center justify-between gap-3 sm:justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="rounded-full px-6 font-semibold"
          >
            <X className="size-3.5 mr-1.5" />
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
