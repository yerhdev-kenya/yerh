import { Link } from "react-router-dom";
import { AppShell } from "@/components/yerh/AppShell";
import { StatCard, SectionTitle, Pill, Progress } from "@/components/yerh/ui-bits";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/app/auth-context";
import { COURSES, PROJECTS, EVENTS, JOURNEY_STAGES, MENTORS } from "@/app/mock-data";
import {
  FolderKanban,
  GraduationCap,
  ShoppingBag,
  Users,
  CalendarDays,
  Sparkles,
  ArrowRight,
  Banknote,
} from "lucide-react";

export default function EntrepreneurDashboard() {
  const { user } = useAuth();
  const currentStageIdx = 2; // Validation

  return (
    <AppShell
      title={`Welcome back, ${user?.name?.split(" ")[0] ?? "founder"}.`}
      subtitle="Here's what's happening in your hub today."
      actions={
        <Link to="/projects">
          <Button size="sm" className="bg-navy text-navy-foreground hover:bg-navy/90">
            New project
          </Button>
        </Link>
      }
    >
      {/* Profile completion */}
      <div className="card-soft mb-6 flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="flex items-center gap-4">
          <div className="grid size-12 place-items-center rounded-full bg-gold/15 font-display text-lg font-bold text-navy">
            {user?.name?.charAt(0) ?? "Y"}
          </div>
          <div>
            <div className="text-sm font-medium text-navy">Complete your profile</div>
            <div className="text-xs text-muted-foreground">
              A complete profile gets 4x more mentor matches.
            </div>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="w-48">
            <Progress value={72} tone="gold" />
          </div>
          <div className="text-sm font-semibold text-navy">72%</div>
        </div>
      </div>

      {/* Overview cards */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
        <StatCard
          label="Active projects"
          value={PROJECTS.length}
          icon={<FolderKanban className="size-5" />}
          accent
        />
        <StatCard
          label="Completed courses"
          value={2}
          hint="of 5 enrolled"
          icon={<GraduationCap className="size-5" />}
        />
        <StatCard
          label="Marketplace listings"
          value={3}
          icon={<ShoppingBag className="size-5" />}
        />
        <StatCard
          label="Mentor sessions"
          value={7}
          hint="2 upcoming"
          icon={<Users className="size-5" />}
        />
        <StatCard label="Events joined" value={4} icon={<CalendarDays className="size-5" />} />
      </div>

      {/* Journey */}
      <section className="mt-8">
        <SectionTitle
          title="Your entrepreneurial journey"
          subtitle="Track your stage from idea to scale."
        />
        <div className="card-soft p-6">
          <div className="relative grid grid-cols-5 gap-3">
            {JOURNEY_STAGES.map((s, i) => {
              const done = i < currentStageIdx;
              const here = i === currentStageIdx;
              return (
                <div key={s} className="text-center">
                  <div
                    className={`mx-auto grid size-10 place-items-center rounded-full font-bold transition ${
                      here
                        ? "bg-gold text-gold-foreground ring-4 ring-gold/30"
                        : done
                          ? "bg-navy text-navy-foreground"
                          : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {i + 1}
                  </div>
                  <div
                    className={`mt-2 text-sm ${here ? "font-semibold text-navy" : done ? "text-navy" : "text-muted-foreground"}`}
                  >
                    {s}
                  </div>
                </div>
              );
            })}
            <div className="absolute left-5 right-5 top-5 -z-10 h-0.5 bg-muted" />
          </div>
          <div className="mt-6 rounded-md bg-accent/40 p-4 text-sm text-navy">
            <Sparkles className="mr-2 inline size-4 text-gold" />
            You're in <b>Validation</b>. Next: complete 5 customer interviews and publish your
            landing page.
          </div>
        </div>
      </section>

      {/* Two col */}
      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <SectionTitle
            title="Active projects"
            action={
              <Link to="/projects" className="text-sm text-navy hover:underline">
                View all →
              </Link>
            }
          />
          <div className="space-y-3">
            {PROJECTS.map((p) => (
              <Link
                to={`/projects/${p.id}`}
                key={p.id}
                className="card-soft block p-5 transition hover:shadow-elevated"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-display text-lg font-semibold text-navy">{p.name}</h3>
                      <Pill tone="gold">{p.stage}</Pill>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">{p.description}</p>
                  </div>
                  <div className="text-right text-xs text-muted-foreground">
                    Updated {p.updatedAt}
                  </div>
                </div>
                <div className="mt-4 flex items-center gap-3">
                  <div className="flex-1">
                    <Progress value={p.progress} />
                  </div>
                  <div className="text-sm font-medium text-navy">{p.progress}%</div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div>
          <SectionTitle title="Opportunity feed" />
          <div className="space-y-3">
            <Feed
              icon={<GraduationCap className="size-4" />}
              tag="New course"
              title="Digital Marketing Playbook"
              body="Cohort starts Jun 22 · 4 weeks"
              to="/courses/c4"
            />
            <Feed
              icon={<Banknote className="size-4" />}
              tag="Funding"
              title="GreenTech Africa Grant"
              body="Up to $5,000 for climate-tech founders."
            />
            <Feed
              icon={<CalendarDays className="size-4" />}
              tag="Event"
              title="Innovation Summit 2026"
              body="Aug 14 · KICC, Nairobi"
              to="/events"
            />
            <Feed
              icon={<Users className="size-4" />}
              tag="Mentorship"
              title="3 mentors match your goals"
              body={MENTORS.slice(0, 3)
                .map((m) => m.name)
                .join(", ")}
              to="/mentorship"
            />
          </div>
        </div>
      </div>

      {/* Suggested courses */}
      <section className="mt-10">
        <SectionTitle
          title="Continue learning"
          action={
            <Link to="/courses" className="text-sm text-navy hover:underline">
              All courses →
            </Link>
          }
        />
        <div className="grid gap-4 md:grid-cols-3">
          {COURSES.filter((c) => c.progress)
            .slice(0, 3)
            .map((c) => (
              <Link to={`/courses/${c.id}`} key={c.id} className="card-soft overflow-hidden">
                <div className="aspect-[16/9] bg-gradient-to-br from-navy to-[oklch(0.32_0.08_264)]" />
                <div className="p-5">
                  <div className="text-xs text-gold">{c.category}</div>
                  <div className="mt-1 font-display font-semibold text-navy">{c.title}</div>
                  <div className="mt-4 flex items-center gap-3">
                    <div className="flex-1">
                      <Progress value={c.progress!} tone="gold" />
                    </div>
                    <span className="text-xs font-medium text-navy">{c.progress}%</span>
                  </div>
                </div>
              </Link>
            ))}
        </div>
      </section>
    </AppShell>
  );
}

function Feed({
  icon,
  tag,
  title,
  body,
  to,
}: {
  icon: React.ReactNode;
  tag: string;
  title: string;
  body: string;
  to?: string;
}) {
  const inner = (
    <div className="card-soft p-4 transition hover:border-navy/30">
      <div className="flex items-start gap-3">
        <div className="grid size-8 shrink-0 place-items-center rounded-md bg-gold/15 text-gold-foreground">
          {icon}
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-[10px] font-semibold uppercase tracking-widest text-gold">{tag}</div>
          <div className="truncate text-sm font-semibold text-navy">{title}</div>
          <div className="truncate text-xs text-muted-foreground">{body}</div>
        </div>
        {to && <ArrowRight className="size-4 shrink-0 text-muted-foreground" />}
      </div>
    </div>
  );
  return to ? <Link to={to}>{inner}</Link> : inner;
}
