import { Link } from "react-router-dom";
import { PublicNav, PublicFooter } from "@/components/yerh/PublicChrome";
import { Button } from "@/components/ui/button";
import { Pill } from "@/components/yerh/ui-bits";

import {
  GraduationCap,
  Users,
  ShoppingBag,
  Rocket,
  BookOpen,
  Sparkles,
  LineChart,
  ArrowRight,
  Lightbulb,
  Network,
  Trophy,
} from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <PublicNav />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -top-32 left-1/3 size-[480px] rounded-full bg-gold/10 blur-3xl" />
          <div className="absolute right-0 top-40 size-[420px] rounded-full bg-navy/5 blur-3xl" />
        </div>
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 md:py-24 lg:grid-cols-2 lg:px-8">
          <div>
            <Pill tone="gold">Africa's youth innovation ecosystem</Pill>
            <h1 className="mt-5 font-display text-4xl font-bold leading-[1.05] tracking-tight text-navy md:text-6xl">
              Empowering Youth.
              <br />
              Building Enterprises.
              <br />
              <span className="relative text-navy">
                Creating the Future.
                <svg
                  viewBox="0 0 300 12"
                  className="absolute -bottom-3 left-0 h-2 w-full"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M2 8 Q 75 0, 150 6 T 298 4"
                    stroke="var(--gold)"
                    strokeWidth="3"
                    fill="none"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>
            <p className="mt-6 max-w-xl text-lg text-muted-foreground">
              A digital hub connecting young innovators with skills, mentorship, markets and
              opportunities — backed by institutions, built for founders.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/register">
                <Button size="lg" className="bg-navy text-navy-foreground hover:bg-navy/90">
                  Join the hub <ArrowRight className="ml-1 size-4" />
                </Button>
              </Link>
              <a href="#how">
                <Button size="lg" variant="outline" className="border-navy/20 text-navy">
                  How it works
                </Button>
              </a>
            </div>
            <div className="mt-10 grid max-w-md grid-cols-3 gap-6 border-t border-border pt-6">
              <div>
                <div className="font-display text-2xl font-bold text-navy">12k+</div>
                <div className="text-xs text-muted-foreground">Young founders</div>
              </div>
              <div>
                <div className="font-display text-2xl font-bold text-navy">240+</div>
                <div className="text-xs text-muted-foreground">Active mentors</div>
              </div>
              <div>
                <div className="font-display text-2xl font-bold text-navy">38</div>
                <div className="text-xs text-muted-foreground">Partner institutions</div>
              </div>
            </div>
          </div>
          <div className="relative">
            <div className="relative mx-auto aspect-square w-full max-w-md">
              <div className="absolute inset-6 rounded-3xl bg-gradient-to-br from-navy via-navy to-[oklch(0.18_0.07_264)] shadow-elevated" />
              <div className="absolute inset-10 grid place-items-center">
                <img
                  src="/src/assets/yerh-logo (2).png"
                  alt="YERH"
                  className="h-full w-full object-contain p-8"
                />
              </div>
              <div className="absolute -left-6 top-12 rounded-xl border border-border bg-card p-3 shadow-card">
                <div className="flex items-center gap-2 text-xs">
                  <Lightbulb className="size-4 text-gold" /> New cohort opens Jun 24
                </div>
              </div>
              <div className="absolute -right-4 bottom-16 rounded-xl border border-border bg-card p-3 shadow-card">
                <div className="flex items-center gap-2 text-xs">
                  <Trophy className="size-4 text-gold" /> 47 startups funded in 2025
                </div>
              </div>
              <div className="absolute bottom-4 left-10 rounded-xl border border-border bg-card p-3 shadow-card">
                <div className="flex items-center gap-2 text-xs">
                  <Network className="size-4 text-gold" /> 240+ mentors online
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About */}
      <section id="about" className="border-y border-border bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-16 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-2">
            <div>
              <Pill>About YERH</Pill>
              <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-navy md:text-4xl">
                One hub for the entire entrepreneurial journey.
              </h2>
              <p className="mt-5 text-muted-foreground">
                YERH brings together the four things young entrepreneurs always need but rarely find
                in one place: structured learning, experienced mentorship, real markets, and a
                network of peers and partners.
              </p>
              <p className="mt-3 text-muted-foreground">
                Built in partnership with universities, ministries and the private sector, YERH is
                the institutional backbone for the next generation of African founders.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                {
                  icon: GraduationCap,
                  t: "Learn",
                  d: "Practical courses, taught by working founders.",
                },
                { icon: Users, t: "Mentorship", d: "1:1 sessions with industry experts." },
                {
                  icon: ShoppingBag,
                  t: "Markets",
                  d: "List products in a curated youth marketplace.",
                },
                { icon: Rocket, t: "Build", d: "Workspaces, tools and capital for your venture." },
              ].map(({ icon: Icon, t, d }) => (
                <div key={t} className="card-soft p-5">
                  <div className="grid size-10 place-items-center rounded-md bg-navy text-navy-foreground">
                    <Icon className="size-5" />
                  </div>
                  <h3 className="mt-4 font-display font-semibold text-navy">{t}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{d}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="mx-auto max-w-7xl px-4 py-20 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <Pill tone="gold">How it works</Pill>
          <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-navy md:text-4xl">
            From idea to enterprise in five stages.
          </h2>
          <p className="mt-3 text-muted-foreground">
            A clear, structured path so you always know what to do next.
          </p>
        </div>
        <ol className="mt-12 grid gap-6 md:grid-cols-5">
          {["Idea", "Prototype", "Validation", "Growth", "Scaling"].map((step, i) => (
            <li key={step} className="card-soft relative p-5">
              <div className="grid size-9 place-items-center rounded-md bg-gold text-gold-foreground font-bold">
                {i + 1}
              </div>
              <h3 className="mt-4 font-display text-lg font-semibold text-navy">{step}</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {
                  [
                    "Define the problem and the people you serve.",
                    "Build a rough version. Get feedback fast.",
                    "Prove demand with real customers.",
                    "Acquire, retain, and unlock revenue channels.",
                    "Expand the team, geography and impact.",
                  ][i]
                }
              </p>
            </li>
          ))}
        </ol>
      </section>

      {/* Programs */}
      <section id="programs" className="bg-navy text-navy-foreground">
        <div className="mx-auto max-w-7xl px-4 py-20 lg:px-8">
          <div className="grid items-end gap-6 md:grid-cols-2">
            <div>
              <span className="inline-flex items-center rounded-full bg-gold/15 px-3 py-1 text-xs font-medium text-gold">
                Programs
              </span>
              <h2 className="mt-4 font-display text-3xl font-bold md:text-4xl">
                Hands-on programs, real outcomes.
              </h2>
            </div>
            <p className="text-navy-foreground/70 md:text-right">
              Built with universities, ministries and industry partners. Open to youth across
              Africa.
            </p>
          </div>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {[
              {
                t: "Founders Bootcamp",
                d: "Four-week intensive from idea to MVP, with mentor reviews and a final demo.",
                k: "4 weeks · Cohort-based",
              },
              {
                t: "Innovation Lab",
                d: "Build inside a structured product workspace with sprints, KPIs and milestones.",
                k: "Self-paced · Open",
              },
              {
                t: "Market Accelerator",
                d: "List in the YERH marketplace and get coached on packaging, pricing and growth.",
                k: "12 weeks · Selective",
              },
            ].map((p) => (
              <div
                key={p.t}
                className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur"
              >
                <div className="font-display text-xl font-semibold">{p.t}</div>
                <p className="mt-2 text-sm text-navy-foreground/70">{p.d}</p>
                <div className="mt-5 text-xs uppercase tracking-widest text-gold">{p.k}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Marketplace preview */}
      <section id="marketplace" className="mx-auto max-w-7xl px-4 py-20 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <Pill tone="gold">Marketplace</Pill>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-navy md:text-4xl">
              A curated youth innovation marketplace.
            </h2>
          </div>
          <Link to="/marketplace" className="text-sm font-medium text-navy hover:underline">
            Browse all →
          </Link>
        </div>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { n: "Solar Drip Kit", c: "Agriculture", g: "from-emerald-500 to-teal-700" },
            { n: "Bamboo Bicycle", c: "Manufacturing", g: "from-stone-500 to-stone-800" },
            { n: "POS Lite", c: "Technology", g: "from-blue-600 to-indigo-800" },
            { n: "Sisal Tote", c: "Creative", g: "from-amber-500 to-orange-700" },
          ].map((p) => (
            <div key={p.n} className="card-soft overflow-hidden">
              <div className={`aspect-[4/3] bg-gradient-to-br ${p.g}`} />
              <div className="p-4">
                <div className="text-xs text-muted-foreground">{p.c}</div>
                <div className="font-medium text-navy">{p.n}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Success stories */}
      <section className="border-y border-border bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-20 lg:px-8">
          <Pill>Success stories</Pill>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-navy md:text-4xl">
            Built by young founders, scaled with YERH.
          </h2>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {[
              {
                n: "Mavuno Pure",
                q: "We went from a kitchen experiment to 800 retail outlets in 18 months.",
                a: "Achieng O. — Founder",
              },
              {
                n: "Pesa Labs",
                q: "The mentorship and demo days got us our first institutional cheque.",
                a: "Brian K. — CEO",
              },
              {
                n: "Mwendo Bikes",
                q: "We learnt manufacturing economics inside the lab. It changed our business.",
                a: "Faith N. — COO",
              },
            ].map((s) => (
              <article key={s.n} className="card-soft p-6">
                <div className="text-xs uppercase tracking-widest text-gold-foreground/80">
                  {s.n}
                </div>
                <p className="mt-3 font-display text-lg text-navy">“{s.q}”</p>
                <div className="mt-5 text-sm text-muted-foreground">{s.a}</div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Partners */}
      <section id="partners" className="mx-auto max-w-7xl px-4 py-20 lg:px-8">
        <div className="text-center">
          <Pill>Partners</Pill>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-navy md:text-4xl">
            Backed by institutions building Africa's future.
          </h2>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {["Ministry of ICT", "USIU", "Strathmore", "KCB Foundation", "UN Habitat", "GIZ"].map(
            (p) => (
              <div
                key={p}
                className="grid h-20 place-items-center rounded-lg border border-border bg-card text-center text-sm font-medium text-muted-foreground"
              >
                {p}
              </div>
            ),
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-br from-navy to-[oklch(0.18_0.07_264)] text-navy-foreground">
        <div className="mx-auto max-w-5xl px-4 py-20 text-center lg:px-8">
          <Sparkles className="mx-auto size-8 text-gold" />
          <h2 className="mt-4 font-display text-3xl font-bold md:text-5xl">
            Your enterprise. Our ecosystem.
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-navy-foreground/75">
            Join thousands of young entrepreneurs learning, building and trading on YERH.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to="/register">
              <Button size="lg" className="bg-gold text-gold-foreground hover:bg-gold/90">
                Create free account
              </Button>
            </Link>
            <Link to="/courses">
              <Button
                size="lg"
                variant="outline"
                className="border-white/20 bg-white/5 text-navy-foreground hover:bg-white/10"
              >
                Explore courses
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
