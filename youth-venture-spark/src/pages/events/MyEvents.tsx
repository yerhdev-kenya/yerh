// @ts-nocheck
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import { EmptyHint, Pill, SectionTitle } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import {
  useMyEventRegistrations,
  useSubmitEventFeedback,
  useMyEventFeedback,
  useCheckInWithToken,
} from "@/hooks/useEvents";
import { useIssueEventCertificate } from "@/hooks/useCertificates";
import type { EventRegistration, EventRow } from "@/lib/rows";
import { eventLocationLabel, parseCheckinParam } from "@/lib/types/events";
import { EventCheckInModal } from "@/components/events/EventCheckInModal";
import { ArrowLeft, Calendar, MapPin, Award, Video, Star, CheckCircle2 } from "lucide-react";

/**
 * Redeems a `?checkin=<eventId>.<code>` parameter, which is what the QR on the
 * organiser's screen points at.
 *
 * This lands on an existing route rather than a dedicated /checkin one because
 * YerhApp.tsx is frozen by the file-ownership contract — the phone's native
 * camera opens the link, so no scanner library is needed either.
 */
function useCheckinFromQuery() {
  const [params, setParams] = useSearchParams();
  const checkIn = useCheckInWithToken();
  // StrictMode double-invokes effects in dev; without this the RPC fires twice
  // and the second call reports "already checked in".
  const redeemed = useRef<string | null>(null);

  useEffect(() => {
    const raw = params.get("checkin");
    if (!raw || redeemed.current === raw) return;
    redeemed.current = raw;

    const parsed = parseCheckinParam(raw);

    // Always clear the parameter, valid or not, so a refresh cannot re-fire it.
    const next = new URLSearchParams(params);
    next.delete("checkin");
    setParams(next, { replace: true });

    if (!parsed) {
      toast.error("That check-in link isn't valid");
      return;
    }

    checkIn.mutate(
      { eventId: parsed.eventId, code: parsed.code },
      {
        onSuccess: (result) =>
          toast.success("You're checked in", { description: result.event_title }),
        onError: (err: Error) => toast.error("Check-in failed", { description: err.message }),
      },
    );
    // `checkIn` is a stable mutation object; re-running on it would loop.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params, setParams]);
}

function formatEventDate(startIso: string) {
  return new Date(startIso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function FeedbackForm({ eventId }: { eventId: string }) {
  const [rating, setRating] = useState(0);
  const [text, setText] = useState("");
  const submitFeedback = useSubmitEventFeedback();

  const handleSubmit = () => {
    if (rating < 1) {
      toast.error("Please choose a rating before submitting.");
      return;
    }
    submitFeedback.mutate(
      { event_id: eventId, rating, feedback_text: text.trim() || undefined },
      {
        onSuccess: () =>
          toast.success("Feedback submitted", { description: "Thanks for helping us improve." }),
        onError: (err) => toast.error("Could not submit feedback", { description: err.message }),
      },
    );
  };

  return (
    <div className="mt-4 rounded-lg border border-border/60 bg-surface/50 p-3">
      <div className="text-xs font-semibold text-navy mb-2">Rate this event</div>
      <div className="flex items-center gap-1 mb-2">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => setRating(n)}
            aria-label={`Rate ${n} out of 5`}
            className="p-0.5"
          >
            <Star
              className={`size-5 ${n <= rating ? "fill-gold text-gold" : "text-muted-foreground"}`}
            />
          </button>
        ))}
      </div>
      <Textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Optional comments…"
        rows={2}
        className="mb-2 bg-white"
      />
      <Button
        size="sm"
        className="bg-navy text-navy-foreground hover:bg-navy/90"
        onClick={handleSubmit}
        disabled={submitFeedback.isPending}
      >
        {submitFeedback.isPending ? "Submitting…" : "Submit feedback"}
      </Button>
    </div>
  );
}

function MyEventCard({
  registration,
  variant,
}: {
  registration: EventRegistration & { events: EventRow };
  variant: "upcoming" | "past";
}) {
  const navigate = useNavigate();
  const event = registration.events;
  const { data: feedback, isLoading: feedbackLoading } = useMyEventFeedback(event.id);
  const issueCert = useIssueEventCertificate();

  const handleGetCertificate = () => {
    issueCert.mutate(event.id, {
      onSuccess: (cert) => {
        toast.success("Certificate issued", { description: event.title });
        navigate(`/certificates/${cert.id}`);
      },
      onError: (err) => toast.error("Could not issue certificate", { description: err.message }),
    });
  };

  const isLive =
    variant === "upcoming" &&
    Date.now() >= new Date(event.start_time).getTime() &&
    Date.now() < new Date(event.end_time).getTime();

  const [modalOpen, setModalOpen] = useState(false);
  const isVirtual = event.delivery_mode === "virtual";
  const canJoin = Date.now() >= new Date(event.start_time).getTime() - 15 * 60 * 1000;

  return (
    <div className="card-soft p-5">
      <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-navy">
        <div className="bg-navy/5 px-2 py-1 border border-navy/10">
          {variant === "past" ? "COMPLETED" : registration.attended ? "ATTENDED" : "REGISTERED"}
        </div>
        {isLive && (
          <div className="bg-gold/20 text-gold-foreground px-2 py-1 border border-gold/30">
            LIVE NOW
          </div>
        )}
      </div>
      <h3 className="mt-3 font-display text-lg font-semibold text-navy">{event.title}</h3>
      <div className="mt-2 flex flex-wrap gap-4 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <Calendar className="size-3.5" /> {formatEventDate(event.start_time)}
        </span>
        <span className="inline-flex items-center gap-1">
          <MapPin className="size-3.5" /> {eventLocationLabel(event)}
        </span>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {variant === "upcoming" &&
          (canJoin || registration.attended ? (
            <Button
              size="sm"
              className="bg-gold text-navy font-bold hover:bg-gold/90 shadow-2xs"
              onClick={() => {
                if (registration.attended && event.meeting_link) {
                  window.open(event.meeting_link, "_blank", "noopener,noreferrer");
                } else {
                  setModalOpen(true);
                }
              }}
            >
              <CheckCircle2 className="size-3.5 mr-1" />
              {registration.attended
                ? event.meeting_link
                  ? "Join Meeting"
                  : "Checked In"
                : event.meeting_link
                  ? "Check In & Join"
                  : "Check In"}
            </Button>
          ) : (
            <div className="flex items-center gap-1.5 rounded-none border border-border bg-muted/30 px-3 py-1.5 text-xs font-semibold text-muted-foreground shadow-sm">
              <Calendar className="size-3.5" />
              Check-in opens 15m before start
            </div>
          ))}

        {variant === "upcoming" && !isVirtual && (
          <Button
            size="sm"
            variant="outline"
            className="border-navy/30 text-navy hover:bg-navy/5 font-semibold"
            onClick={() => setModalOpen(true)}
          >
            <MapPin className="size-3.5 mr-1 text-gold" /> Venue Info
          </Button>
        )}

        {variant === "upcoming" && (
          <Link to="/events">
            <Button size="sm" variant="ghost">
              Manage
            </Button>
          </Link>
        )}
        {variant === "past" && registration.attended && event.certificate_eligible && (
          <Button
            size="sm"
            variant="outline"
            className="border-gold/60 text-navy hover:bg-gold/10"
            onClick={handleGetCertificate}
            disabled={issueCert.isPending}
          >
            <Award className="size-4 text-gold" />{" "}
            {issueCert.isPending ? "Issuing…" : "Get certificate"}
          </Button>
        )}
      </div>

      <EventCheckInModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        event={event}
        isAttended={!!registration.attended}
      />

      {variant === "past" && !feedbackLoading && !feedback && <FeedbackForm eventId={event.id} />}
      {variant === "past" && feedback && (
        <div className="mt-3 text-xs text-muted-foreground">
          You rated this event {feedback.rating}/5. Thanks for the feedback!
        </div>
      )}
    </div>
  );
}

function CardsSkeleton() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {Array.from({ length: 2 }).map((_, i) => (
        <div key={i} className="card-soft p-5 space-y-3">
          <Skeleton className="h-5 w-24 rounded-full" />
          <Skeleton className="h-5 w-2/3" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-8 w-32" />
        </div>
      ))}
    </div>
  );
}

export default function MyEvents() {
  const { data: registrations, isLoading } = useMyEventRegistrations();
  useCheckinFromQuery();

  const all = registrations ?? [];
  const now = Date.now();
  const upcoming = all.filter((r) => new Date(r.events.end_time).getTime() >= now);
  const past = all.filter((r) => new Date(r.events.end_time).getTime() < now);

  return (
    <AppShell
      title="Events"
      subtitle="Discover and register for general bootcamps and events, or manage your existing bookings."
    >
      <div className="flex gap-6 border-b border-border mb-8">
        <Link
          to="/events"
          className="pb-3 border-b-2 border-transparent text-muted-foreground hover:text-navy transition-colors"
        >
          General Bootcamps & Events
        </Link>
        <Link to="/events/mine" className="pb-3 border-b-2 border-gold text-navy font-bold">
          My Events
        </Link>
      </div>

      <div>
        <SectionTitle
          title="Upcoming & ongoing"
          subtitle="Registered or checked in, not yet complete."
        />
        {isLoading ? (
          <CardsSkeleton />
        ) : upcoming.length === 0 ? (
          <EmptyHint>No upcoming events. Browse the events catalog to register for one.</EmptyHint>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {upcoming.map((r) => (
              <MyEventCard key={r.id} registration={r} variant="upcoming" />
            ))}
          </div>
        )}
      </div>

      <div className="mt-10">
        <SectionTitle title="Past events" subtitle="Share feedback and claim your certificate." />
        {isLoading ? (
          <CardsSkeleton />
        ) : past.length === 0 ? (
          <EmptyHint>Nothing completed yet.</EmptyHint>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {past.map((r) => (
              <MyEventCard key={r.id} registration={r} variant="past" />
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
