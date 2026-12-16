import { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  BreadcrumbLink,
} from "@/components/ui/breadcrumb";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Pill, EmptyHint, SectionTitle } from "@/components/shared";
import { useAuth } from "@/app/auth-context";
import { useMentorshipMatch } from "@/hooks/useMentorship";
import {
  Calendar,
  Target,
  FileText,
  CheckCircle2,
  User,
  Building2,
  Video,
  Flag,
  Rocket,
  ArrowLeft,
  Clock,
  Briefcase,
  UserMinus,
  Sparkles,
} from "lucide-react";
import {
  GoalsSection,
  SessionsSection,
  DocumentsSection,
  EscalationSection,
  DemoDaysSection,
  MenteeDropSection,
} from "@/components/mentorship/MentorshipWorkspace";
import { MentorDeliverablesReview } from "@/components/mentorship/MentorDeliverablesReview";

export default function MentorshipWorkspacePage() {
  const { matchId } = useParams<{ matchId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: match, isLoading } = useMentorshipMatch(matchId);
  const [activeTab, setActiveTab] = useState<string>("overview");

  if (isLoading) {
    return (
      <AppShell>
        <div className="space-y-6 animate-pulse py-8">
          <div className="h-6 w-48 bg-slate-200 rounded" />
          <div className="h-32 bg-slate-100 rounded-2xl" />
          <div className="h-64 bg-slate-100 rounded-2xl" />
        </div>
      </AppShell>
    );
  }

  if (!match) {
    return (
      <AppShell>
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-xs space-y-4 my-8">
          <div className="grid size-12 place-items-center rounded-full bg-slate-100 text-slate-500 mx-auto">
            <User className="size-6" />
          </div>
          <h2 className="text-xl font-bold font-display text-navy">
            Mentorship Workspace Not Found
          </h2>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            We couldn't locate this mentorship match. It may have been archived or reassigned.
          </p>
          <Button onClick={() => navigate(-1)} variant="outline">
            <ArrowLeft className="size-4 mr-2" /> Go Back
          </Button>
        </div>
      </AppShell>
    );
  }

  const isMentor = match.mentor_id === user?.id;
  const partner = isMentor ? match.mentee : match.mentor;
  const isIncubation = match.pathway === "virtual_incubation";

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Breadcrumb Navigation */}
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to={isMentor ? "/mentor" : "/dashboard"}>
                  {isMentor ? "Mentor Dashboard" : "Dashboard"}
                </Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to="/mentorship">Mentorship</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Workspace with {partner?.full_name ?? "Partner"}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        {/* Full-width Workspace Hero Banner */}
        <div className="rounded-2xl border border-border bg-white shadow-2xs overflow-hidden">
          <div className="bg-navy p-6 text-white flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-start sm:items-center gap-4">
              <div className="grid size-16 shrink-0 place-items-center rounded-2xl bg-white/10 text-white font-display text-2xl font-bold border border-white/20 shadow-xs">
                {partner?.full_name ? partner.full_name.charAt(0) : "M"}
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h1 className="font-display text-2xl font-bold tracking-tight">
                    {partner?.full_name ?? "Partner"}
                  </h1>
                  <Pill
                    tone={isMentor ? "navy" : "gold"}
                    className="text-xs py-0.5 px-2.5 font-semibold"
                  >
                    {isMentor ? "Mentee / Founder" : "Your Mentor"}
                  </Pill>
                  <Pill
                    tone={
                      match.status === "active"
                        ? "success"
                        : match.status === "completed"
                          ? "navy"
                          : "warning"
                    }
                    className="text-xs py-0.5 px-2.5 uppercase font-bold tracking-wider"
                  >
                    {match.status}
                  </Pill>
                </div>

                <div className="flex items-center gap-3 text-sm text-white/80 flex-wrap pt-0.5">
                  <span className="flex items-center gap-1.5">
                    <Rocket className="size-4 text-gold" />
                    {isIncubation ? "Virtual Incubation Pathway" : "Career Growth Mentorship"}
                  </span>
                  {match.ventures?.business_name && (
                    <>
                      <span className="text-white/40">·</span>
                      <span className="flex items-center gap-1.5">
                        <Building2 className="size-4 text-white/70" />
                        Venture: <strong>{match.ventures.business_name}</strong>
                      </span>
                    </>
                  )}
                  {(match.ventures as any)?.sector && (
                    <>
                      <span className="text-white/40">·</span>
                      <span className="text-white/70">{(match.ventures as any).sector}</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 self-start md:self-center shrink-0">
              <Button
                variant="outline"
                size="sm"
                className="bg-white/10 hover:bg-white/20 text-white border-white/30 text-xs"
                onClick={() => navigate(isMentor ? "/mentor" : "/mentorship")}
              >
                <ArrowLeft className="size-3.5 mr-1.5" />
                {isMentor ? "Mentor Hub" : "Directory"}
              </Button>
            </div>
          </div>
        </div>

        {/* Workspace Navigation Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="flex w-full bg-slate-100 p-1 rounded-xl h-auto overflow-x-auto no-scrollbar gap-1 border border-slate-200">
            <TabsTrigger
              value="overview"
              className="flex-1 py-2.5 text-xs font-semibold rounded-lg data-[state=active]:bg-white data-[state=active]:text-navy data-[state=active]:shadow-xs transition-all flex items-center justify-center gap-2"
            >
              <Target className="size-4" />
              <span>Overview & Goals</span>
            </TabsTrigger>

            {isIncubation && (
              <TabsTrigger
                value="deliverables"
                className="flex-1 py-2.5 text-xs font-semibold rounded-lg data-[state=active]:bg-white data-[state=active]:text-navy data-[state=active]:shadow-xs transition-all flex items-center justify-center gap-2"
              >
                <Rocket className="size-4 text-gold" />
                <span>Milestone Deliverables</span>
              </TabsTrigger>
            )}

            <TabsTrigger
              value="sessions"
              className="flex-1 py-2.5 text-xs font-semibold rounded-lg data-[state=active]:bg-white data-[state=active]:text-navy data-[state=active]:shadow-xs transition-all flex items-center justify-center gap-2"
            >
              <Calendar className="size-4" />
              <span>Sessions & Meetings</span>
            </TabsTrigger>

            <TabsTrigger
              value="documents"
              className="flex-1 py-2.5 text-xs font-semibold rounded-lg data-[state=active]:bg-white data-[state=active]:text-navy data-[state=active]:shadow-xs transition-all flex items-center justify-center gap-2"
            >
              <FileText className="size-4" />
              <span>Shared Documents</span>
            </TabsTrigger>

            {isMentor && (
              <TabsTrigger
                value="demodays"
                className="flex-1 py-2.5 text-xs font-semibold rounded-lg data-[state=active]:bg-white data-[state=active]:text-navy data-[state=active]:shadow-xs transition-all flex items-center justify-center gap-2"
              >
                <Video className="size-4" />
                <span>Demo Days</span>
              </TabsTrigger>
            )}

            <TabsTrigger
              value="support"
              className="flex-1 py-2.5 text-xs font-semibold rounded-lg data-[state=active]:bg-white data-[state=active]:text-navy data-[state=active]:shadow-xs transition-all flex items-center justify-center gap-2"
            >
              <Flag className="size-4" />
              <span>Support & Notes</span>
            </TabsTrigger>
          </TabsList>

          {/* TAB 1: Overview & Goals */}
          <TabsContent value="overview" className="space-y-6 focus:outline-none">
            <div className="grid gap-6 lg:grid-cols-3">
              <div className="lg:col-span-2 space-y-6">
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h3 className="text-base font-bold font-display text-navy flex items-center gap-2">
                      <Target className="size-5 text-gold" />
                      Shared Mentorship Goals
                    </h3>
                    <span className="text-xs text-muted-foreground">Collaborative workspace</span>
                  </div>
                  <GoalsSection match={match} />
                </div>

                {isIncubation && (
                  <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                      <h3 className="text-base font-bold font-display text-navy flex items-center gap-2">
                        <Rocket className="size-5 text-gold" />
                        Incubation Milestones
                      </h3>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-xs text-navy"
                        onClick={() => setActiveTab("deliverables")}
                      >
                        Open Deliverables Review →
                      </Button>
                    </div>
                    {isMentor ? (
                      <MentorDeliverablesReview
                        matchId={match.id}
                        compact={true}
                        title="Venture Deliverables"
                        subtitle="Review deliverables submitted by this founder."
                      />
                    ) : (
                      <div className="space-y-3">
                        <p className="text-xs text-muted-foreground">
                          Track, complete, and submit your 8 incubation milestones. Your mentor
                          reviews each deliverable and provides guidance.
                        </p>
                        <Button asChild size="sm" className="bg-navy text-white hover:bg-navy/90">
                          <Link to="/incubation">Go to Incubation Milestones</Link>
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Sidebar Quick Actions & Info */}
              <div className="space-y-6">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Mentorship Summary
                  </h4>
                  <div className="space-y-3 text-xs">
                    <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
                      <span className="text-muted-foreground">Pathway:</span>
                      <span className="font-semibold text-navy">
                        {isIncubation ? "Virtual Incubation" : "Career Growth"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
                      <span className="text-muted-foreground">Status:</span>
                      <Pill tone={match.status === "active" ? "success" : "gold"}>
                        {match.status}
                      </Pill>
                    </div>
                    {match.ventures?.business_name && (
                      <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
                        <span className="text-muted-foreground">Venture:</span>
                        <span className="font-semibold text-navy truncate max-w-[150px]">
                          {match.ventures.business_name}
                        </span>
                      </div>
                    )}
                    <div className="flex items-center justify-between py-1.5">
                      <span className="text-muted-foreground">Initiated:</span>
                      <span className="text-slate-600">
                        {new Date(match.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>

                {!isMentor && (match.status === "active" || match.status === "assigned") && (
                  <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
                    <MenteeDropSection
                      match={match}
                      onCloseWorkspace={() => navigate("/mentorship")}
                    />
                  </div>
                )}
              </div>
            </div>
          </TabsContent>

          {/* TAB 2: Deliverables & Milestones */}
          {isIncubation && (
            <TabsContent value="deliverables" className="space-y-6 focus:outline-none">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
                {isMentor ? (
                  <MentorDeliverablesReview
                    matchId={match.id}
                    title="Venture Incubation Deliverables"
                    subtitle={`Review and validate milestone deliverables submitted by ${partner?.full_name || "the founder"}.`}
                  />
                ) : (
                  <div className="space-y-4">
                    <SectionTitle
                      title="Your Incubation Deliverables"
                      subtitle="Submit required milestone outputs for your mentor to inspect and approve."
                    />
                    <div className="p-6 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                      <div className="font-semibold text-navy text-sm">
                        Full Incubation Pathway Access
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Access your step-by-step incubation pathway, upload deliverables, and view
                        feedback from your mentor.
                      </p>
                      <Button asChild className="bg-navy text-white hover:bg-navy/90 text-xs">
                        <Link to="/incubation">
                          <Rocket className="size-4 mr-1.5 text-gold" />
                          Open Incubation Journey
                        </Link>
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </TabsContent>
          )}

          {/* TAB 3: Sessions & Meetings */}
          <TabsContent value="sessions" className="space-y-6 focus:outline-none">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-4">
              <SectionTitle
                title="Mentorship Sessions & Meetings"
                subtitle="Schedule 1-on-1 calls, video catch-ups, and track session action items."
              />
              <SessionsSection match={match} />
            </div>
          </TabsContent>

          {/* TAB 4: Shared Documents */}
          <TabsContent value="documents" className="space-y-6 focus:outline-none">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-4">
              <SectionTitle
                title="Shared Documents & Assets"
                subtitle="Exchange pitch decks, templates, feedback docs, and reading materials."
              />
              <DocumentsSection matchId={match.id} />
            </div>
          </TabsContent>

          {/* TAB 5: Demo Days */}
          {isMentor && (
            <TabsContent value="demodays" className="space-y-6 focus:outline-none">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-4">
                <SectionTitle
                  title="Demo Days & Certificate Verification"
                  subtitle="Organize and schedule formal Demo Days for completed courses and milestones."
                />
                <DemoDaysSection match={match} />
              </div>
            </TabsContent>
          )}

          {/* TAB 6: Support & Escalation */}
          <TabsContent value="support" className="space-y-6 focus:outline-none">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-6">
              <SectionTitle
                title="Support & Feedback Channel"
                subtitle="Contact the incubation operations team or raise issues with this mentorship."
              />
              {isMentor ? (
                <EscalationSection matchId={match.id} />
              ) : (
                <div className="space-y-4">
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs space-y-2">
                    <span className="font-semibold text-navy">Need help with your mentorship?</span>
                    <p className="text-muted-foreground leading-relaxed">
                      If you're experiencing scheduling issues or feel this mentor isn't the right
                      fit for your venture, you can change your mentor or contact platform support.
                    </p>
                  </div>
                  <MenteeDropSection
                    match={match}
                    onCloseWorkspace={() => navigate("/mentorship")}
                  />
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </AppShell>
  );
}
