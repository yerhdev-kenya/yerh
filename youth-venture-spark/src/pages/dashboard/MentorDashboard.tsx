import { AppShell } from "@/components/yerh/AppShell";
import { StatCard, SectionTitle, Pill } from "@/components/yerh/ui-bits";
import { Button } from "@/components/ui/button";
import { MENTORS } from "@/app/mock-data";
import { Users, Calendar, MessageCircle, Star, CheckCircle2 } from "lucide-react";

const REQUESTS = [
  { id: "r1", name: "Cynthia W.", topic: "Go-to-market strategy", time: "Today, 4:00pm" },
  { id: "r2", name: "Joseph M.", topic: "Pricing experiments", time: "Tomorrow, 10:00am" },
  { id: "r3", name: "Mary K.", topic: "Hiring first engineer", time: "Fri, 2:00pm" },
];

const SUPPORTED = [
  { name: "AgriLink", stage: "Validation" },
  { name: "SkillSwap", stage: "Prototype" },
  { name: "Mavuno Pure", stage: "Growth" },
];

const REVIEWS = [
  { name: "Brian K.", text: "Helped us shape our pricing model. Cut churn by 18%.", stars: 5 },
  {
    name: "Faith N.",
    text: "Clear, no-nonsense advice on hiring. Exactly what we needed.",
    stars: 5,
  },
];

export default function MentorDashboard() {
  return (
    <AppShell title="Mentor hub" subtitle="Sessions, requests and the founders you're supporting.">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatCard label="Active requests" value={3} icon={<Users className="size-5" />} accent />
        <StatCard
          label="Upcoming sessions"
          value={5}
          hint="this week"
          icon={<Calendar className="size-5" />}
        />
        <StatCard
          label="Founders supported"
          value={MENTORS[0].sessions}
          icon={<MessageCircle className="size-5" />}
        />
        <StatCard
          label="Mentor rating"
          value={`${MENTORS[0].rating}★`}
          icon={<Star className="size-5" />}
        />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div>
          <SectionTitle title="Incoming session requests" />
          <div className="space-y-3">
            {REQUESTS.map((r) => (
              <div key={r.id} className="card-soft flex items-center justify-between p-4">
                <div>
                  <div className="font-semibold text-navy">{r.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {r.topic} · {r.time}
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline">
                    Decline
                  </Button>
                  <Button size="sm" className="bg-navy text-navy-foreground hover:bg-navy/90">
                    Accept
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div>
          <SectionTitle title="Founders you support" />
          <div className="space-y-3">
            {SUPPORTED.map((s) => (
              <div key={s.name} className="card-soft flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  <div className="grid size-9 place-items-center rounded-md bg-accent text-navy">
                    <CheckCircle2 className="size-4" />
                  </div>
                  <div>
                    <div className="font-semibold text-navy">{s.name}</div>
                    <div className="text-xs text-muted-foreground">Current stage: {s.stage}</div>
                  </div>
                </div>
                <Pill tone="gold">{s.stage}</Pill>
              </div>
            ))}
          </div>
        </div>
      </div>

      <section className="mt-8">
        <SectionTitle title="Recent reviews" />
        <div className="grid gap-4 md:grid-cols-2">
          {REVIEWS.map((r) => (
            <div key={r.name} className="card-soft p-5">
              <div className="flex items-center gap-1 text-gold">
                {Array.from({ length: r.stars }).map((_, i) => (
                  <Star key={i} className="size-4 fill-gold" />
                ))}
              </div>
              <p className="mt-3 text-sm text-navy">“{r.text}”</p>
              <div className="mt-3 text-xs text-muted-foreground">— {r.name}</div>
            </div>
          ))}
        </div>
      </section>
    </AppShell>
  );
}
