import { useState } from "react";
import { Link } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import { Pill, eventCapacityState } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import {
  useEvents,
  useEventRegistration,
  useRegisterForEvent,
  useCheckInWithToken,
  useEventCapacities,
} from "@/hooks/useEvents";
import { type EventWithMeta, isEventClosed } from "@/lib/types/events";
import { EventListingCard, deliveryModeLabel } from "@/components/events/EventListingCard";
import { StakeholderLogoGrid } from "@/components/events/StakeholderLogoGrid";
import { EventCheckInModal } from "@/components/events/EventCheckInModal";
import {
  CheckCircle2,
  Video,
  ChevronDown,
  ChevronUp,
  CalendarDays,
  Archive,
  MapPin,
} from "lucide-react";
import { DynamicActionButton } from "@/components/shared/DynamicActionButton";

// Simple Calendar Component
const MiniCalendar = ({
  selectedDate,
  onSelect,
}: {
  selectedDate: Date | null;
  onSelect: (date: Date | null) => void;
}) => {
  const [currentMonth, setCurrentMonth] = useState(() => new Date());

  const daysInMonth = new Date(
    currentMonth.getFullYear(),
    currentMonth.getMonth() + 1,
    0,
  ).getDate();
  const firstDay = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1).getDay();

  const nextMonth = () =>
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1));
  const prevMonth = () =>
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1));

  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  return (
    <div className="bg-white rounded-3xl border border-border/60 shadow-sm p-6 w-full">
      <div className="flex justify-between items-center mb-6">
        <button
          onClick={prevMonth}
          className="size-8 flex items-center justify-center hover:bg-navy/10 hover:text-navy rounded-full transition-colors text-navy-foreground"
        >
          &lt;
        </button>
        <span className="font-display font-bold text-navy text-lg">
          {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
        </span>
        <button
          onClick={nextMonth}
          className="size-8 flex items-center justify-center hover:bg-navy/10 hover:text-navy rounded-full transition-colors text-navy-foreground"
        >
          &gt;
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-[10px] uppercase tracking-widest font-bold text-muted-foreground mb-3">
        {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
          <div key={d}>{d}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: firstDay }).map((_, i) => (
          <div key={`empty-${i}`} />
        ))}
        {Array.from({ length: daysInMonth }).map((_, i) => {
          const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), i + 1);
          const isSelected = selectedDate && date.toDateString() === selectedDate.toDateString();
          return (
            <button
              key={i}
              onClick={() => onSelect(date)}
              className={`group relative aspect-square rounded-full flex items-center justify-center text-sm font-medium transition-all hover:bg-navy/10 hover:text-navy ${isSelected ? "bg-navy text-white font-bold shadow-md hover:bg-navy hover:text-white scale-110" : "text-navy/70"}`}
            >
              {i + 1}
              <span className="absolute -top-8 left-1/2 -translate-x-1/2 bg-navy text-white text-[10px] font-bold px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-sm whitespace-nowrap z-50">
                Click to filter
              </span>
            </button>
          );
        })}
      </div>
      {selectedDate && (
        <button
          onClick={() => onSelect(null)}
          className="w-full mt-6 text-xs font-bold text-muted-foreground hover:text-navy transition-colors text-center uppercase tracking-widest"
        >
          Clear Filter
        </button>
      )}
    </div>
  );
};

function isDateInEventRange(selectedDate: Date | null, startIso: string, endIso: string): boolean {
  if (!selectedDate) return true;
  const target = new Date(
    selectedDate.getFullYear(),
    selectedDate.getMonth(),
    selectedDate.getDate(),
  ).getTime();
  const start = new Date(startIso);
  const startDay = new Date(start.getFullYear(), start.getMonth(), start.getDate()).getTime();
  const end = new Date(endIso);
  const endDay = new Date(end.getFullYear(), end.getMonth(), end.getDate()).getTime();
  return target >= startDay && target <= endDay;
}

function EventsGridSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      {Array.from({ length: 2 }).map((_, i) => (
        <div
          key={i}
          className="bg-white rounded-3xl border border-border/60 shadow-sm overflow-hidden"
        >
          <div className="flex flex-col md:flex-row">
            <Skeleton className="md:w-72 h-56 md:h-auto shrink-0 m-2 rounded-[1.5rem]" />
            <div className="flex-1 p-6 md:p-8 space-y-4">
              <Skeleton className="h-5 w-24 rounded-full" />
              <Skeleton className="h-8 w-2/3" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-12 w-full rounded-full" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function DashboardEventCard({
  event,
  registeredCount,
  isExpanded,
  onToggleExpand,
}: {
  event: EventWithMeta;
  registeredCount: number;
  isExpanded: boolean;
  onToggleExpand: () => void;
}) {
  const { data: registration } = useEventRegistration(event.id);
  const registerMutation = useRegisterForEvent();
  const checkInMutation = useCheckInWithToken();
  const [codeEntry, setCodeEntry] = useState("");
  const [codeOpen, setCodeOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const isVirtual = event.delivery_mode === "virtual";

  const handleCheckInClick = () => {
    if (isVirtual && event.meeting_link) {
      window.open(event.meeting_link, "_blank", "noopener,noreferrer");
    } else {
      setModalOpen(true);
    }
  };

  const { isFull, spotsLeft } = eventCapacityState(event.capacity, registeredCount);
  const soldOut = isFull && !registration;

  const now = Date.now();
  const canJoin = now >= new Date(event.start_time).getTime() - 15 * 60 * 1000;
  const hasStarted = now >= new Date(event.start_time).getTime();
  const hasEnded = now >= new Date(event.end_time).getTime();
  const isLive = hasStarted && !hasEnded;
  const closed = isEventClosed(event);

  const handleRegister = () => {
    registerMutation.mutate(event.id, {
      onSuccess: () =>
        toast.success("Booking confirmed!", { description: `You're all set for ${event.title}.` }),
      onError: (err) => toast.error("Could not book this event", { description: err.message }),
    });
  };

  // Attendance is no longer something this component can assert — it submits
  // the organiser's code and the database decides.
  const handleCheckIn = () => {
    checkInMutation.mutate(
      { eventId: event.id, code: codeEntry.trim() },
      {
        onSuccess: () => {
          toast.success("You're checked in", { description: event.title });
          setCodeEntry("");
          setCodeOpen(false);
        },
        onError: (err: Error) => toast.error("Check-in failed", { description: err.message }),
      },
    );
  };

  return (
    <EventListingCard
      event={event}
      registeredCount={registeredCount}
      raised={isExpanded}
      isPast={hasEnded}
      statusPill={
        registration ? (
          <div className="text-[10px] uppercase font-bold tracking-widest text-navy bg-gold/20 px-2 py-1 border border-gold/30 rounded-none">
            {registration.attended ? "ATTENDED" : "BOOKED"}
          </div>
        ) : null
      }
      footer={
        <div
          className={`grid transition-all duration-500 ease-in-out ${isExpanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
        >
          <div className="overflow-hidden">
            <div className="p-6 md:p-8 md:pl-[320px] bg-surface/50 border-t border-border/40">
              <h4 className="font-bold text-navy mb-2">About this event</h4>
              <p className="text-muted-foreground text-sm leading-relaxed mb-8">
                {event.description || "More details will be shared closer to the event date."}
              </p>

              <div className="grid sm:grid-cols-2 gap-8">
                <div>
                  <h4 className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold mb-3">
                    Format
                  </h4>
                  <div className="text-sm font-medium text-navy">
                    {deliveryModeLabel(event.delivery_mode)}
                  </div>
                </div>
                {event.capacity != null && (
                  <div>
                    <h4 className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold mb-3">
                      Capacity
                    </h4>
                    <div className="text-sm font-medium text-navy">
                      {registeredCount} of {event.capacity} spots taken
                      {!isFull && spotsLeft !== null && ` · ${spotsLeft} left`}
                    </div>
                  </div>
                )}
              </div>

              {/* Partners & Stakeholders Logo Grid */}
              <StakeholderLogoGrid eventId={event.id} />
            </div>
          </div>
        </div>
      }
    >
      {codeOpen && registration && !registration.attended && (
        <div className="mb-6 rounded-2xl border border-gold/40 bg-gold/5 p-4">
          <div className="text-sm font-medium text-navy">
            Enter the check-in code the facilitator is showing
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Type the code or scan the QR on screen with your camera.
          </p>
          <div className="mt-3 flex gap-2">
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
                if (e.key === "Enter" && codeEntry.trim().length >= 4) handleCheckIn();
              }}
              placeholder="CODE"
              aria-label="Check-in code"
              className="h-11 max-w-[12rem] text-center font-mono text-lg tracking-[0.2em] uppercase"
            />
            <Button
              className="h-11 rounded-full bg-navy px-6 font-bold text-white hover:bg-navy/90"
              onClick={handleCheckIn}
              disabled={codeEntry.trim().length < 4 || checkInMutation.isPending}
            >
              {checkInMutation.isPending ? "Checking in…" : "Check in"}
            </Button>
          </div>
        </div>
      )}

      {/* Action Bar */}
      <div className="flex flex-wrap items-center gap-3">
        {registration ? (
          <div className="flex-1 flex flex-wrap items-center gap-2">
            {canJoin || registration.attended ? (
              <DynamicActionButton
                className="flex-1 min-w-[140px] h-12 bg-gold text-navy font-bold rounded-full hover:bg-gold/90 shadow-md"
                onClick={() => {
                  if (registration.attended && event.meeting_link) {
                    window.open(event.meeting_link, "_blank", "noopener,noreferrer");
                  } else {
                    setModalOpen(true);
                  }
                }}
              >
                <CheckCircle2 className="size-4 mr-2" />
                {registration.attended
                  ? event.meeting_link
                    ? "Join Meeting"
                    : "Checked In"
                  : event.meeting_link
                    ? "Check In & Join"
                    : "Check In"}
              </DynamicActionButton>
            ) : (
              <div className="flex-1 min-w-[140px] h-12 flex items-center justify-center gap-2 rounded-none border border-border bg-muted/30 px-4 text-sm font-semibold text-muted-foreground shadow-sm">
                <CalendarDays className="size-4" />
                Check-in opens 15m before start
              </div>
            )}

            {!isVirtual && (
              <Button
                type="button"
                variant="outline"
                className="h-12 px-5 rounded-full font-bold text-navy hover:bg-navy/5 border-navy/30"
                onClick={() => setModalOpen(true)}
              >
                <MapPin className="size-4 mr-1.5 text-gold" /> Venue Info
              </Button>
            )}
          </div>
        ) : (
          <DynamicActionButton
            className="flex-1 h-12 bg-navy text-white font-bold rounded-full hover:bg-navy/90 shadow-md disabled:bg-muted disabled:text-muted-foreground disabled:shadow-none"
            onClick={handleRegister}
            loading={registerMutation.isPending}
            disabled={soldOut || closed}
          >
            {closed ? "Registration Closed" : soldOut ? "Sold out" : "Register"}
          </DynamicActionButton>
        )}

        <Button
          variant="ghost"
          className="h-12 px-6 rounded-full font-bold text-navy hover:bg-surface transition-colors border border-transparent hover:border-border/60"
          onClick={onToggleExpand}
        >
          See Details{" "}
          <ChevronDown
            className={`size-4 ml-1 transition-transform duration-300 ${isExpanded ? "rotate-180" : ""}`}
          />
        </Button>
      </div>

      <EventCheckInModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        event={event}
        isAttended={!!registration?.attended}
      />
    </EventListingCard>
  );
}

export default function Events() {
  const { data: events, isLoading } = useEvents();
  const { data: capacities = {} } = useEventCapacities();

  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [expandedEventId, setExpandedEventId] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState(2);
  const [pastOpen, setPastOpen] = useState(false);

  const allEvents = events ?? [];
  const filteredEvents = allEvents.filter((e) =>
    isDateInEventRange(selectedDate, e.start_time, e.end_time),
  );

  const nowMs = Date.now();
  const activeEvents = filteredEvents.filter(
    (e) => nowMs < new Date(e.end_time).getTime() && e.status !== "completed",
  );
  const pastEvents = filteredEvents.filter(
    (e) => nowMs >= new Date(e.end_time).getTime() || e.status === "completed",
  );

  const displayedActiveEvents = activeEvents.slice(0, visibleCount);

  return (
    <AppShell
      title="Events"
      subtitle="Discover and register for general bootcamps and events, or manage your existing bookings."
    >
      <div className="flex gap-6 border-b border-border mb-8">
        <Link to="/events" className="pb-3 border-b-2 border-gold text-navy font-bold">
          General Bootcamps & Events
        </Link>
        <Link
          to="/events/mine"
          className="pb-3 border-b-2 border-transparent text-muted-foreground hover:text-navy transition-colors"
        >
          My Events
        </Link>
      </div>

      <div className="grid lg:grid-cols-[1fr_350px] gap-8 max-w-7xl mx-auto mb-20">
        {/* Main Events Column */}
        <div className="flex flex-col gap-6">
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-display font-bold text-3xl text-navy">
              {selectedDate
                ? `Upcoming Events on ${selectedDate.toDateString()}`
                : "Upcoming & Active Events"}
            </h2>
            <div className="flex gap-2">
              <Pill tone="navy">{activeEvents.length} active</Pill>
            </div>
          </div>

          {isLoading ? (
            <EventsGridSkeleton />
          ) : activeEvents.length === 0 ? (
            <div className="bg-white rounded-[2rem] border border-border/60 p-12 text-center flex flex-col items-center justify-center min-h-[250px] shadow-sm">
              <CalendarDays className="size-16 text-muted-foreground/30 mb-6" />
              <h3 className="font-display font-bold text-2xl text-navy">No Upcoming Events</h3>
              <p className="text-muted-foreground mt-3 max-w-sm mx-auto">
                {selectedDate
                  ? "There are no upcoming events scheduled for this specific date."
                  : "There are no active upcoming events right now. Check back soon or view past events in the archive below."}
              </p>
              {pastEvents.length > 0 && !pastOpen && (
                <Button
                  onClick={() => setPastOpen(true)}
                  variant="outline"
                  className="mt-6 rounded-full font-bold px-8 h-11 border-gold/50 hover:bg-gold/10 text-navy"
                >
                  View Past Events Archive ({pastEvents.length})
                </Button>
              )}
              {selectedDate && (
                <Button
                  onClick={() => setSelectedDate(null)}
                  variant="outline"
                  className="mt-6 rounded-full font-bold px-8 h-12 border-navy/20 hover:bg-navy/5 text-navy"
                >
                  View All Dates
                </Button>
              )}
            </div>
          ) : (
            displayedActiveEvents.map((e) => (
              <DashboardEventCard
                key={e.id}
                event={e}
                registeredCount={capacities[e.id] ?? 0}
                isExpanded={expandedEventId === e.id}
                onToggleExpand={() => setExpandedEventId(expandedEventId === e.id ? null : e.id)}
              />
            ))
          )}

          {!isLoading && activeEvents.length > 0 && (
            <div className="flex justify-center mt-4 mb-2">
              {visibleCount < activeEvents.length ? (
                <Button
                  onClick={() => setVisibleCount(activeEvents.length)}
                  variant="outline"
                  className="px-8 h-12 rounded-full border-gold hover:border-gold text-navy font-bold shadow-[0_0_15px_rgba(212,175,55,0.4)] hover:shadow-[0_0_25px_rgba(212,175,55,0.6)] transition-all duration-300 bg-white hover:bg-gold/5 flex items-center gap-2"
                >
                  View More <ChevronDown className="size-4" />
                </Button>
              ) : activeEvents.length > 2 ? (
                <Button
                  onClick={() => setVisibleCount(2)}
                  variant="outline"
                  className="px-8 h-12 rounded-full border-gold hover:border-gold text-navy font-bold shadow-[0_0_15px_rgba(212,175,55,0.6)] hover:shadow-[0_0_25px_rgba(212,175,55,0.6)] transition-all duration-300 bg-white hover:bg-gold/5 flex items-center gap-2"
                >
                  View Less <ChevronUp className="size-4" />
                </Button>
              ) : null}
            </div>
          )}

          {/* Past Events Collapsible Section */}
          {pastEvents.length > 0 && (
            <div className="mt-8 border-t border-border/60 pt-6">
              <button
                type="button"
                onClick={() => setPastOpen((o) => !o)}
                className="w-full flex items-center justify-between p-5 rounded-2xl bg-surface/60 hover:bg-surface border border-border/60 transition-colors text-left group"
              >
                <div>
                  <div className="flex items-center gap-3">
                    <h3 className="font-display font-bold text-xl text-navy">
                      Past Events Archive
                    </h3>
                    <Pill tone="default">{pastEvents.length}</Pill>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Completed convenings, recordings and past bootcamps
                  </p>
                </div>
                <div className="flex items-center gap-2 text-xs font-bold text-navy group-hover:text-gold transition-colors">
                  <span>{pastOpen ? "Hide Past Events" : "View Past Events"}</span>
                  <ChevronDown
                    className={`size-4 transition-transform duration-300 ${pastOpen ? "rotate-180" : ""}`}
                  />
                </div>
              </button>

              {pastOpen && (
                <div className="flex flex-col gap-6 mt-6">
                  {pastEvents.map((e) => (
                    <DashboardEventCard
                      key={e.id}
                      event={e}
                      registeredCount={capacities[e.id] ?? 0}
                      isExpanded={expandedEventId === e.id}
                      onToggleExpand={() =>
                        setExpandedEventId(expandedEventId === e.id ? null : e.id)
                      }
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="flex flex-col gap-8">
          <div className="sticky top-28">
            <h3 className="font-display font-bold text-2xl text-navy mb-4">Filter by Date</h3>
            <MiniCalendar selectedDate={selectedDate} onSelect={setSelectedDate} />
          </div>
        </div>
      </div>
    </AppShell>
  );
}
