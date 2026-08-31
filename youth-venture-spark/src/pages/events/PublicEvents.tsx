import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Pill, EventCapacityPill, eventCapacityState } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { useAuth } from "@/app/auth-context";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { useEvents, useEventRegistration, useEventCapacities } from "@/hooks/useEvents";
import type { EventRow } from "@/lib/rows";
import {
  EVENT_TYPE_LABEL,
  eventLocationLabel,
  registrationDeadlineLabel,
  type EventWithMeta,
} from "@/lib/types/events";
import {
  Calendar as CalendarIcon,
  MapPin,
  ChevronDown,
  ChevronUp,
  CalendarDays,
  CheckCircle2,
} from "lucide-react";
import { DynamicActionButton } from "@/components/shared/DynamicActionButton";
import { usePageHeroImages } from "@/hooks/useSiteContent";
import { HeroMedia } from "@/components/shared/HeroMedia";

const EVENT_PHOTOS = [
  "1540575467063-178a50c2df87",
  "1515187029135-18ee286d815b",
  "1531206715517-5c0ba140b2b8",
];

function deliveryModeLabel(mode: string) {
  if (mode === "virtual") return "Virtual";
  if (mode === "in_person") return "In-person";
  if (mode === "hybrid") return "Hybrid";
  return mode;
}

// Superseded by eventLocationLabel() in lib/types/events.ts, which reads the
// real venue rather than returning a fixed "In person" string.

function formatEventDate(startIso: string, endIso: string) {
  const start = new Date(startIso);
  const end = new Date(endIso);
  const sameDay = start.toDateString() === end.toDateString();
  if (sameDay) {
    return start.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }
  const sameMonth =
    start.getMonth() === end.getMonth() && start.getFullYear() === end.getFullYear();
  if (sameMonth) {
    return `${start.toLocaleDateString("en-US", { month: "short", day: "numeric" })} Ã¢â‚¬â€œ ${end.toLocaleDateString("en-US", { day: "numeric", year: "numeric" })}`;
  }
  return `${start.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })} Ã¢â‚¬â€œ ${end.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`;
}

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

function PublicEventCard({
  event,
  registeredCount,
  isExpanded,
  onToggleExpand,
  onBook,
}: {
  event: EventWithMeta;
  registeredCount: number;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onBook: (event: EventWithMeta) => void;
}) {
  const { data: registration } = useEventRegistration(event.id);
  const { isFull, spotsLeft } = eventCapacityState(event.capacity, registeredCount);
  const soldOut = isFull && !registration;

  return (
    <div
      className={`bg-white rounded-3xl border transition-all duration-500 ease-in-out overflow-hidden ${isExpanded ? "shadow-lg border-navy/20 ring-1 ring-navy/5 -translate-y-1" : "border-border/60 shadow-sm hover:border-navy/30 hover:shadow-md"}`}
    >
      <div className="flex flex-col md:flex-row">
        <div className="md:w-72 h-56 md:h-auto shrink-0 relative overflow-hidden bg-muted m-2 rounded-[1.5rem]">
          <img
            src={`https://images.unsplash.com/photo-${EVENT_PHOTOS[Math.abs(event.id.charCodeAt(0)) % EVENT_PHOTOS.length]}?w=600&q=80`}
            alt={event.title}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="flex-1 p-6 md:p-8 flex flex-col">
          <div className="flex flex-wrap justify-between items-start gap-2 mb-4">
            <div className="flex flex-wrap items-center gap-2">
              {event.event_type && (
                <Pill tone="navy" className="text-[10px] uppercase tracking-wider">
                  {EVENT_TYPE_LABEL[event.event_type] ?? event.event_type}
                </Pill>
              )}
              <Pill tone="gold" className="text-[10px] uppercase tracking-wider">
                {deliveryModeLabel(event.delivery_mode)}
              </Pill>
              <EventCapacityPill capacity={event.capacity} registered={registeredCount} />
              {registrationDeadlineLabel(event) && (
                <span className="text-[11px] text-muted-foreground">
                  {registrationDeadlineLabel(event)}
                </span>
              )}
            </div>
            {registration && (
              <Pill tone="navy" className="text-[10px] uppercase tracking-wider bg-navy text-white">
                Booked
              </Pill>
            )}
          </div>

          <h3 className="font-display font-bold text-3xl text-navy mb-3 leading-tight">
            {event.title}
          </h3>

          <p className="text-muted-foreground text-sm line-clamp-2 mb-6 font-medium">
            {event.description}
          </p>

          <div className="grid grid-cols-2 gap-4 mt-auto mb-8">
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
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {registration ? (
              <Link to="/events/mine" className="flex-1">
                <DynamicActionButton className="w-full h-12 bg-navy text-white font-bold rounded-full hover:bg-navy/90 shadow-md">
                  <CheckCircle2 className="size-4 mr-2" /> View My Bookings
                </DynamicActionButton>
              </Link>
            ) : (
              <DynamicActionButton
                className="flex-1 h-12 bg-navy text-white font-bold rounded-full hover:bg-navy/90 shadow-md disabled:bg-muted disabled:text-muted-foreground disabled:shadow-none"
                onClick={() => onBook(event)}
                disabled={soldOut}
              >
                {soldOut ? "Sold out" : "Book Spot"}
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
        </div>
      </div>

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
                    {!isFull && spotsLeft !== null && ` Ã‚Â· ${spotsLeft} left`}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PublicEvents() {
  const heroes = usePageHeroImages();
  const navigate = useNavigate();
  const requireAuth = useRequireAuth();
  const { data: events, isLoading } = useEvents();
  const { data: capacities = {} } = useEventCapacities();

  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [expandedEventId, setExpandedEventId] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState(2);

  const allEvents = events ?? [];
  const filteredEvents = allEvents.filter((e) =>
    isDateInEventRange(selectedDate, e.start_time, e.end_time),
  );
  const displayedEvents = filteredEvents.slice(0, visibleCount);

  const handleBook = (event: EventWithMeta) => {
    if (!requireAuth(`/dashboard/events?event=${event.id}`)) return;
    navigate("/dashboard/events");
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />

      {/* Hero Section */}
      <div className="hero-reveal relative w-full h-[40vh] min-h-[350px] flex items-center justify-center overflow-hidden shadow-lg">
        <div className="hero-reveal-media absolute inset-0 z-0 bg-navy/80">
          <HeroMedia
            src={heroes.events}
            alt="Events Hero"
            className="w-full h-full object-cover opacity-60 mix-blend-overlay"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-navy to-transparent opacity-80" />
        </div>

        <div className="hero-reveal-content relative z-10 text-center px-4 max-w-4xl mx-auto mt-8">
          <h1 className="font-display text-4xl md:text-5xl lg:text-7xl font-bold text-white mb-6 leading-tight">
            Grow Your Network & Skills with Our Events
          </h1>
          <p className="text-lg md:text-xl text-white/90 max-w-2xl mx-auto font-medium">
            Join bootcamps, summits, demo days, and exhibitions. Connect with founders at every
            stage of their journey.
          </p>
        </div>
      </div>

      <main className="flex-grow container mx-auto px-4 md:px-8 py-12">
        <div className="grid lg:grid-cols-[1fr_350px] gap-8 max-w-7xl mx-auto mb-20">
          {/* Main Events Column */}
          <div className="order-2 flex flex-col gap-6 lg:order-1">
            <div className="flex items-center justify-between mb-2">
              <h2 className="font-display font-bold text-3xl text-navy">
                {selectedDate ? `Events on ${selectedDate.toDateString()}` : "All Events"}
              </h2>
              <div className="flex gap-2">
                <Pill tone="navy">{filteredEvents.length} events</Pill>
              </div>
            </div>

            {isLoading ? (
              <EventsGridSkeleton />
            ) : filteredEvents.length === 0 ? (
              <div className="bg-white rounded-[2rem] border border-border/60 p-12 text-center flex flex-col items-center justify-center min-h-[350px] shadow-sm">
                <CalendarDays className="size-16 text-muted-foreground/30 mb-6" />
                <h3 className="font-display font-bold text-2xl text-navy">No Events Found</h3>
                <p className="text-muted-foreground mt-3 max-w-sm mx-auto">
                  {selectedDate
                    ? "There are no events scheduled for this specific date. Try selecting another date or clearing the filter."
                    : "There are no published events right now. Check back soon."}
                </p>
                {selectedDate && (
                  <Button
                    onClick={() => setSelectedDate(null)}
                    variant="outline"
                    className="mt-8 rounded-full font-bold px-8 h-12 border-navy/20 hover:bg-navy/5 text-navy"
                  >
                    View All Events
                  </Button>
                )}
              </div>
            ) : (
              displayedEvents.map((e) => (
                <PublicEventCard
                  key={e.id}
                  event={e}
                  registeredCount={capacities[e.id] ?? 0}
                  isExpanded={expandedEventId === e.id}
                  onToggleExpand={() => setExpandedEventId(expandedEventId === e.id ? null : e.id)}
                  onBook={handleBook}
                />
              ))
            )}

            {!isLoading && filteredEvents.length > 0 && (
              <div className="flex justify-center mt-8 mb-4">
                {visibleCount < filteredEvents.length ? (
                  <Button
                    onClick={() => setVisibleCount(filteredEvents.length)}
                    variant="outline"
                    className="px-8 h-12 rounded-full border-gold hover:border-gold text-navy font-bold shadow-[0_0_15px_rgba(212,175,55,0.4)] hover:shadow-[0_0_25px_rgba(212,175,55,0.6)] transition-all duration-300 bg-white hover:bg-gold/5 flex items-center gap-2"
                  >
                    View More <ChevronDown className="size-4" />
                  </Button>
                ) : filteredEvents.length > 2 ? (
                  <Button
                    onClick={() => setVisibleCount(2)}
                    variant="outline"
                    className="px-8 h-12 rounded-full border-gold hover:border-gold text-navy font-bold shadow-[0_0_15px_rgba(212,175,55,0.4)] hover:shadow-[0_0_25px_rgba(212,175,55,0.6)] transition-all duration-300 bg-white hover:bg-gold/5 flex items-center gap-2"
                  >
                    View Less <ChevronUp className="size-4" />
                  </Button>
                ) : null}
              </div>
            )}
          </div>

          {/* Sidebar Ã¢â‚¬â€ first on mobile so the date filter sits under the hero */}
          <div className="order-1 flex flex-col gap-8 lg:order-2">
            <div className="lg:sticky lg:top-28">
              <h3 className="font-display font-bold text-2xl text-navy mb-4">Filter by Date</h3>
              <MiniCalendar selectedDate={selectedDate} onSelect={setSelectedDate} />
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
