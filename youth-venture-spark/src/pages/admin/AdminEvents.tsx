import { AppShell } from "@/components/yerh/AppShell";
import { Pill } from "@/components/yerh/ui-bits";
import { Button } from "@/components/ui/button";
import { EVENTS } from "@/app/mock-data";
import { Plus, Pencil, Calendar, MapPin } from "lucide-react";

export default function AdminEvents() {
  return (
    <AppShell title="Admin · Events" subtitle="Manage bootcamps, summits and exhibitions." actions={
      <Button size="sm" className="bg-navy text-navy-foreground hover:bg-navy/90"><Plus className="size-4" /> New event</Button>
    }>
      <div className="grid gap-4 md:grid-cols-2">
        {EVENTS.map((e) => (
          <div key={e.id} className="card-soft p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <Pill tone="gold">{e.type}</Pill>
                <h3 className="mt-2 font-display text-lg font-semibold text-navy">{e.name}</h3>
                <div className="mt-2 flex flex-wrap gap-4 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1"><Calendar className="size-3.5" /> {e.date}</span>
                  <span className="inline-flex items-center gap-1"><MapPin className="size-3.5" /> {e.location}</span>
                </div>
              </div>
              <Button size="sm" variant="ghost"><Pencil className="size-4" /></Button>
            </div>
            <div className="mt-4 flex items-center gap-3">
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                <div className="h-full bg-gold" style={{ width: `${(e.registered / e.spots) * 100}%` }} />
              </div>
              <div className="text-xs font-medium text-navy">{e.registered}/{e.spots}</div>
            </div>
          </div>
        ))}
      </div>
    </AppShell>
  );
}
