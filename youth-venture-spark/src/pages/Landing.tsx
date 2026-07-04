import { Link } from "react-router-dom";
import { PublicNav, PublicFooter } from "@/components/yerh/PublicChrome";
import { Button } from "@/components/ui/button";
import { Pill } from "@/components/yerh/ui-bits";

import {
  GraduationCap,
  Users,
  ShoppingBag,
  Rocket,
  Sparkles,
  ArrowRight,
  Lightbulb,
  Network,
  Trophy,
  BookOpen,
  Calendar,
  TrendingUp,
  Star,
  Globe,
  Briefcase,
  Award,
  Target,
  Zap,
  Heart,
  ChevronRight,
  Play,
  CheckCircle2,
  Building2,
  Handshake,
  FileText,
  MessageSquare,
  BarChart3,
  Shield,
  DollarSign,
  Megaphone,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Landing Page – YERH Youth Entrepreneurship Resource Hub            */
/* ------------------------------------------------------------------ */

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <PublicNav />

      {/* ═══════════════════ HERO ═══════════════════ */}
      <section className="relative overflow-hidden">
        {/* Background decorations */}
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -top-32 left-1/4 size-[600px] rounded-full bg-gold/8 blur-[100px] animate-pulse" />
          <div className="absolute right-0 top-20 size-[500px] rounded-full bg-navy/5 blur-[80px]" />
          <div className="absolute bottom-0 left-1/2 size-[400px] rounded-full bg-gold/5 blur-[100px]" />
        </div>

        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-20 md:py-28 lg:grid-cols-2 lg:px-8">
          {/* Left column */}
          <div>
            <Pill tone="gold">
              <Sparkles className="mr-1 size-3" />
              Africa's Youth Innovation Ecosystem
            </Pill>

            <h1 className="mt-6 font-display text-4xl font-bold leading-[1.05] tracking-tight text-navy sm:text-5xl md:text-6xl">
              Empowering Youth.
              <br />
              Building Enterprises.
              <br />
              <span className="relative inline-block">
                Creating the Future.
                <svg
                  viewBox="0 0 300 12"
                  className="absolute -bottom-2 left-0 h-2.5 w-full"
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

            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
              A digital hub connecting young innovators with skills,
              mentorship, markets and opportunities — backed by KCA
              University, built for founders.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/register">
                <Button
                  size="lg"
                  className="bg-navy text-navy-foreground hover:bg-navy/90 shadow-elevated transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5"
                >
                  Join the hub
                  <ArrowRight className="ml-1.5 size-4" />
                </Button>
              </Link>
              <a href="#how">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-navy/20 text-navy hover:bg-navy/5 transition-all duration-300"
                >
                  <Play className="mr-1.5 size-4" />
                  How it works
                </Button>
              </a>
            </div>

            {/* Stats row */}
            <div className="mt-12 grid max-w-lg grid-cols-3 gap-6 border-t border-border pt-8">
              {[
                { value: "12k+", label: "Young founders" },
                { value: "240+", label: "Active mentors" },
                { value: "38", label: "Partner institutions" },
              ].map((s) => (
                <div key={s.label} className="group">
                  <div className="font-display text-3xl font-bold text-navy transition-colors group-hover:text-gold">
                    {s.value}
                  </div>
                  <div className="mt-1 text-xs text-muted-foreground">
                    {s.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right column — hero visual */}
          <div className="relative hidden lg:block">
            <div className="relative mx-auto aspect-square w-full max-w-md">
              {/* Main card */}
              <div className="absolute inset-4 rounded-3xl bg-gradient-to-br from-navy via-navy to-[oklch(0.18_0.07_264)] shadow-elevated" />
              <div className="absolute inset-8 grid place-items-center">
                <img
                  src="/src/assets/yerh-logo (2).png"
                  alt="YERH"
                  className="h-full w-full object-contain p-6"
                />
              </div>

              {/* Floating cards */}
              <div className="absolute -left-8 top-10 animate-[float_6s_ease-in-out_infinite] rounded-xl border border-border bg-card/95 p-3 shadow-card backdrop-blur-sm">
                <div className="flex items-center gap-2 text-xs font-medium">
                  <div className="grid size-7 place-items-center rounded-md bg-gold/15">
                    <Lightbulb className="size-3.5 text-gold" />
                  </div>
                  New cohort opens Jun 24
                </div>
              </div>

              <div className="absolute -right-6 top-1/3 animate-[float_6s_ease-in-out_infinite_1s] rounded-xl border border-border bg-card/95 p-3 shadow-card backdrop-blur-sm">
                <div className="flex items-center gap-2 text-xs font-medium">
                  <div className="grid size-7 place-items-center rounded-md bg-emerald-100">
                    <Trophy className="size-3.5 text-emerald-600" />
                  </div>
                  47 startups funded
                </div>
              </div>

              <div className="absolute -left-4 bottom-24 animate-[float_6s_ease-in-out_infinite_2s] rounded-xl border border-border bg-card/95 p-3 shadow-card backdrop-blur-sm">
                <div className="flex items-center gap-2 text-xs font-medium">
                  <div className="grid size-7 place-items-center rounded-md bg-blue-100">
                    <Network className="size-3.5 text-blue-600" />
                  </div>
                  240+ mentors online
                </div>
              </div>

              <div className="absolute -right-2 bottom-12 animate-[float_6s_ease-in-out_infinite_3s] rounded-xl border border-border bg-card/95 p-3 shadow-card backdrop-blur-sm">
                <div className="flex items-center gap-2 text-xs font-medium">
                  <div className="grid size-7 place-items-center rounded-md bg-amber-100">
                    <Star className="size-3.5 text-amber-600" />
                  </div>
                  4.9★ mentor rating
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Trusted by bar */}
        <div className="border-t border-border/50 bg-surface/50">
          <div className="mx-auto flex max-w-7xl items-center gap-6 px-4 py-4 lg:px-8">
            <span className="shrink-0 text-xs font-medium uppercase tracking-widest text-muted-foreground">
              Backed by
            </span>
            <div className="flex flex-wrap items-center gap-6 text-sm font-medium text-muted-foreground/60">
              {[
                "KCA University",
                "Ministry of ICT",
                "KCB Foundation",
                "UN Habitat",
                "GIZ",
              ].map((p) => (
                <span
                  key={p}
                  className="transition-colors hover:text-navy"
                >
                  {p}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════ ABOUT ═══════════════════ */}
      <section id="about" className="border-y border-border bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-20 lg:px-8">
          <div className="grid gap-14 lg:grid-cols-2">
            <div>
              <Pill>About YERH</Pill>
              <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-navy md:text-4xl">
                One hub for the entire entrepreneurial journey.
              </h2>
              <p className="mt-5 text-muted-foreground leading-relaxed">
                YERH brings together the four things young entrepreneurs
                always need but rarely find in one place: structured
                learning, experienced mentorship, real markets, and a
                network of peers and partners.
              </p>
              <p className="mt-3 text-muted-foreground leading-relaxed">
                Built in partnership with KCA University, ministries and
                the private sector, YERH is the institutional backbone for
                the next generation of African founders.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/register">
                  <Button className="bg-navy text-navy-foreground hover:bg-navy/90">
                    Get started free
                    <ArrowRight className="ml-1.5 size-4" />
                  </Button>
                </Link>
                <Link to="/courses">
                  <Button variant="outline" className="border-navy/20 text-navy">
                    Explore courses
                  </Button>
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {[
                {
                  icon: GraduationCap,
                  t: "Learn",
                  d: "Practical courses and certifications taught by working founders.",
                  color: "bg-blue-50 text-blue-600",
                },
                {
                  icon: Users,
                  t: "Mentorship",
                  d: "1:1 sessions with industry experts and structured incubation pathways.",
                  color: "bg-emerald-50 text-emerald-600",
                },
                {
                  icon: ShoppingBag,
                  t: "Markets",
                  d: "List your products in a curated youth marketplace with real visibility.",
                  color: "bg-amber-50 text-amber-600",
                },
                {
                  icon: Rocket,
                  t: "Build",
                  d: "Workspaces, tools, funding opportunities and capital for your venture.",
                  color: "bg-purple-50 text-purple-600",
                },
              ].map(({ icon: Icon, t, d, color }) => (
                <div
                  key={t}
                  className="card-soft group p-5 transition-all duration-300 hover:shadow-elevated hover:-translate-y-1"
                >
                  <div
                    className={`grid size-11 place-items-center rounded-lg ${color} transition-transform duration-300 group-hover:scale-110`}
                  >
                    <Icon className="size-5" />
                  </div>
                  <h3 className="mt-4 font-display font-semibold text-navy">
                    {t}
                  </h3>
                  <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">
                    {d}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════ HOW IT WORKS ═══════════════════ */}
      <section id="how" className="mx-auto max-w-7xl px-4 py-24 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <Pill tone="gold">
            <Target className="mr-1 size-3" />
            How it works
          </Pill>
          <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-navy md:text-4xl">
            From idea to enterprise in five stages.
          </h2>
          <p className="mt-3 text-muted-foreground">
            A clear, structured path so you always know what to do next.
          </p>
        </div>

        <div className="relative mt-16">
          {/* Connector line */}
          <div className="absolute top-14 left-0 right-0 hidden h-0.5 bg-gradient-to-r from-navy/10 via-gold/30 to-navy/10 md:block" />

          <ol className="grid gap-6 md:grid-cols-5">
            {[
              {
                step: "Idea",
                desc: "Define the problem and the people you serve.",
                icon: Lightbulb,
                color: "from-amber-400 to-amber-600",
              },
              {
                step: "Prototype",
                desc: "Build a rough version. Get feedback fast.",
                icon: Zap,
                color: "from-blue-400 to-blue-600",
              },
              {
                step: "Validation",
                desc: "Prove demand with real customers.",
                icon: CheckCircle2,
                color: "from-emerald-400 to-emerald-600",
              },
              {
                step: "Growth",
                desc: "Acquire, retain, and unlock revenue channels.",
                icon: TrendingUp,
                color: "from-purple-400 to-purple-600",
              },
              {
                step: "Scaling",
                desc: "Expand the team, geography and impact.",
                icon: Globe,
                color: "from-gold to-amber-600",
              },
            ].map(({ step, desc, icon: Icon, color }, i) => (
              <li
                key={step}
                className="card-soft group relative p-6 text-center transition-all duration-300 hover:shadow-elevated hover:-translate-y-1"
              >
                <div className="mx-auto mb-4 flex flex-col items-center">
                  <div
                    className={`grid size-12 place-items-center rounded-xl bg-gradient-to-br ${color} text-white shadow-md transition-transform duration-300 group-hover:scale-110`}
                  >
                    <Icon className="size-5" />
                  </div>
                  <div className="mt-2 grid size-7 place-items-center rounded-full bg-navy text-xs font-bold text-navy-foreground">
                    {i + 1}
                  </div>
                </div>
                <h3 className="font-display text-lg font-semibold text-navy">
                  {step}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                  {desc}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ═══════════════════ PROGRAMS ═══════════════════ */}
      <section id="programs" className="bg-navy text-navy-foreground">
        <div className="mx-auto max-w-7xl px-4 py-24 lg:px-8">
          <div className="grid items-end gap-6 md:grid-cols-2">
            <div>
              <span className="inline-flex items-center rounded-full bg-gold/15 px-3 py-1 text-xs font-medium text-gold">
                <Award className="mr-1 size-3" />
                Programs
              </span>
              <h2 className="mt-4 font-display text-3xl font-bold md:text-4xl">
                Hands-on programs, real outcomes.
              </h2>
            </div>
            <p className="text-navy-foreground/70 md:text-right">
              Built with universities, ministries and industry partners.
              Open to youth across Africa.
            </p>
          </div>

          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {[
              {
                t: "Founders Bootcamp",
                d: "Four-week intensive from idea to MVP, with mentor reviews and a final demo day pitch.",
                k: "4 weeks · Cohort-based",
                icon: Rocket,
                highlights: [
                  "Weekly mentor reviews",
                  "Demo day pitch",
                  "Certificate on completion",
                ],
              },
              {
                t: "Innovation Lab",
                d: "Build inside a structured product workspace with sprints, KPIs and milestones.",
                k: "Self-paced · Open",
                icon: Lightbulb,
                highlights: [
                  "Sprint-based workflow",
                  "KPI tracking",
                  "Milestone validation",
                ],
              },
              {
                t: "Market Accelerator",
                d: "List in the YERH marketplace and get coached on packaging, pricing and growth.",
                k: "12 weeks · Selective",
                icon: TrendingUp,
                highlights: [
                  "Marketplace listing",
                  "Growth coaching",
                  "Investor access",
                ],
              },
            ].map((p) => (
              <div
                key={p.t}
                className="group rounded-2xl border border-white/10 bg-white/5 p-7 backdrop-blur transition-all duration-300 hover:bg-white/10 hover:border-gold/30"
              >
                <div className="grid size-12 place-items-center rounded-xl bg-gold/15 text-gold transition-transform duration-300 group-hover:scale-110">
                  <p.icon className="size-5" />
                </div>
                <div className="mt-5 font-display text-xl font-semibold">
                  {p.t}
                </div>
                <p className="mt-2 text-sm text-navy-foreground/70 leading-relaxed">
                  {p.d}
                </p>
                <ul className="mt-4 space-y-2">
                  {p.highlights.map((h) => (
                    <li
                      key={h}
                      className="flex items-center gap-2 text-xs text-navy-foreground/60"
                    >
                      <CheckCircle2 className="size-3.5 text-gold" />
                      {h}
                    </li>
                  ))}
                </ul>
                <div className="mt-6 text-xs uppercase tracking-widest text-gold">
                  {p.k}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════ MARKETPLACE PREVIEW ═══════════════════ */}
      <section
        id="marketplace"
        className="mx-auto max-w-7xl px-4 py-24 lg:px-8"
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <Pill tone="gold">
              <ShoppingBag className="mr-1 size-3" />
              Marketplace
            </Pill>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-navy md:text-4xl">
              A curated youth innovation marketplace.
            </h2>
            <p className="mt-2 max-w-2xl text-muted-foreground">
              Discover products and services built by young African
              entrepreneurs. From agritech to creative design.
            </p>
          </div>
          <Link
            to="/marketplace"
            className="group flex items-center gap-1 text-sm font-medium text-navy hover:text-gold transition-colors"
          >
            Browse all
            <ChevronRight className="size-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              n: "Solar Drip Kit",
              c: "Agriculture",
              g: "from-emerald-500 to-teal-700",
              price: "KES 18,500",
              seller: "AgriLink",
              rating: "4.8",
            },
            {
              n: "Bamboo Bicycle",
              c: "Manufacturing",
              g: "from-stone-500 to-stone-800",
              price: "KES 32,000",
              seller: "Mwendo Bikes",
              rating: "4.8",
            },
            {
              n: "POS Lite",
              c: "Technology",
              g: "from-blue-600 to-indigo-800",
              price: "KES 4,500",
              seller: "Pesa Labs",
              rating: "4.7",
            },
            {
              n: "Sisal Tote",
              c: "Creative",
              g: "from-amber-500 to-orange-700",
              price: "KES 2,200",
              seller: "Kazi Crafts",
              rating: "4.9",
            },
          ].map((p) => (
            <div
              key={p.n}
              className="card-soft group overflow-hidden transition-all duration-300 hover:shadow-elevated hover:-translate-y-1"
            >
              <div
                className={`relative aspect-[4/3] bg-gradient-to-br ${p.g} transition-transform duration-500 group-hover:scale-105`}
              >
                <div className="absolute bottom-2 right-2 rounded-full bg-black/30 px-2 py-0.5 text-xs font-medium text-white backdrop-blur-sm">
                  ★ {p.rating}
                </div>
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-muted-foreground">
                    {p.c}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    by {p.seller}
                  </span>
                </div>
                <div className="mt-1 font-display font-semibold text-navy">
                  {p.n}
                </div>
                <div className="mt-2 text-sm font-bold text-gold-foreground">
                  {p.price}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ═══════════════════ MENTORSHIP PREVIEW ═══════════════════ */}
      <section className="border-y border-border bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-24 lg:px-8">
          <div className="grid gap-14 lg:grid-cols-5">
            <div className="lg:col-span-2">
              <Pill>
                <Users className="mr-1 size-3" />
                Mentorship &amp; Incubation
              </Pill>
              <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-navy md:text-4xl">
                Learn from those who've built it before.
              </h2>
              <p className="mt-4 text-muted-foreground leading-relaxed">
                Get matched with experienced mentors for career
                guidance or join our virtual business incubation
                programme — a structured pathway from idea to market
                readiness.
              </p>
              <div className="mt-6 space-y-3">
                {[
                  "Career growth mentorship",
                  "Virtual business incubation",
                  "Structured milestones & certification",
                  "Mentor validated progress",
                ].map((item) => (
                  <div
                    key={item}
                    className="flex items-center gap-2 text-sm text-foreground"
                  >
                    <CheckCircle2 className="size-4 text-gold" />
                    {item}
                  </div>
                ))}
              </div>
              <Link to="/mentorship" className="mt-6 inline-block">
                <Button className="bg-navy text-navy-foreground hover:bg-navy/90">
                  Find a mentor
                  <ArrowRight className="ml-1.5 size-4" />
                </Button>
              </Link>
            </div>

            <div className="grid gap-4 sm:grid-cols-3 lg:col-span-3">
              {[
                {
                  name: "Dr. Wanjiku Kamau",
                  title: "Founder, GreenTech Africa",
                  skills: ["Fundraising", "Climate Tech"],
                  rating: "4.9",
                  sessions: 84,
                  avail: "Open",
                  availColor: "bg-emerald-100 text-emerald-700",
                },
                {
                  name: "Peter Omondi",
                  title: "CFO, Maridadi Group",
                  skills: ["Financial Modeling", "Pricing"],
                  rating: "4.8",
                  sessions: 142,
                  avail: "Limited",
                  availColor: "bg-amber-100 text-amber-700",
                },
                {
                  name: "Sarah Lemayian",
                  title: "Growth Lead, Pesa Labs",
                  skills: ["Growth", "Retention"],
                  rating: "4.7",
                  sessions: 56,
                  avail: "Open",
                  availColor: "bg-emerald-100 text-emerald-700",
                },
              ].map((m) => (
                <div
                  key={m.name}
                  className="card-soft group p-5 transition-all duration-300 hover:shadow-elevated hover:-translate-y-1"
                >
                  {/* Avatar placeholder */}
                  <div className="mx-auto grid size-14 place-items-center rounded-full bg-gradient-to-br from-navy to-navy/70 text-lg font-bold text-navy-foreground">
                    {m.name
                      .split(" ")
                      .map((w) => w[0])
                      .join("")
                      .slice(0, 2)}
                  </div>
                  <div className="mt-3 text-center">
                    <div className="font-display font-semibold text-navy text-sm">
                      {m.name}
                    </div>
                    <div className="mt-0.5 text-xs text-muted-foreground">
                      {m.title}
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap justify-center gap-1">
                    {m.skills.map((s) => (
                      <span
                        key={s}
                        className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                  <div className="mt-3 flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">
                      ★ {m.rating} · {m.sessions} sessions
                    </span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-medium ${m.availColor}`}
                    >
                      {m.avail}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════ OPPORTUNITIES / COMPLEMENTORS TEASER ═══════════════════ */}
      <section className="mx-auto max-w-7xl px-4 py-24 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <Pill tone="gold">
            <Handshake className="mr-1 size-3" />
            Opportunities
          </Pill>
          <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-navy md:text-4xl">
            Connect with funders, partners and opportunities.
          </h2>
          <p className="mt-3 text-muted-foreground">
            Ecosystem complementors — investors, youth funds,
            incubators, corporates and development partners — publish
            real opportunities for youth-led ventures.
          </p>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {[
            {
              icon: DollarSign,
              type: "Grant",
              title: "Youth Enterprise Fund — Cohort 5",
              org: "KCB Foundation",
              deadline: "Jul 30, 2026",
              amount: "KES 500K – 2M",
              color: "bg-emerald-50 text-emerald-600",
            },
            {
              icon: Building2,
              type: "Incubation",
              title: "Climate Innovation Accelerator",
              org: "GIZ East Africa",
              deadline: "Aug 15, 2026",
              amount: "6-month programme",
              color: "bg-blue-50 text-blue-600",
            },
            {
              icon: Megaphone,
              type: "Competition",
              title: "Africa Young Innovator Award 2026",
              org: "UN Habitat",
              deadline: "Sep 1, 2026",
              amount: "USD 10,000 prize",
              color: "bg-purple-50 text-purple-600",
            },
          ].map((opp) => (
            <div
              key={opp.title}
              className="card-soft group p-6 transition-all duration-300 hover:shadow-elevated hover:-translate-y-1"
            >
              <div className="flex items-start justify-between">
                <div
                  className={`grid size-11 place-items-center rounded-lg ${opp.color} transition-transform duration-300 group-hover:scale-110`}
                >
                  <opp.icon className="size-5" />
                </div>
                <Pill tone="gold">{opp.type}</Pill>
              </div>
              <h3 className="mt-4 font-display font-semibold text-navy">
                {opp.title}
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                by {opp.org}
              </p>
              <div className="mt-4 flex items-center justify-between text-xs">
                <span className="font-medium text-navy">{opp.amount}</span>
                <span className="text-muted-foreground">
                  Deadline: {opp.deadline}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link to="/opportunities">
            <Button
              variant="outline"
              className="border-navy/20 text-navy hover:bg-navy/5"
            >
              View all opportunities
              <ArrowRight className="ml-1.5 size-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* ═══════════════════ SUCCESS STORIES ═══════════════════ */}
      <section className="border-y border-border bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-24 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <Pill>
                <Heart className="mr-1 size-3" />
                Success stories
              </Pill>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-navy md:text-4xl">
                Built by young founders, scaled with YERH.
              </h2>
            </div>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              {
                n: "Mavuno Pure",
                q: "We went from a kitchen experiment to 800 retail outlets in 18 months. YERH's marketplace gave us our first real visibility.",
                a: "Achieng O.",
                role: "Founder",
                metric: "800 retail outlets",
                sector: "Agriculture",
              },
              {
                n: "Pesa Labs",
                q: "The mentorship and demo days got us our first institutional cheque. Our mentor literally walked us through the pitch deck.",
                a: "Brian K.",
                role: "CEO",
                metric: "KES 5M first funding",
                sector: "FinTech",
              },
              {
                n: "Mwendo Bikes",
                q: "We learnt manufacturing economics inside the lab. It changed our business model and now we're profitable.",
                a: "Faith N.",
                role: "COO",
                metric: "12 team members",
                sector: "Manufacturing",
              },
            ].map((s) => (
              <article
                key={s.n}
                className="card-soft group relative overflow-hidden p-7 transition-all duration-300 hover:shadow-elevated hover:-translate-y-1"
              >
                {/* Decorative quote mark */}
                <div className="absolute -right-2 -top-4 font-display text-[80px] font-bold text-gold/8 select-none">
                  "
                </div>

                <div className="flex items-center gap-2">
                  <Pill tone="gold">{s.sector}</Pill>
                </div>

                <p className="mt-4 font-display text-navy leading-relaxed">
                  "{s.q}"
                </p>

                <div className="mt-6 flex items-center justify-between border-t border-border pt-4">
                  <div>
                    <div className="font-display font-semibold text-navy text-sm">
                      {s.a}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {s.role}, {s.n}
                    </div>
                  </div>
                  <div className="rounded-full bg-gold/10 px-2.5 py-1 text-xs font-medium text-gold-foreground">
                    {s.metric}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════ EVENTS PREVIEW ═══════════════════ */}
      <section className="mx-auto max-w-7xl px-4 py-24 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <Pill tone="gold">
              <Calendar className="mr-1 size-3" />
              Bootcamps &amp; Events
            </Pill>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-navy md:text-4xl">
              Learn, pitch and connect — live.
            </h2>
          </div>
          <Link
            to="/events"
            className="group flex items-center gap-1 text-sm font-medium text-navy hover:text-gold transition-colors"
          >
            View all events
            <ChevronRight className="size-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {[
            {
              name: "Founders Bootcamp — Cohort 7",
              type: "Bootcamp",
              date: "Jun 24 – Jul 19, 2026",
              location: "Nairobi + Online",
              spots: "13 spots left",
              typeColor: "bg-rose-100 text-rose-700",
            },
            {
              name: "Innovation Summit 2026",
              type: "Summit",
              date: "Aug 14, 2026",
              location: "KICC, Nairobi",
              spots: "460 spots left",
              typeColor: "bg-blue-100 text-blue-700",
            },
            {
              name: "Demo Day — Spring Cohort",
              type: "Demo Day",
              date: "Jul 5, 2026",
              location: "Online",
              spots: "188 spots left",
              typeColor: "bg-emerald-100 text-emerald-700",
            },
          ].map((e) => (
            <div
              key={e.name}
              className="card-soft group p-6 transition-all duration-300 hover:shadow-elevated hover:-translate-y-1"
            >
              <div className="flex items-start justify-between gap-2">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${e.typeColor}`}
                >
                  {e.type}
                </span>
                <span className="text-xs text-muted-foreground">
                  {e.spots}
                </span>
              </div>
              <h3 className="mt-3 font-display font-semibold text-navy">
                {e.name}
              </h3>
              <div className="mt-3 space-y-1.5 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Calendar className="size-3.5" />
                  {e.date}
                </div>
                <div className="flex items-center gap-2">
                  <Globe className="size-3.5" />
                  {e.location}
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="mt-4 w-full border-navy/20 text-navy hover:bg-navy hover:text-navy-foreground transition-colors"
              >
                Register now
              </Button>
            </div>
          ))}
        </div>
      </section>

      {/* ═══════════════════ RESOURCES TEASER ═══════════════════ */}
      <section className="border-t border-border bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-24 lg:px-8">
          <div className="grid gap-14 lg:grid-cols-2">
            <div>
              <Pill>
                <FileText className="mr-1 size-3" />
                Resource Library
              </Pill>
              <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-navy md:text-4xl">
                Tools, templates &amp; guides for every stage.
              </h2>
              <p className="mt-4 text-muted-foreground leading-relaxed">
                Access curated entrepreneurship resources — from lean
                canvas templates to investor-ready pitch decks.
              </p>
              <Link to="/resources" className="mt-6 inline-block">
                <Button className="bg-navy text-navy-foreground hover:bg-navy/90">
                  Explore resources
                  <ArrowRight className="ml-1.5 size-4" />
                </Button>
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {[
                {
                  icon: FileText,
                  t: "Lean Canvas Template",
                  type: "Template",
                  level: "Beginner",
                },
                {
                  icon: BarChart3,
                  t: "Investor-Ready Pitch Deck",
                  type: "Pitch Deck",
                  level: "Intermediate",
                },
                {
                  icon: BookOpen,
                  t: "Grant Funding Guide 2026",
                  type: "Guide",
                  level: "Beginner",
                },
                {
                  icon: Shield,
                  t: "No-Code MVP Toolkit",
                  type: "Tool",
                  level: "Beginner",
                },
              ].map(({ icon: Icon, t, type, level }) => (
                <div
                  key={t}
                  className="card-soft group flex items-start gap-3 p-4 transition-all duration-300 hover:shadow-elevated hover:-translate-y-0.5"
                >
                  <div className="grid size-9 shrink-0 place-items-center rounded-lg bg-gold/10 text-gold-foreground transition-transform duration-300 group-hover:scale-110">
                    <Icon className="size-4" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-navy">
                      {t}
                    </div>
                    <div className="mt-0.5 text-xs text-muted-foreground">
                      {type} · {level}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════ PARTNERS ═══════════════════ */}
      <section id="partners" className="mx-auto max-w-7xl px-4 py-24 lg:px-8">
        <div className="text-center">
          <Pill>
            <Building2 className="mr-1 size-3" />
            Partners
          </Pill>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-navy md:text-4xl">
            Backed by institutions building Africa's future.
          </h2>
        </div>
        <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {[
            "KCA University",
            "Ministry of ICT",
            "USIU",
            "Strathmore",
            "KCB Foundation",
            "UN Habitat",
          ].map((p) => (
            <div
              key={p}
              className="card-soft group grid h-24 place-items-center text-center text-sm font-medium text-muted-foreground transition-all duration-300 hover:shadow-elevated hover:border-gold/30 hover:text-navy"
            >
              {p}
            </div>
          ))}
        </div>
      </section>

      {/* ═══════════════════ CTA ═══════════════════ */}
      <section className="relative overflow-hidden bg-gradient-to-br from-navy via-navy to-[oklch(0.18_0.07_264)] text-navy-foreground">
        {/* Decorative orbs */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -top-20 -right-20 size-[300px] rounded-full bg-gold/10 blur-[80px]" />
          <div className="absolute -bottom-20 -left-20 size-[300px] rounded-full bg-gold/5 blur-[80px]" />
        </div>

        <div className="relative mx-auto max-w-5xl px-4 py-24 text-center lg:px-8">
          <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-gold/15 text-gold">
            <Sparkles className="size-7" />
          </div>
          <h2 className="mt-6 font-display text-3xl font-bold md:text-5xl">
            Your enterprise. Our ecosystem.
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-navy-foreground/75 text-lg">
            Join thousands of young entrepreneurs learning, building
            and trading on YERH. The next generation of African
            founders starts here.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Link to="/register">
              <Button
                size="lg"
                className="bg-gold text-gold-foreground hover:bg-gold/90 shadow-elevated transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5"
              >
                Create free account
                <ArrowRight className="ml-1.5 size-4" />
              </Button>
            </Link>
            <Link to="/courses">
              <Button
                size="lg"
                variant="outline"
                className="border-white/20 bg-white/5 text-navy-foreground hover:bg-white/10 transition-all duration-300"
              >
                Explore courses
              </Button>
            </Link>
          </div>

          {/* Bottom stat chips */}
          <div className="mt-12 flex flex-wrap justify-center gap-4">
            {[
              { icon: GraduationCap, text: "7 courses live" },
              { icon: Users, text: "240+ mentors" },
              { icon: ShoppingBag, text: "50+ products listed" },
              { icon: Calendar, text: "5 upcoming events" },
            ].map(({ icon: Icon, text }) => (
              <div
                key={text}
                className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-medium text-navy-foreground/80 backdrop-blur"
              >
                <Icon className="size-3.5 text-gold" />
                {text}
              </div>
            ))}
          </div>
        </div>
      </section>

      <PublicFooter />

      {/* Float animation keyframes */}
      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
      `}</style>
    </div>
  );
}
