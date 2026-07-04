import { useState } from "react";
import { Link } from "react-router-dom";
import { AppShell } from "@/components/yerh/AppShell";
import { Pill, SectionTitle } from "@/components/yerh/ui-bits";
import { Button } from "@/components/ui/button";
import { EVENTS, CERTIFICATES } from "@/app/mock-data";
import { Calendar, MapPin, Users, Trophy, Award } from "lucide-react";

const SHOWCASE = [
  { n: "Mavuno Pure", c: "Manufacturing", q: "From kitchen to 800 retail outlets in 18 months." },
  { n: "Pesa Labs", c: "Technology", q: "Cloud POS now in 5 East African countries." },
  { n: "Mwendo Bikes", c: "Manufacturing", q: "Handcrafted bamboo bicycles, exported to 4 markets." },
];

export default function Events() {
  const [registered, setRegistered] = useState<string[]>([]);
  const toggle = (id: string) =>
    setRegistered((r) => (r.includes(id) ? r.filter((x) => x !== id) : [...r, id]));

  return (
    <AppShell title="Events & Showcase" subtitle="Bootcamps, summits, demo days and exhibitions.">
      <SectionTitle title="Upcoming events" />
      <div className="grid gap-4 md:grid-cols-2">
        {EVENTS.map((e) => {
          const isRegistered = registered.includes(e.id);
          const certificate = CERTIFICATES.find((c) => c.type === "Bootcamp" && c.refId === e.id);
          return (
            <div key={e.id} className="card-soft overflow-hidden">
              <div className="bg-navy p-5 text-navy-foreground">
                <div className="flex items-center justify-between">
                  <Pill tone="gold">{e.type}</Pill>
                  <span className="text-xs text-navy-foreground/60">{e.registered}/{e.spots} registered</span>
                </div>
                <h3 className="mt-3 font-display text-xl font-bold">{e.name}</h3>
                <div className="mt-3 flex flex-wrap gap-4 text-xs text-navy-foreground/80">
                  <span className="inline-flex items-center gap-1"><Calendar className="size-3.5 text-gold" /> {e.date}</span>
                  <span className="inline-flex items-center gap-1"><MapPin className="size-3.5 text-gold" /> {e.location}</span>
                </div>
              </div>
              <div className="p-5">
                <p className="text-sm text-muted-foreground">{e.description}</p>
                <div className="mt-4 flex items-center justify-between">
                  <div className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                    <Users className="size-3.5" /> {Math.round((e.registered / e.spots) * 100)}% full
                  </div>
                  <div className="flex items-center gap-2">
                    {certificate && (
                      <Link to={`/certificates/${certificate.id}`}>
                        <Button size="sm" variant="outline" className="border-gold/60 text-navy hover:bg-gold/10">
                          <Award className="size-4 text-gold" /> Certificate
                        </Button>
                      </Link>
                    )}
                    <Button onClick={() => toggle(e.id)} className={isRegistered ? "bg-emerald-600 text-white hover:bg-emerald-700" : "bg-navy text-navy-foreground hover:bg-navy/90"}>
                      {isRegistered ? "Registered ✓" : "Register"}
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <section className="mt-10">
        <SectionTitle title="Showcase — featured startups" subtitle="Built by young founders, scaled with YERH." />
        <div className="grid gap-4 md:grid-cols-3">
          {SHOWCASE.map((s) => (
            <div key={s.n} className="card-soft p-5">
              <div className="grid size-10 place-items-center rounded-md bg-gold text-gold-foreground"><Trophy className="size-5" /></div>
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
