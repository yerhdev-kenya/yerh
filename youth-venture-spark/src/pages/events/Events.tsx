import { Link } from "react-router-dom";
import { AppShell } from "@/components/yerh/AppShell";
import { Pill, SectionTitle } from "@/components/yerh/ui-bits";
import { Button } from "@/components/ui/button";
import { useProgress } from "@/app/progress-context";
import { EVENTS } from "@/app/mock-data";
import { Calendar, MapPin, Users, Trophy, Award, CheckCircle2, ClipboardCheck } from "lucide-react";
import { toast } from "sonner";

const SHOWCASE = [
  { n: "Mavuno Pure", c: "Manufacturing", q: "From kitchen to 800 retail outlets in 18 months." },
  { n: "Pesa Labs", c: "Technology", q: "Cloud POS now in 5 East African countries." },
  {
    n: "Mwendo Bikes",
    c: "Manufacturing",
    q: "Handcrafted bamboo bicycles, exported to 4 markets.",
  },
];

export default function Events() {
  const {
    data,
    registerEvent,
    unregisterEvent,
    markAttended,
    submitEventFeedback,
    getCertificatesFor,
  } = useProgress();

  return (
    <AppShell title="Events & Showcase" subtitle="Bootcamps, summits, demo days and exhibitions.">
      <SectionTitle title="Upcoming events" />
      <div className="grid gap-4 md:grid-cols-2">
        {EVENTS.map((e) => {
          const es = data.events[e.id] ?? {
            registered: false,
            attended: false,
            feedbackSubmitted: false,
          };
          const certificate = getCertificatesFor("Bootcamp", e.id)[0];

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
                <div className="mt-4 flex items-center justify-between">
                  <div className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                    <Users className="size-3.5" /> {Math.round((e.registered / e.spots) * 100)}%
                    full
                  </div>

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
                      onClick={() => {
                        submitEventFeedback(e);
                        toast.success("Thanks for your feedback!", {
                          description: "Your certificate has been issued.",
                        });
                      }}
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
                      onClick={() => {
                        registerEvent(e);
                        toast.success("You're registered!", {
                          description: `See you at ${e.name}.`,
                        });
                      }}
                      className="bg-navy text-navy-foreground hover:bg-navy/90"
                    >
                      Register
                    </Button>
                  )}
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
        <div className="grid gap-4 md:grid-cols-3">
          {SHOWCASE.map((s) => (
            <div key={s.n} className="card-soft p-5">
              <div className="grid size-10 place-items-center rounded-md bg-gold text-gold-foreground">
                <Trophy className="size-5" />
              </div>
              <div className="mt-4 text-xs uppercase tracking-widest text-gold">{s.c}</div>
              <h3 className="mt-1 font-display text-lg font-semibold text-navy">{s.n}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{s.q}</p>
            </div>
          ))}
        </div>
      </section>
    </AppShell>
  );
}
