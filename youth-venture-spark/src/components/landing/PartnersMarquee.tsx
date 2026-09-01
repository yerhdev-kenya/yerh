const PARTNERS_LIST = [
  {
    name: "British Council",
    logo: "/British Council.png",
    href: "https://www.britishcouncil.org/",
  },
  {
    name: "KCA University",
    logo: "/KCA University logo.png",
    href: "https://www.kca.ac.ke/",
  },
  {
    name: "University of Nottingham",
    logo: "/UoNottingham.jpg",
    href: "https://www.nottingham.ac.uk/",
  },
  {
    name: "Youth Enterprise Development Fund",
    logo: "/youth enterprise logo.jpg",
    href: "https://www.yedf.go.ke/",
  },
];

const MARQUEE_PARTNERS = [...PARTNERS_LIST, ...PARTNERS_LIST, ...PARTNERS_LIST, ...PARTNERS_LIST];

export function PartnersMarquee() {
  return (
    <section className="border-t border-border bg-surface/50 py-16 overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 lg:px-8 mb-12 text-center">
        <h2 className="font-display text-2xl font-bold tracking-tight text-navy">
          Powered by global leaders.
        </h2>
      </div>

      <div className="relative flex overflow-x-hidden group">
        <div className="flex animate-marquee group-hover:[animation-play-state:paused] whitespace-nowrap">
          {MARQUEE_PARTNERS.map((partner, idx) => (
            <a
              key={`${partner.name}-${idx}`}
              href={partner.href}
              target="_blank"
              rel="noreferrer"
              className="mx-4 flex items-center justify-center rounded-xl border border-border/50 bg-background/50 px-8 py-4 shadow-sm backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-gold/50 hover:shadow-elevated hover:bg-background"
              aria-label={partner.name}
            >
              <img
                src={partner.logo}
                alt={partner.name}
                className="h-12 w-auto max-w-[180px] object-contain"
              />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
