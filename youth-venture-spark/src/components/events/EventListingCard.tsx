import type { ReactNode } from "react";
import { Pill, EventCapacityPill } from "@/components/shared";
import {
  EVENT_TYPE_LABEL,
  eventLocationLabel,
  registrationClosed,
  registrationDeadlineLabel,
  getEffectiveEventStatus,
  type EventWithMeta,
} from "@/lib/types/events";
import { Calendar as CalendarIcon, MapPin, AlertTriangle } from "lucide-react";

/**
 * The one event card used by the entrepreneur listing, the public listing and
 * the admin editor preview.
 *
 * Kept in a single place deliberately: the admin form now previews exactly
 * what participants see, and that promise only holds while there is one
 * implementation of the card.
 */

/** Fallback artwork for events created before cover uploads existed. */
const EVENT_PHOTOS = [
  "1540575467063-178a50c2df87",
  "1515187029135-18ee286d815b",
  "1531206715517-5c0ba140b2b8",
];

export function deliveryModeLabel(mode: string | null | undefined) {
  if (mode === "virtual") return "Virtual";
  if (mode === "in_person") return "In-person";
  if (mode === "hybrid") return "Hybrid";
  return mode ?? "";
}

export function formatEventDate(startIso: string, endIso: string) {
  const start = new Date(startIso);
  const end = new Date(endIso);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return "Date to be confirmed";
  const timeFormatter = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" });
  const sameDay = start.toDateString() === end.toDateString();
  if (sameDay) {
    return `${start.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}, ${timeFormatter.format(start)}`;
  }
  const sameMonth = start.getMonth() === end.getMonth() && start.getFullYear() === end.getFullYear();
  if (sameMonth) {
    return `${start.toLocaleDateString("en-US", { month: "short", day: "numeric" })} - ${end.toLocaleDateString("en-US", { day: "numeric", year: "numeric" })}, ${timeFormatter.format(start)}`;
  }
  return `${start.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })} - ${end.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}, ${timeFormatter.format(start)}`;
}

/**
 * The uploaded cover if there is one, otherwise a stable stock photo.
 *
 * The listings used to always pick a stock photo from the event id, so the
 * artwork admins uploaded never reached anyone.
 */
export function eventCoverImage(event: { id?: string | null; cover_image_url?: string | null }) {
  const cover = event.cover_image_url?.trim();
  if (cover) return cover;
  const seed = event.id ? Math.abs(event.id.charCodeAt(0)) : 0;
  return `https://images.unsplash.com/photo-${EVENT_PHOTOS[seed % EVENT_PHOTOS.length]}?w=600&q=80`;
}

/** The card blurb: the summary written for the card, else the full prose. */
export function eventBlurb(event: { summary?: string | null; description?: string | null }) {
  return event.summary?.trim() || event.description?.trim() || "";
}

export type EventCardData = Partial<EventWithMeta> & {
  title: string;
  start_time: string;
  end_time: string;
  delivery_mode: string;
};

export function EventListingCard({
  event,
  registeredCount = 0,
  showCapacity = true,
  statusPill,
  children,
  raised = false,
  isPast = false,
  footer,
  className = "",
}: {
  event: EventCardData;
  registeredCount?: number;
  showCapacity?: boolean;
  /** Top-right pill, e.g. "Booked" or the admin draft/published state. */
  statusPill?: ReactNode;
  /** Action bar and anything else rendered under the meta grid. */
  children?: ReactNode;
  raised?: boolean;
  /** When true, renders with grayed-out muted styling for past events. */
  isPast?: boolean;
  /** Expandable detail region rendered below the card body. */
  footer?: ReactNode;
  className?: string;
}) {
  const deadlineLabel = event.start_time ? registrationDeadlineLabel(event as EventWithMeta) : null;
  const closed = event.start_time ? registrationClosed(event as EventWithMeta) : false;
  const blurb = eventBlurb(event);
  const effectiveStatus = getEffectiveEventStatus(
    event as { status?: any; end_time: string },
  );

  return (
    <div
      className={`rounded-3xl border transition-all duration-500 ease-in-out overflow-hidden ${
        isPast
          ? "opacity-70 bg-slate-50/70 border-border/40 grayscale-[25%] shadow-none"
          : raised
            ? "bg-white shadow-lg border-navy/20 ring-1 ring-navy/5 -translate-y-1"
            : "bg-white border-border/60 shadow-sm hover:border-navy/30 hover:shadow-md"
      } ${className}`}
    >
      <div className="flex flex-col md:flex-row">
        <div className="md:w-72 h-56 md:h-auto shrink-0 relative overflow-hidden bg-muted m-2 rounded-[1.5rem]">
          <img
            src={eventCoverImage(event)}
            alt={event.title}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="flex-1 p-6 md:p-8 flex flex-col">
          <div className="flex flex-wrap justify-between items-start gap-2 mb-4">
            <div className="flex flex-wrap items-center gap-3 text-[10px] font-bold uppercase tracking-widest text-navy/70 border-b border-border/60 pb-3 mb-3">
              {effectiveStatus === "postponed" ? (
                <span className="text-rose-600 flex items-center gap-1">
                  <AlertTriangle className="size-3" /> POSTPONED
                </span>
              ) : effectiveStatus === "completed" || isPast ? (
                <span className="text-muted-foreground">COMPLETED</span>
              ) : (
                <span className="text-navy">UPCOMING</span>
              )}

              {event.event_type && (
                <>
                  <span className="w-1 h-1 rounded-full bg-border" />
                  <span>{EVENT_TYPE_LABEL[event.event_type] ?? event.event_type}</span>
                </>
              )}

              <span className="w-1 h-1 rounded-full bg-border" />
              <span>{deliveryModeLabel(event.delivery_mode)}</span>

              {showCapacity && event.capacity !== undefined && event.capacity !== null && (
                <>
                  <span className="w-1 h-1 rounded-full bg-border" />
                  <span>
                    {registeredCount} / {event.capacity} BOOKED
                  </span>
                </>
              )}
            </div>
            {statusPill}
          </div>

          <h3 className="font-display font-bold text-3xl text-navy mb-3 leading-tight">
            {event.title || "Untitled event"}
          </h3>

          {effectiveStatus === "postponed" && (
            <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700 flex items-center gap-2">
              <AlertTriangle className="size-4 shrink-0 text-rose-600" />
              <span>
                This event has been postponed.{" "}
                {event.rescheduled_date
                  ? `Rescheduled to ${new Date(event.rescheduled_date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}.`
                  : "A new date will be announced soon."}
              </span>
            </div>
          )}

          <p className="text-muted-foreground text-sm line-clamp-2 mb-6 font-medium">{blurb}</p>

          <div className="grid grid-cols-2 gap-4 mt-auto mb-4">
            <div>
              <div className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold mb-1">
                Date
              </div>
              <div className="text-sm font-bold text-navy flex items-center gap-1.5">
                <CalendarIcon size={14} className="text-gold" />{" "}
                {formatEventDate(event.start_time, event.end_time)}
              </div>
            </div>
            <div>
              <div className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold mb-1">
                Location
              </div>
              <div className="text-sm font-bold text-navy flex items-center gap-1.5 truncate pr-4">
                <MapPin size={14} className="text-gold shrink-0" /> {eventLocationLabel(event)}
              </div>
              {event.venue_address && (
                <div className="mt-0.5 truncate pr-4 text-xs text-muted-foreground">
                  {event.venue_address}
                </div>
              )}
            </div>
            {event.facilitator_name && (
              <div>
                <div className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold mb-1">
                  Facilitator
                </div>
                <div className="truncate pr-4 text-sm font-bold text-navy">
                  {event.facilitator_name}
                </div>
                {event.facilitator_title && (
                  <div className="truncate pr-4 text-xs text-muted-foreground">
                    {event.facilitator_title}
                  </div>
                )}
              </div>
            )}
            {deadlineLabel && (
              <div>
                <div className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold mb-1">
                  Registration
                </div>
                <div className={`text-sm font-bold ${closed ? "text-rose-600" : "text-navy"}`}>
                  {deadlineLabel}
                </div>
              </div>
            )}
          </div>

          {children}
        </div>
      </div>

      {footer}
    </div>
  );
}

