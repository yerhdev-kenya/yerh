import { ScrollReveal } from "@/components/yerh/ScrollReveal";
import { Pill } from "@/components/shared/Pill";
import {
  GraduationCap,
  Landmark,
  Building2,
  Globe,
  Building,
} from "lucide-react";

const PARTNERS_LIST = [
  { name: "KCA University", icon: GraduationCap },
  { name: "Ministry of ICT", icon: Landmark },
  { name: "KCB Foundation", icon: Building2 },
  { name: "UN Habitat", icon: Globe },
  { name: "GIZ", icon: Building },
];

const MARQUEE_PARTNERS = [
  ...PARTNERS_LIST,
  ...PARTNERS_LIST,
  ...PARTNERS_LIST,
  ...PARTNERS_LIST,
];

export function PartnersMarquee() {
  return (
    <section className="border-t border-border bg-surface/50 py-16 overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 lg:px-8 mb-12 text-center">
        <Pill tone="navy">
          <Globe className="mr-1 size-3" />
          Ecosystem Partners
        </Pill>
        <h2 className="mt-4 font-display text-2xl font-bold tracking-tight text-navy">
          Powered by global leaders.
        </h2>
      </div>

      <div className="relative flex overflow-x-hidden group">
        <div className="flex animate-marquee group-hover:[animation-play-state:paused] whitespace-nowrap">
          {MARQUEE_PARTNERS.map((partner, idx) => (
            <div
              key={`${partner.name}-${idx}`}
              className="flex items-center gap-3 px-8 py-4 mx-4 rounded-xl border border-border/50 bg-background/50 backdrop-blur-sm shadow-sm transition-all duration-300 hover:-translate-y-2 hover:border-gold/50 hover:shadow-elevated hover:bg-background cursor-default"
            >
              <div className="grid size-10 place-items-center rounded-lg bg-navy/5 text-navy">
                <partner.icon className="size-5" />
              </div>
              <span className="font-display font-semibold text-lg text-navy/80">{partner.name}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
