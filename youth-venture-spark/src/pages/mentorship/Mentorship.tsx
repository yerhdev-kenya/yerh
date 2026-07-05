import { useState } from "react";
import { AppShell } from "@/components/yerh/AppShell";
import { Pill } from "@/components/yerh/ui-bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MENTORS } from "@/app/mock-data";
import { Search, Star, MessageCircle, Calendar } from "lucide-react";

export default function Mentorship() {
  const [q, setQ] = useState("");
  const [ind, setInd] = useState<string>("All");
  const industries = ["All", ...Array.from(new Set(MENTORS.map((m) => m.industry)))];
  const filtered = MENTORS.filter(
    (m) =>
      (ind === "All" || m.industry === ind) &&
      (m.name.toLowerCase().includes(q.toLowerCase()) ||
        m.skills.join(" ").toLowerCase().includes(q.toLowerCase())),
  );

  return (
    <AppShell title="Mentorship" subtitle="Find an experienced operator to guide your next step.">
      <div className="card-soft mb-6 flex flex-wrap items-center gap-3 p-3">
        <div className="relative flex-1 min-w-60">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by name, skill or industry…"
            className="pl-9"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {industries.map((i) => (
            <button
              key={i}
              onClick={() => setInd(i)}
              className={`rounded-full border px-3 py-1 text-xs transition ${
                ind === i
                  ? "border-gold bg-gold/15 text-navy"
                  : "border-border text-muted-foreground hover:border-navy/30"
              }`}
            >
              {i}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((m) => (
          <div key={m.id} className="card-soft p-5">
            <div className="flex items-start gap-3">
              <div className="grid size-12 shrink-0 place-items-center rounded-full bg-navy font-display text-lg font-bold text-navy-foreground">
                {m.name.charAt(0)}
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="truncate font-display text-lg font-semibold text-navy">{m.name}</h3>
                <div className="truncate text-xs text-muted-foreground">{m.title}</div>
                <div className="mt-1 inline-flex items-center gap-1 text-xs text-navy">
                  <Star className="size-3.5 fill-gold text-gold" /> {m.rating} · {m.sessions}{" "}
                  sessions
                </div>
              </div>
              <Pill
                tone={
                  m.availability === "Open"
                    ? "success"
                    : m.availability === "Limited"
                      ? "warning"
                      : "danger"
                }
              >
                {m.availability}
              </Pill>
            </div>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {m.skills.map((s) => (
                <Pill key={s}>{s}</Pill>
              ))}
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <Button size="sm" variant="outline">
                <MessageCircle className="size-4" /> Chat
              </Button>
              <Button
                size="sm"
                className="bg-navy text-navy-foreground hover:bg-navy/90"
                disabled={m.availability === "Booked"}
              >
                <Calendar className="size-4" /> Book
              </Button>
            </div>
          </div>
        ))}
      </div>
    </AppShell>
  );
}
