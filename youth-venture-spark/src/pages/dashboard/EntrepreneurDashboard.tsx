import { Link } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import {
  StatCard,
  SectionTitle,
  Pill,
  Progress,
  EmptyHint,
  NextActionsCard,
  type NextAction,
} from "@/components/shared";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/app/auth-context";
import { useMyVentures } from "@/hooks/useMarketplace";
import { useCourses, useMyEnrollments } from "@/hooks/useCourses";
import { useMyEventRegistrations } from "@/hooks/useEvents";
import { useMyMentorshipMatches, useMentors } from "@/hooks/useMentorship";
import { useOpportunities } from "@/hooks/useComplementors";
import { STAGE_GUIDANCE, type VentureStage } from "@/config/stage-guidance";
import {
  FolderKanban,
  GraduationCap,
  Users,
  CalendarDays,
  ArrowRight,
  Banknote,
  UserCircle,
  Target,
  AlertCircle,
} from "lucide-react";

export default function EntrepreneurDashboard() {
  const { user } = useAuth();
  const { data: ventures = [] } = useMyVentures();
  const { data: enrollments = [] } = useMyEnrollments();
  const { data: courses = [] } = useCourses();
  const { data: eventRegs = [] } = useMyEventRegistrations();
  const { data: matches = [] } = useMyMentorshipMatches();
  const { data: opportunities = [] } = useOpportunities({});
  const { data: mentors = [] } = useMentors();

  const completedCourses = enrollments.filter((e) => e.status === "completed").length;
  const inProgressCourses = enrollments.filter((e) => e.status !== "completed");
  const firstName = (user?.profile.full_name || user?.email || "founder").split(" ")[0];
  const profileFields = [
    user?.profile.phone,
    user?.profile.gender,
    user?.profile.county_location,
    user?.profile.institution_status,
  ];
  const profileCompleteness = Math.round(
    ((profileFields.filter(Boolean).length + 1) / (profileFields.length + 1)) * 100,
  );
  const activeIncubationMatch = matches.find(
    (m) => m.pathway === "virtual_incubation" && m.status === "active",
  );
  const incubationNeedsInfo = matches.find(
    (m) => m.pathway === "virtual_incubation" && m.status === "needs_more_info",
  );
  const approvedVenture = ventures.find((v) => v.approval_status === "approved");
  // Guidance follows whichever venture the founder actually has, approved or
  // not — a founder with a pending venture still benefits from knowing what
  // to focus on at their stage while they wait.
  const primaryVenture = approvedVenture ?? ventures[0];
  const stageGuidance = primaryVenture
    ? STAGE_GUIDANCE[primaryVenture.stage as VentureStage]
    : undefined;
  const stageCourses = primaryVenture
    ? courses
        .filter((course) => course.recommended_stage?.includes(primaryVenture.stage))
        .slice(0, 2)
    : [];

  const nextActions = [
    profileCompleteness < 100 && {
      key: "profile",
      icon: <UserCircle className="size-5" />,
      title: "Complete your profile",
      description: `${profileCompleteness}% done — a complete profile gets more mentor matches.`,
      to: "/profile",
    },
    inProgressCourses[0] && {
      key: "course",
      icon: <GraduationCap className="size-5" />,
      title: `Continue "${inProgressCourses[0].courses.title}"`,
      description: `${inProgressCourses[0].progress_percentage}% complete`,
      to: `/courses/${inProgressCourses[0].courses.id}`,
    },
    incubationNeedsInfo && {
      key: "incubation-info",
      icon: <AlertCircle className="size-5" />,
      title: "Incubation application needs more information",
      description:
        incubationNeedsInfo.admin_notes ||
        "The incubation team is waiting on more details from you before deciding.",
      to: "/mentorship",
    },
    matches.length === 0 &&
      mentors.length > 0 && {
        key: "mentor",
        icon: <Users className="size-5" />,
        title: "Request a mentor",
        description: `${mentors.length} approved mentor${mentors.length === 1 ? "" : "s"} ready to help.`,
        to: "/mentorship",
      },
    ventures.length === 0 && {
      key: "venture",
      icon: <FolderKanban className="size-5" />,
      title: "List your venture",
      description: "Unlock mentorship and the incubation pathway.",
      to: "/dashboard/marketplace",
    },
    activeIncubationMatch &&
      approvedVenture && {
        key: "milestone",
        icon: <Target className="size-5" />,
        title: "Submit your next milestone",
        description: "Keep your incubation pathway moving — your mentor reviews each submission.",
        to: `/projects/${approvedVenture.id}`,
      },
  ].filter(Boolean) as NextAction[];

  return (
    <AppShell
      title={`Welcome back, ${firstName}.`}
      subtitle="Here's what's happening in your hub today."
      actions={
        <Link to="/dashboard/marketplace">
          <Button size="sm" className="bg-navy text-navy-foreground hover:bg-navy/90">
            List a venture
          </Button>
        </Link>
      }
    >
      <NextActionsCard actions={nextActions} />

      {stageGuidance && (
        <div className="card-soft mb-8 p-5">
          <div className="flex flex-wrap items-center gap-2">
            <Pill tone="gold">{stageGuidance.label} stage</Pill>
            <span className="text-xs text-muted-foreground">
              Based on {primaryVenture!.business_name}
            </span>
          </div>
          <p className="mt-3 text-sm text-navy">{stageGuidance.focus}</p>
          <ul className="mt-3 space-y-1.5">
            {stageGuidance.suggestions.map((s) => (
              <li key={s} className="flex items-start gap-2 text-sm text-muted-foreground">
                <Target className="mt-0.5 size-3.5 shrink-0 text-gold" />
                {s}
              </li>
            ))}
          </ul>
          {stageCourses.length > 0 && (
            <div className="mt-4 border-t border-border pt-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Courses for this stage
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {stageCourses.map((course) => (
                  <Link
                    key={course.id}
                    to={`/courses/${course.id}`}
                    className="inline-flex items-center gap-1 rounded-full border border-gold/50 bg-gold/10 px-3 py-1.5 text-xs font-semibold text-navy hover:bg-gold/20"
                  >
                    {course.title}
                    <ArrowRight className="size-3" />
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
        <StatCard
          label="My ventures"
          value={ventures.length}
          icon={<FolderKanban className="size-5" />}
          accent
        />
        <StatCard
          label="Completed courses"
          value={completedCourses}
          hint={`of ${enrollments.length} enrolled`}
          icon={<GraduationCap className="size-5" />}
        />
        <StatCard
          label="Mentorship matches"
          value={matches.length}
          icon={<Users className="size-5" />}
        />
        <StatCard
          label="Events registered"
          value={eventRegs.length}
          icon={<CalendarDays className="size-5" />}
        />
        <StatCard
          label="Open opportunities"
          value={opportunities.length}
          icon={<Banknote className="size-5" />}
        />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <SectionTitle
            title="My ventures"
            action={
              <Link to="/projects" className="text-sm text-navy hover:underline">
                View all →
              </Link>
            }
          />
          {ventures.length === 0 ? (
            <EmptyHint>
              You haven't listed a venture yet.{" "}
              <Link to="/dashboard/marketplace" className="text-gold underline">
                Create one
              </Link>{" "}
              to unlock mentorship and the incubation pathway.
            </EmptyHint>
          ) : (
            <div className="space-y-3">
              {ventures.map((v) => (
                <Link
                  to={`/projects/${v.id}`}
                  key={v.id}
                  className="card-soft block p-5 transition hover:shadow-elevated"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-display text-lg font-semibold text-navy">
                          {v.business_name}
                        </h3>
                        <Pill tone="gold">{v.stage}</Pill>
                        <Pill>{v.approval_status}</Pill>
                      </div>
                      <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                        {v.description}
                      </p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div>
          <SectionTitle title="Opportunity feed" />
          <div className="space-y-3">
            {inProgressCourses[0] && (
              <Feed
                icon={<GraduationCap className="size-4" />}
                tag="Continue learning"
                title={inProgressCourses[0].courses.title}
                body={`${inProgressCourses[0].progress_percentage}% complete`}
                to={`/courses/${inProgressCourses[0].courses.id}`}
              />
            )}
            {opportunities[0] && (
              <Feed
                icon={<Banknote className="size-4" />}
                tag="Opportunity"
                title={opportunities[0].title}
                body={opportunities[0].complementor_profiles.organization_name}
                to="/opportunities"
              />
            )}
            {mentors.length > 0 && (
              <Feed
                icon={<Users className="size-4" />}
                tag="Mentorship"
                title={`${mentors.length} approved mentor${mentors.length === 1 ? "" : "s"} available`}
                body={mentors
                  .slice(0, 3)
                  .map((m) => m.profiles.full_name)
                  .join(", ")}
                to="/mentorship"
              />
            )}
            {!inProgressCourses[0] && !opportunities[0] && mentors.length === 0 && (
              <EmptyHint>Nothing new to show yet — check back soon.</EmptyHint>
            )}
          </div>
        </div>
      </div>

      {inProgressCourses.length > 0 && (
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
            {inProgressCourses.slice(0, 3).map((e) => (
              <Link
                to={`/courses/${e.courses.id}`}
                key={e.id}
                className="card-soft overflow-hidden"
              >
                <div className="aspect-video bg-linear-to-br from-navy to-[#17294a]" />
                <div className="p-5">
                  <div className="mt-1 font-display font-semibold text-navy">{e.courses.title}</div>
                  <div className="mt-4 flex items-center gap-3">
                    <div className="flex-1">
                      <Progress value={e.progress_percentage} tone="gold" />
                    </div>
                    <span className="text-xs font-medium text-navy">{e.progress_percentage}%</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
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
