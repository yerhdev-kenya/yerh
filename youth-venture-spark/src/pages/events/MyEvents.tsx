import { Link } from "react-router-dom";
import { AppShell } from "@/components/yerh/AppShell";
import { EmptyHint, Pill, SectionTitle } from "@/components/yerh/ui-bits";
import { Button } from "@/components/ui/button";
import { useProgress } from "@/app/progress-context";
import { EVENTS, MENTORS } from "@/app/mock-data";
import { ArrowLeft, Calendar, MapPin, Award, Video } from "lucide-react";

export default function MyEvents() {
  const { data, getCertificatesFor } = useProgress();

  const registered = EVENTS.filter((e) => data.events[e.id]?.registered);
  const upcoming = registered.filter((e) => !data.events[e.id]?.feedbackSubmitted);
  const completed = registered.filter((e) => data.events[e.id]?.feedbackSubmitted);

  return (
    <AppShell
      title="My Events"
      subtitle="Everything you've registered for — upcoming and completed."
      actions={
        <Link to="/events">
          <Button size="sm" variant="outline">
            <ArrowLeft className="size-4" /> All events
          </Button>
        </Link>
      }
    >
      <SectionTitle title="Upcoming" subtitle="Registered or checked in, not yet complete." />
      {upcoming.length === 0 ? (
        <EmptyHint>No upcoming events. Browse the events catalog to register for one.</EmptyHint>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {upcoming.map((e) => {
            const es = data.events[e.id];
            const facilitator = MENTORS.find((m) => m.id === e.facilitatorId);
            return (
              <div key={e.id} className="card-soft p-5">
                <div className="flex items-center justify-between">
                  <Pill tone="gold">{e.type}</Pill>
                  <Pill tone={es?.attended ? "success" : "default"}>
                    {es?.attended ? "Attended" : "Registered"}
                  </Pill>
                </div>
                <h3 className="mt-3 font-display text-lg font-semibold text-navy">{e.name}</h3>
                <div className="mt-2 flex flex-wrap gap-4 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="size-3.5" /> {e.date}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="size-3.5" /> {e.location}
                  </span>
                </div>
                {facilitator && (
                  <div className="mt-2 text-xs text-muted-foreground">
                    Facilitated by <b className="text-navy">{facilitator.name}</b>
                  </div>
                )}
                <div className="mt-4 flex items-center gap-2">
                  {e.meetingLink && (
                    <a href={e.meetingLink} target="_blank" rel="noreferrer">
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-gold/60 text-navy hover:bg-gold/10"
                      >
                        <Video className="size-4 text-gold" /> Join
                      </Button>
                    </a>
                  )}
                  <Link to="/events">
                    <Button size="sm" variant="ghost">
                      Manage
                    </Button>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-10">
        <SectionTitle title="Completed" subtitle="Feedback submitted — certificate on file." />
        {completed.length === 0 ? (
          <EmptyHint>Nothing completed yet.</EmptyHint>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {completed.map((e) => {
              const certificate = getCertificatesFor("Bootcamp", e.id)[0];
              return (
                <div key={e.id} className="card-soft p-5">
                  <Pill tone="success">Completed</Pill>
                  <h3 className="mt-3 font-display text-lg font-semibold text-navy">{e.name}</h3>
                  <div className="mt-2 flex flex-wrap gap-4 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="size-3.5" /> {e.date}
                    </span>
                  </div>
                  {certificate && (
                    <Link to={`/certificates/${certificate.id}`}>
                      <Button
                        size="sm"
                        variant="outline"
                        className="mt-4 border-gold/60 text-navy hover:bg-gold/10"
                      >
                        <Award className="size-4 text-gold" /> View certificate
                      </Button>
                    </Link>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
