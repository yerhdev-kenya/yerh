import { useState } from "react";
import { Link } from "react-router-dom";
import { AppShell } from "@/components/yerh/AppShell";
import { Pill, SectionTitle } from "@/components/yerh/ui-bits";
import { Button } from "@/components/ui/button";
import { SurveyModal } from "@/components/yerh/SurveyModal";
import { useProgress } from "@/app/progress-context";
import {
  COURSES,
  EVENTS,
  MENTORS,
  PROJECTS,
  DEFAULT_PRE_SURVEY,
  DEFAULT_POST_SURVEY,
  type EventItem,
} from "@/app/mock-data";
import {
  Calendar,
  MapPin,
  Users,
  Trophy,
  Award,
  CheckCircle2,
  ClipboardCheck,
  Video,
  CalendarCheck,
} from "lucide-react";
import { toast } from "sonner";

export default function Events() {
  const {
    data,
    registerEvent,
    unregisterEvent,
    markAttended,
    submitEventFeedback,
    submitEventPreSurvey,
    submitEventPostSurvey,
    getCertificatesFor,
    isProjectFeatured,
  } = useProgress();

  const [surveyEvent, setSurveyEvent] = useState<{
    event: EventItem;
    stage: "pre" | "post";
  } | null>(null);

  const featuredProjects = PROJECTS.filter((p) => p.featured || isProjectFeatured(p.id));

  return (
    <AppShell
      title="Events & Showcase"
      subtitle="Bootcamps, summits, demo days and exhibitions."
      actions={
        <Link to="/events/mine">
          <Button size="sm" variant="outline">
            <CalendarCheck className="size-4" /> My Events
          </Button>
        </Link>
      }
    >
      {surveyEvent && (
        <SurveyModal
          open={!!surveyEvent}
          onOpenChange={(open) => !open && setSurveyEvent(null)}
          title={surveyEvent.stage === "pre" ? "Before you register" : "Thanks for attending"}
          description={
            surveyEvent.stage === "pre"
              ? "A quick survey before you register."
              : "A short survey to help us improve future events."
          }
          questions={
            (surveyEvent.stage === "pre"
              ? surveyEvent.event.preSurvey
              : surveyEvent.event.postSurvey) ??
            (surveyEvent.stage === "pre" ? DEFAULT_PRE_SURVEY : DEFAULT_POST_SURVEY)
          }
          onSubmit={(answers) => {
            const ev = surveyEvent.event;
            if (surveyEvent.stage === "pre") {
              submitEventPreSurvey(ev.id, answers);
              registerEvent(ev);
              toast.success("You're registered!", { description: `See you at ${ev.name}.` });
            } else {
              submitEventPostSurvey(ev.id, answers);
              submitEventFeedback(ev);
              toast.success("Thanks for your feedback!", {
                description: "Your certificate has been issued.",
              });
            }
          }}
        />
      )}

      <SectionTitle title="Upcoming events" />
      <div className="grid gap-4 md:grid-cols-2">
        {EVENTS.map((e) => {
          const es = data.events[e.id] ?? {
            registered: false,
            attended: false,
            feedbackSubmitted: false,
          };
          const certificate = getCertificatesFor("Bootcamp", e.id)[0];
          const facilitator = MENTORS.find((m) => m.id === e.facilitatorId);

          return (
            <div key={e.id} className="card-soft overflow-hidden">
              <div className="bg-navy p-5 text-navy-foreground">
                <div className="flex items-center justify-between">
                  <Pill tone="gold">{e.type}</Pill>
                  <span className="text-xs text-navy-foreground/60">
                    {e.registered}/{e.spots} registered
                  </span>
                </div>
                <h3 className="mt-3 font-display text-xl font-bold">{e.name}</h3>
                <div className="mt-3 flex flex-wrap gap-4 text-xs text-navy-foreground/80">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="size-3.5 text-gold" /> {e.date}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="size-3.5 text-gold" /> {e.location}
                  </span>
                </div>
              </div>
              <div className="p-5">
                <p className="text-sm text-muted-foreground">{e.description}</p>
                {facilitator && (
                  <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
                    <div className="grid size-6 place-items-center rounded-full bg-gold/20 text-[10px] font-bold text-navy">
                      {facilitator.name.charAt(0)}
                    </div>
                    Facilitated by <b className="text-navy">{facilitator.name}</b>
                    <Pill tone="gold">Mentor</Pill>
                  </div>
                )}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                    <Users className="size-3.5" /> {Math.round((e.registered / e.spots) * 100)}%
                    full
                  </div>

                  <div className="flex items-center gap-2">
                    {es.registered && !es.attended && e.meetingLink && (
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

                    {certificate ? (
                      <Link to={`/certificates/${certificate.id}`}>
                        <Button
                          size="sm"
                          variant="outline"
                          className="border-gold/60 text-navy hover:bg-gold/10"
                        >
                          <Award className="size-4 text-gold" /> View certificate
                        </Button>
                      </Link>
                    ) : es.attended ? (
                      <Button
                        size="sm"
                        className="bg-navy text-navy-foreground hover:bg-navy/90"
                        onClick={() => setSurveyEvent({ event: e, stage: "post" })}
                      >
                        <ClipboardCheck className="size-4" /> Submit feedback
                      </Button>
                    ) : es.registered ? (
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            markAttended(e);
                            toast.success("Attendance recorded", {
                              description: "Submit feedback to receive your certificate.",
                            });
                          }}
                        >
                          <CheckCircle2 className="size-4" /> Check in
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-muted-foreground"
                          onClick={() => unregisterEvent(e.id)}
                        >
                          Cancel
                        </Button>
                      </div>
                    ) : (
                      <Button
                        onClick={() => setSurveyEvent({ event: e, stage: "pre" })}
                        className="bg-navy text-navy-foreground hover:bg-navy/90"
                      >
                        Register
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <section className="mt-10">
        <SectionTitle
          title="Showcase — featured startups"
          subtitle="Built by young founders, scaled with YERH."
        />
        {featuredProjects.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border bg-muted/30 p-6 text-center text-sm text-muted-foreground">
            No ventures featured yet. Admins can feature ventures from the Events admin panel.
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-3">
            {featuredProjects.map((p) => {
              const relatedCourse = COURSES.find((c) => c.id === p.relatedCourseId);
              return (
                <div key={p.id} className="card-soft overflow-hidden">
                  <div
                    className={`flex h-24 items-center justify-center bg-gradient-to-br text-white ${p.imageGradient ?? "from-navy to-navy/70"}`}
                  >
                    <Trophy className="size-8" />
                  </div>
                  <div className="p-5">
                    <div className="text-xs uppercase tracking-widest text-gold">{p.stage}</div>
                    <h3 className="mt-1 font-display text-lg font-semibold text-navy">{p.name}</h3>
                    <p className="mt-2 text-sm text-muted-foreground">{p.description}</p>
                    <div className="mt-3 text-xs text-muted-foreground">
                      Team: <span className="text-navy">{p.team.join(", ")}</span>
                    </div>
                    {relatedCourse && (
                      <Link
                        to={`/courses/${relatedCourse.id}`}
                        className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-navy hover:underline"
                      >
                        From cohort: {relatedCourse.title}
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </AppShell>
  );
}
