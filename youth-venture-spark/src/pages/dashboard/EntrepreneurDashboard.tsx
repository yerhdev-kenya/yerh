import { useState, useEffect } from "react";
import { supabase } from "@/lib/client";
import { PaymentModal } from "@/components/shared";
import { Link, useNavigate } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb";
import { useQuery } from "@tanstack/react-query";
import {
  StatCard,
  SectionTitle,
  Pill,
  Progress,
  EmptyHint,
  NextActionsCard,
  ReloadButton,
  type NextAction,
} from "@/components/shared";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/app/auth-context";
import { useMyVentures, useCreateVenture } from "@/hooks/useMarketplace";
import { useMyRoleApplications } from "@/hooks/useRoleApplications";
import { ImageUploadField } from "@/components/shared/ImageUploadField";
import { parseFounderApplication } from "@/lib/application-to-venture";
import { toast } from "sonner";
import { useCourses, useMyEnrollments, useActiveCohorts } from "@/hooks/useCourses";
import { useMyEventRegistrations, useEvents } from "@/hooks/useEvents";
import { format } from "date-fns";
import { useMyMentorshipMatches, useMentors } from "@/hooks/useMentorship";
import { useIncubationSubmissions } from "@/hooks/useIncubation";
import { resolveStageNumber } from "@/lib/incubation-store";
import { useOpportunities } from "@/hooks/useComplementors";
import { STAGE_GUIDANCE, type VentureStage } from "@/config/stage-guidance";
import { FounderLaunchpad } from "@/components/guidance/FounderLaunchpad";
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
  Rocket,
  Clock,
  Sparkles,
  Edit3,
  Plus,
  MessageSquare,
} from "lucide-react";

export default function EntrepreneurDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user?.role === "youth_entrepreneur" && !user.profile.onboarded) {
      navigate("/onboarding");
    }
  }, [user, navigate]);

  const { data: ventures = [] } = useMyVentures();
  const createVenture = useCreateVenture();
  const { data: roleApps = [] } = useMyRoleApplications();
  const founderApp = roleApps.find(
    (a) => a.applied_role === "youth_entrepreneur" || (a.answers as any)?.venture_name,
  );
  const parsedApp = parseFounderApplication(founderApp, user?.profile);

  const [activationForm, setActivationForm] = useState({
    business_name: "",
    sector: "Technology",
    stage: "idea" as VentureStage,
    description: "",
    location: "",
    logo_url: "",
  });
  const [isEditingActivation, setIsEditingActivation] = useState(false);
  const [hasInitialized, setHasInitialized] = useState(false);

  useEffect(() => {
    if (parsedApp && !hasInitialized) {
      setActivationForm({
        business_name: parsedApp.businessName || "",
        sector: parsedApp.sector || "Technology",
        stage: parsedApp.stage || "idea",
        description: parsedApp.description || "",
        location: parsedApp.location || "",
        logo_url: "",
      });
      setHasInitialized(true);
    }
  }, [parsedApp, hasInitialized]);

  const alreadyPaidVentureFastTrack =
    localStorage.getItem("has_paid_incubation_fast_track") === "true" ||
    (user?.id
      ? localStorage.getItem(`has_paid_incubation_fast_track_${user.id}`) === "true"
      : false);

  const [showVentureFastTrackPayment, setShowVentureFastTrackPayment] = useState(false);
  const [hasPaidVentureFastTrack, setHasPaidVentureFastTrack] = useState(
    () => alreadyPaidVentureFastTrack,
  );

  // Check if founder has completed all 8 incubation milestones
  const { data: userCompletedMilestones = [] } = useQuery({
    queryKey: ["completed_incubation_milestones", user?.id],
    queryFn: async () => {
      if (!user?.id || ventures.length === 0) return [];
      const vIds = ventures.map((v) => v.id);
      const { data, error } = await supabase
        .from("incubation_submissions")
        .select("id, milestone_id, status")
        .in("venture_id", vIds)
        .in("status", ["complete", "approved"]);
      if (error) return [];
      return data ?? [];
    },
    enabled: !!user?.id && ventures.length > 0,
  });

  const hasCompleted8Steps = userCompletedMilestones.length >= 8;

  const doActivateVenture = async () => {
    const name = activationForm.business_name.trim();
    if (!name) return;
    try {
      await createVenture.mutateAsync({
        business_name: name,
        sector: activationForm.sector,
        stage: activationForm.stage,
        description: activationForm.description.trim() || null,
        location: activationForm.location.trim() || null,
        logo_url: activationForm.logo_url || null,
        approval_status: "pending",
      });
      toast.success("Venture activated successfully!", {
        description: "Your venture profile is now set up and ready.",
      });
    } catch (err) {
      toast.error("Could not activate venture", {
        description: (err as Error).message,
      });
    }
  };

  const handleActivateVenture = async () => {
    const name = activationForm.business_name.trim();
    if (!name) {
      toast.error("Venture name is required.");
      return;
    }

    if (!hasCompleted8Steps && !hasPaidVentureFastTrack) {
      setShowVentureFastTrackPayment(true);
      return;
    }

    await doActivateVenture();
  };

  const handleVenturePaymentSuccess = async () => {
    localStorage.setItem("has_paid_incubation_fast_track", "true");
    if (user?.id) localStorage.setItem(`has_paid_incubation_fast_track_${user.id}`, "true");
    setHasPaidVentureFastTrack(true);
    setShowVentureFastTrackPayment(false);
    await doActivateVenture();
  };

  const { data: enrollments = [] } = useMyEnrollments();
  const { data: courses = [] } = useCourses();
  const { data: eventRegs = [] } = useMyEventRegistrations();
  const { data: allEvents = [] } = useEvents();
  const upcomingEvents = allEvents.filter(
    (e) => Date.now() < new Date(e.end_time).getTime() && e.status !== "completed",
  );
  const nextEvent = upcomingEvents[0];
  const { data: matches = [] } = useMyMentorshipMatches();
  const { data: opportunities = [] } = useOpportunities({});
  const { data: mentors = [] } = useMentors();
  const { data: activeCohorts = [] } = useActiveCohorts();

  const alreadyPaidAdmission =
    localStorage.getItem("has_paid_admission") === "true" ||
    (user?.id ? localStorage.getItem(`has_paid_admission_${user.id}`) === "true" : false) ||
    !!founderApp ||
    user?.role === "youth_entrepreneur";

  const [showPayment, setShowPayment] = useState(false);
  const [hasPaid, setHasPaid] = useState(() => alreadyPaidAdmission);
  const [showVentureAlert, setShowVentureAlert] = useState(
    () => localStorage.getItem("dismissed_venture_alert") !== "true",
  );

  useEffect(() => {
    if (user && (alreadyPaidAdmission || !!founderApp || user.role === "youth_entrepreneur")) {
      if (!hasPaid) setHasPaid(true);
      localStorage.setItem("has_paid_admission", "true");
      localStorage.setItem(`has_paid_admission_${user.id}`, "true");
      setShowPayment(false);
    } else if (user && !hasPaid) {
      setShowPayment(true);
    }
  }, [user, alreadyPaidAdmission, founderApp, hasPaid]);

  const handlePaymentSuccess = async () => {
    if (!user) return;
    localStorage.setItem("has_paid_admission", "true");
    localStorage.setItem(`has_paid_admission_${user.id}`, "true");
    setHasPaid(true);
    setShowPayment(false);
  };

  const dismissVentureAlert = () => {
    localStorage.setItem("dismissed_venture_alert", "true");
    setShowVentureAlert(false);
  };

  const hasVenture = ventures.length > 0;

  const availableCohort = activeCohorts.find(
    (c: any) => !enrollments.some((e) => e.course_id === c.course_id),
  );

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
  const incubationMatch = matches.find((m) => m.pathway === "virtual_incubation");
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

  // --- Incubation progress (replaces hardcoded 15% / stage name, synced with incubation pathway) ---
  const { data: incSubmissions = [] } = useIncubationSubmissions(primaryVenture?.id);
  const TOTAL_INCUBATION_STAGES = 8;
  const INCUBATION_STAGE_NAMES: Record<number, string> = {
    1: "Problem Validation",
    2: "Market Research",
    3: "Business Model Canvas",
    4: "Financial Projections",
    5: "Prototype / MVP",
    6: "Go-to-Market Strategy",
    7: "Scaling Plan",
    8: "Demo Day Preparation",
  };
  // Deduplicate by resolved stage number (1..8) across remote and synced submissions
  const completedFromSubmissions = incSubmissions
    .filter((s) => s.status === "complete" || s.status === "approved")
    .map((s) => (s as any)?.stage_number ?? resolveStageNumber(s));
  const completedFromDb = userCompletedMilestones.map((m) => resolveStageNumber(m.milestone_id));
  const uniqueCompletedStages = new Set([...completedFromSubmissions, ...completedFromDb]);
  const completedStagesCount = uniqueCompletedStages.size;
  const incubationPct = Math.min(
    Math.round((completedStagesCount / TOTAL_INCUBATION_STAGES) * 100),
    100,
  );
  const nextStageNumber = Math.min(completedStagesCount + 1, TOTAL_INCUBATION_STAGES);
  const activeStageName = INCUBATION_STAGE_NAMES[nextStageNumber] ?? `Stage ${nextStageNumber}`;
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
      to: "/projects",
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
        <div className="flex items-center gap-2">
          <ReloadButton
            queryKeys={[
              ["my_ventures"],
              ["mentorship_matches"],
              ["enrollments"],
              ["completed_incubation_milestones"],
            ]}
            showLabel
          />
          <Link to="/projects">
            <Button size="sm" className="bg-navy text-navy-foreground hover:bg-navy/90">
              List a venture
            </Button>
          </Link>
        </div>
      }
    >
      <PaymentModal
        isOpen={showPayment}
        title="Founder Admission Fee"
        description="To unlock the entrepreneur features of the platform, a one-time admission fee is required."
        amount={100}
        onSuccess={handlePaymentSuccess}
        configKey="registration_payment_config"
      />

      <PaymentModal
        isOpen={showVentureFastTrackPayment}
        title="Venture Registration Fee (Fast-Track)"
        description="Entrepreneurs who have completed the 8-Stage Incubation Pathway register ventures for free. Otherwise, a 1,000 KES fast-track fee is required to list your venture directly."
        amount={1000}
        onSuccess={handleVenturePaymentSuccess}
        onCancel={() => setShowVentureFastTrackPayment(false)}
        configKey="venture_fast_track_config"
      />

      <div className="mb-6">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbPage>Dashboard</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      {/* Founder Launchpad (Interactive Onboarding Checklist) */}
      <FounderLaunchpad
        profileCompleted={profileCompleteness >= 80 || (!!user?.profile?.interests && user.profile.interests.length > 0)}
        hasVentures={ventures.length > 0}
        hasIncubationMatch={!!incubationMatch}
      />

      {/* 8-Stage Incubation Tracker */}
      <div className="mb-8">
        <SectionTitle
          title="Incubation Progress"
          action={
            incubationMatch ? (
              <Link to="/incubation" className="text-sm text-navy hover:underline">
                Go to Hub +'
              </Link>
            ) : undefined
          }
        />
        {!incubationMatch ? (
          <div className="card-soft p-8 text-center bg-navy/5 border border-navy/10 flex flex-col items-center">
            <Rocket className="size-10 text-gold mb-4" />
            <h3 className="font-display text-xl font-bold text-navy">The 8-Stage Pathway</h3>
            <p className="mt-2 text-sm text-muted-foreground max-w-md mb-6">
              You haven't initiated the core incubation pathway yet. Start the structured
              accelerator program to validate and scale your venture.
            </p>
            <Button asChild className="bg-navy hover:bg-navy/90 text-white">
              <Link to="/incubation">Start Your Journey</Link>
            </Button>
          </div>
        ) : incubationMatch.status === "assigned" ? (
          <div className="card-soft p-6 bg-gold/5 border border-gold/20 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Clock className="size-8 text-gold animate-pulse" />
              <div>
                <h3 className="font-bold text-navy">Mentor Matched — Awaiting Confirmation</h3>
                <p className="text-sm text-muted-foreground">
                  An expert mentor has been assigned to your venture. We will notify you once they confirm acceptance.
                </p>
              </div>
            </div>
            <Button asChild variant="outline">
              <Link to="/incubation">View Status</Link>
            </Button>
          </div>
        ) : incubationMatch.status === "declined" ? (
          <div className="card-soft p-6 bg-navy/5 border border-navy/10 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Clock className="size-8 text-navy animate-pulse" />
              <div>
                <h3 className="font-bold text-navy">Finding Your Mentor</h3>
                <p className="text-sm text-muted-foreground">
                  We are reassigning you to another expert mentor to guide your venture.
                </p>
              </div>
            </div>
            <Button asChild variant="outline">
              <Link to="/incubation">View Status</Link>
            </Button>
          </div>
        ) : incubationMatch.status === "pending" || incubationMatch.mentor_id === user?.id ? (
          <div className="card-soft p-6 bg-navy/5 border border-navy/10 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Clock className="size-8 text-navy animate-pulse" />
              <div>
                <h3 className="font-bold text-navy">Pathway Initiated</h3>
                <p className="text-sm text-muted-foreground">
                  We are matching you with an expert mentor to guide your journey.
                </p>
              </div>
            </div>
            <Button asChild variant="outline">
              <Link to="/incubation">View Status</Link>
            </Button>
          </div>
        ) : (
          <div className="card-soft p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Target className="size-5 text-gold" />
                <span className="font-bold text-navy">
                  {completedStagesCount >= TOTAL_INCUBATION_STAGES
                    ? "All Stages Complete 🎉"
                    : `Active Stage ${nextStageNumber}: ${activeStageName}`}
                </span>
              </div>
              <div className="flex items-center gap-2">
                {activeIncubationMatch && (
                  <Button asChild size="sm" variant="outline" className="text-xs h-7">
                    <Link to={`/mentorship/workspace/${activeIncubationMatch.id}`}>
                      <MessageSquare className="size-3.5 mr-1" /> Mentor Workspace
                    </Link>
                  </Button>
                )}
                <Pill tone="gold">{incubationPct}% Complete</Pill>
              </div>
            </div>
            <Progress value={incubationPct} tone="gold" className="h-2 mb-4" />
            <div className="flex justify-between text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              {Array.from({ length: TOTAL_INCUBATION_STAGES }, (_, i) => (
                <span
                  key={i + 1}
                  className={
                    i + 1 <= completedStagesCount
                      ? "text-emerald-600"
                      : i + 1 === nextStageNumber
                      ? "text-gold"
                      : undefined
                  }
                >
                  Stage {i + 1}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {!hasVenture && (
        <div
          id="activate-venture-card"
          className="mb-8 rounded-xl border-2 border-gold/40 bg-gradient-to-br from-white via-gold/5 to-navy/5 p-6 sm:p-8 shadow-sm"
        >
          <div className="flex flex-col lg:flex-row gap-8 items-start justify-between">
            <div className="flex-1 space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full bg-gold/20 px-3 py-1 text-xs font-semibold text-navy">
                <Sparkles className="size-3.5 text-gold" /> Step 1: Confirm Your Venture Profile
              </div>
              <div>
                <h2 className="font-display text-2xl font-bold text-navy">
                  Activate Your Venture Profile
                </h2>
                <p className="mt-1 text-sm text-muted-foreground max-w-2xl">
                  We've gathered the information from your entrepreneur application. Review your
                  details below, upload a logo or image, and accept to complete your venture setup.
                </p>
              </div>

              {!isEditingActivation ? (
                <div className="rounded-lg border border-border bg-white/80 p-5 space-y-4 shadow-sm">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                        Venture Name
                      </span>
                      <p className="text-lg font-bold text-navy">
                        {activationForm.business_name || "Untitled Venture"}
                      </p>
                    </div>
                    <div>
                      <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                        Sector & Stage
                      </span>
                      <div className="flex items-center gap-2 mt-1">
                        <Pill tone="navy">{activationForm.sector}</Pill>
                        <Pill tone="gold" className="capitalize">
                          {activationForm.stage.replace("_", " ")}
                        </Pill>
                      </div>
                    </div>
                  </div>

                  {activationForm.location && (
                    <div>
                      <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                        Location
                      </span>
                      <p className="text-sm font-medium text-navy">{activationForm.location}</p>
                    </div>
                  )}

                  {activationForm.description && (
                    <div>
                      <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                        Description & Problem Statement
                      </span>
                      <p className="text-sm text-navy/90 whitespace-pre-line mt-1 max-h-36 overflow-y-auto pr-2">
                        {activationForm.description}
                      </p>
                    </div>
                  )}

                  <div className="pt-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setIsEditingActivation(true)}
                      className="text-xs text-navy hover:text-gold gap-1.5 px-0 h-auto font-medium"
                    >
                      <Edit3 className="size-3.5" /> Edit details before confirming
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="rounded-lg border border-border bg-white p-5 space-y-4 shadow-sm">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-navy">Business Name</label>
                    <input
                      className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                      value={activationForm.business_name}
                      onChange={(e) =>
                        setActivationForm((f) => ({ ...f, business_name: e.target.value }))
                      }
                      placeholder="Your venture name"
                    />
                  </div>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-navy">Sector</label>
                      <input
                        className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                        value={activationForm.sector}
                        onChange={(e) =>
                          setActivationForm((f) => ({ ...f, sector: e.target.value }))
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-navy">Location</label>
                      <input
                        className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                        value={activationForm.location}
                        onChange={(e) =>
                          setActivationForm((f) => ({ ...f, location: e.target.value }))
                        }
                        placeholder="County or city"
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-navy">Description</label>
                    <textarea
                      rows={3}
                      className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                      value={activationForm.description}
                      onChange={(e) =>
                        setActivationForm((f) => ({ ...f, description: e.target.value }))
                      }
                    />
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setIsEditingActivation(false)}
                    className="text-xs"
                  >
                    Done editing
                  </Button>
                </div>
              )}
            </div>

            <div className="w-full lg:w-80 shrink-0 space-y-4 bg-white p-5 rounded-xl border border-border shadow-sm">
              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-navy">
                  Venture Logo / Cover Image
                </label>
                <ImageUploadField
                  label="Venture Logo"
                  value={activationForm.logo_url}
                  onChange={(url) => setActivationForm((f) => ({ ...f, logo_url: url || "" }))}
                  hint="Upload a square logo or image (PNG, JPG)"
                />
              </div>

              <Button
                onClick={handleActivateVenture}
                disabled={createVenture.isPending}
                className="w-full bg-navy text-white hover:bg-navy/90 font-semibold py-2.5 shadow"
              >
                {createVenture.isPending ? "Activating..." : "Accept & Activate Venture"}
              </Button>
              <p className="text-[11px] text-center text-muted-foreground">
                Once activated, you can start building your plan, request mentorship, and list
                products.
              </p>
            </div>
          </div>
        </div>
      )}

      <NextActionsCard actions={nextActions} />

      {availableCohort && (
        <div className="mb-8 rounded-xl border border-gold bg-gold/10 p-5 shadow-sm">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-bold text-navy flex items-center gap-2">
                <GraduationCap className="size-5 text-gold" />
                Free Introductory Course: {availableCohort.name}
              </h2>
              <p className="mt-1 text-sm text-navy">
                Take the free introductory entrepreneurship course. Only available this quarter!
              </p>
            </div>
            <Button asChild className="shrink-0 bg-gold text-navy hover:bg-gold/90">
              <Link to={`/courses/${availableCohort.course_id}`}>Join Now</Link>
            </Button>
          </div>
        </div>
      )}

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

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        <StatCard
          label="Ventures"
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
            title="Ventures"
            action={
              <Link to="/projects" className="text-sm text-navy hover:underline">
                View all →
              </Link>
            }
          />
          {ventures.length === 0 ? (
            <div className="card-soft p-8 sm:p-10 border-2 border-dashed border-gold/40 bg-gradient-to-br from-gold/5 via-white to-navy/5 text-center flex flex-col items-center justify-center rounded-xl shadow-sm">
              <div className="grid size-14 place-items-center rounded-2xl bg-gold/20 text-navy mb-4 ring-8 ring-gold/5">
                <Rocket className="size-7 text-gold" />
              </div>
              <h3 className="font-display text-xl font-bold text-navy">
                Create Your First Venture
              </h3>
              <p className="mt-2 text-sm text-muted-foreground max-w-md">
                Every founder starts by registering their venture. Listing your venture unlocks the
                8-Stage Incubation Pathway, 1-on-1 mentor matching, and the ability to post products
                on the marketplace.
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <Button
                  onClick={() => {
                    const el = document.getElementById("activate-venture-card");
                    if (el) {
                      el.scrollIntoView({ behavior: "smooth" });
                    } else {
                      navigate("/projects");
                    }
                  }}
                  className="bg-navy text-white hover:bg-navy/90 font-semibold px-6 shadow"
                >
                  <Plus className="size-4 mr-1.5" />
                  {parsedApp ? "Activate Profile Above" : "Register New Venture"}
                </Button>
                <Button asChild variant="outline">
                  <Link to="/projects">Explore Projects</Link>
                </Button>
              </div>
            </div>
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
            {nextEvent && (
              <Feed
                icon={<CalendarDays className="size-4" />}
                tag="Upcoming Event"
                title={nextEvent.title}
                body={format(new Date(nextEvent.start_time), "EEE, MMM d · h:mm a")}
                to="/events"
              />
            )}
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
            {!nextEvent && !inProgressCourses[0] && !opportunities[0] && mentors.length === 0 && (
              <EmptyHint>Nothing new to show yet — check back soon.</EmptyHint>
            )}
          </div>
        </div>
      </div>

      {upcomingEvents.length > 0 && (
        <section className="mt-10">
          <SectionTitle
            title="Upcoming events & bootcamps"
            action={
              <Link
                to="/events"
                className="text-sm text-navy hover:underline flex items-center gap-1"
              >
                View all events <ArrowRight className="size-3.5" />
              </Link>
            }
          />
          <div className="grid gap-4 md:grid-cols-3">
            {upcomingEvents.slice(0, 3).map((evt) => (
              <Link
                to="/events"
                key={evt.id}
                className="card-soft overflow-hidden block transition hover:shadow-elevated p-5"
              >
                <div className="flex items-center gap-2 mb-2">
                  <Pill tone="gold" className="text-[10px] uppercase">
                    {evt.event_type || "Event"}
                  </Pill>
                  <Pill tone="navy" className="text-[10px] capitalize">
                    {evt.delivery_mode}
                  </Pill>
                </div>
                <h4 className="font-display font-semibold text-navy text-base line-clamp-1">
                  {evt.title}
                </h4>
                <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1.5">
                  <CalendarDays className="size-3.5 text-gold shrink-0" />
                  {format(new Date(evt.start_time), "EEE, MMM d, yyyy · h:mm a")}
                </p>
                {evt.summary && (
                  <p className="text-xs text-muted-foreground mt-2 line-clamp-2">{evt.summary}</p>
                )}
                <div className="mt-4 flex items-center justify-between text-xs font-semibold text-navy">
                  <span>View Details & Register</span>
                  <ArrowRight className="size-3.5" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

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
