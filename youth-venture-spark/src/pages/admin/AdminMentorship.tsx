import { useState, useMemo, useEffect } from "react";
import { Link } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import { Pill, EmptyHint, SectionTitle, ReloadButton, Progress } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  useAdminMentorProfiles,
  useAdminEscalations,
  useResolveEscalation,
  useDecideIncubationAdmission,
  useSetDemoDaySelection,
} from "@/hooks/useMentorship";
import {
  useIncubationPrograms,
  useIncubationMilestones,
  useCreateIncubationProgram,
  useAddMilestone,
  useIncubationCohort,
  useIncubationRollup,
  type IncubationCohortRow,
} from "@/hooks/useIncubation";
import {
  Plus,
  Users,
  Flag,
  Star,
  ClipboardCheck,
  Sparkles,
  CheckCircle2,
  Zap,
  ArrowRight,
  ShieldCheck,
  UserCheck,
  FolderKanban,
  ExternalLink,
  Search,
  LayoutGrid,
  ListFilter,
  Building2,
  ArrowLeftRight,
  MessageSquare,
  Mail,
  Phone,
  Briefcase,
  ChevronDown,
  Layers,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/lib/client";
import { useQueryClient } from "@tanstack/react-query";

const ADMISSION_LABEL: Record<string, string> = {
  pending: "Pending review",
  active: "Admitted",
  waitlisted: "Waitlisted",
  needs_more_info: "More info requested",
  terminated: "Declined",
  completed: "Completed",
};

const ADMISSION_TONE: Record<string, "success" | "warning" | "danger" | "gold" | "navy"> = {
  pending: "warning",
  active: "success",
  waitlisted: "gold",
  needs_more_info: "warning",
  terminated: "danger",
  completed: "success",
};

/* ------------------------------------------------------------------ */
/* Intelligent Auto-Matchmaking Algorithm                             */
/* ------------------------------------------------------------------ */

interface MatchResult {
  mentor: any;
  score: number;
  reasons: string[];
  currentLoad: number;
  capacity: number;
}

function findBestMentorMatch(
  request: IncubationCohortRow,
  mentors: any[],
  loads: Record<string, number>,
): MatchResult | null {
  const approvedMentors = mentors.filter((m) => m.approval_status === "approved");
  if (approvedMentors.length === 0) return null;

  const ventureSector = request.ventures?.sector?.toLowerCase() ?? "";
  const ventureStage = request.ventures?.stage?.toLowerCase() ?? "";
  const ventureLocation = (
    request.ventures?.location ??
    request.mentee?.county_location ??
    ""
  ).toLowerCase();

  const scored = approvedMentors.map((m) => {
    let score = 45; // baseline starting score
    const reasons: string[] = [];

    const expertiseList = (m.expertise ?? []).map((e: string) => e.toLowerCase());
    const sectorList = (m.industry_sectors ?? []).map((s: string) => s.toLowerCase());
    const allMentorKeywords = [...expertiseList, ...sectorList];

    // 1. Sector & Industry Domain Alignment (up to 30 pts)
    const hasExactSector = allMentorKeywords.some(
      (k: string) => ventureSector.includes(k) || k.includes(ventureSector),
    );
    if (hasExactSector) {
      score += 30;
      reasons.push(`Direct sector expertise in ${request.ventures?.sector ?? "domain"}`);
    } else {
      const words = ventureSector.split(/[\s,&]+/);
      const partialMatch = words.some(
        (w) => w.length > 3 && allMentorKeywords.some((k: string) => k.includes(w)),
      );
      if (partialMatch) {
        score += 18;
        reasons.push(`Relevant industry background in ${request.ventures?.sector ?? "domain"}`);
      } else {
        score += 6;
      }
    }

    // 2. Stage Alignment & Guidance Experience (up to 15 pts)
    const stageKeywords = [
      "mvp",
      "growth",
      "validation",
      "idea",
      "scaling",
      "product",
      "business model",
      "sales",
    ];
    const hasStageExpertise = allMentorKeywords.some(
      (k: string) => ventureStage.includes(k) || stageKeywords.some((sk) => k.includes(sk)),
    );
    if (hasStageExpertise) {
      score += 15;
      reasons.push(
        `Proven track record guiding ${request.ventures?.stage ?? "early"}-stage startups`,
      );
    } else {
      score += 8;
    }

    // 3. Mentorship Capacity Headroom (up to 15 pts)
    const currentLoad = loads[m.user_id] ?? 0;
    const capacity = m.mentorship_capacity ?? 3;
    const remainingSlots = Math.max(0, capacity - currentLoad);

    if (remainingSlots > 0) {
      const capacityRatio = remainingSlots / capacity;
      const capacityScore = Math.round(capacityRatio * 15);
      score += capacityScore;
      reasons.push(`Optimal mentor capacity (${currentLoad} of ${capacity} active mentees)`);
    } else {
      reasons.push(`Currently at stated capacity (${currentLoad}/${capacity} mentees)`);
    }

    // 4. Geographic Alignment (up to 5 pts)
    const mentorLocation = (m.profiles?.county_location ?? "").toLowerCase();
    if (
      ventureLocation &&
      mentorLocation &&
      (ventureLocation.includes(mentorLocation) || mentorLocation.includes(ventureLocation))
    ) {
      score += 5;
      reasons.push(`Geographic alignment in ${m.profiles?.county_location}`);
    }

    const finalScore = Math.min(98, Math.max(68, score));

    return {
      mentor: m,
      score: finalScore,
      reasons,
      currentLoad,
      capacity,
    };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored[0];
}

/* ------------------------------------------------------------------ */
/* Main Admin Mentorship Component                                    */
/* ------------------------------------------------------------------ */

export default function AdminMentorship() {
  const queryClient = useQueryClient();
  const { data: mentors = [], isLoading: mentorsLoading } = useAdminMentorProfiles();
  const { data: programs = [] } = useIncubationPrograms();
  const program = programs[0];
  const { data: milestones = [] } = useIncubationMilestones(program?.id);
  const { data: cohort = [], isLoading: cohortLoading } = useIncubationCohort();
  const { data: escalations = [] } = useAdminEscalations();

  const [activeTab, setActiveTab] = useState("queue");
  const [autoMatchTarget, setAutoMatchTarget] = useState<IncubationCohortRow | null>(null);
  const [reviewingTarget, setReviewingTarget] = useState<IncubationCohortRow | null>(null);

  const createProgram = useCreateIncubationProgram();
  const addMilestone = useAddMilestone();

  const [programDialogOpen, setProgramDialogOpen] = useState(false);
  const [newProgramTitle, setNewProgramTitle] = useState("");
  const [newProgramDesc, setNewProgramDesc] = useState("");

  const [milestoneDialogOpen, setMilestoneDialogOpen] = useState(false);
  const [stageName, setStageName] = useState("");
  const [stageDesc, setStageDesc] = useState("");

  // Calculate pending matchmaking requests (pathway is virtual_incubation, and status is pending, declined, or no mentor_id)
  const pendingMatchQueue = useMemo(() => {
    return cohort.filter((c) => c.status === "pending" || c.status === "declined" || !c.mentor_id);
  }, [cohort]);

  // Calculate assigned pairings (has assigned mentor)
  const assignedPairs = useMemo(() => {
    return cohort.filter((c) => !!c.mentor_id);
  }, [cohort]);

  // Calculate active matches load per mentor
  const mentorActiveLoads = useMemo(() => {
    const loads: Record<string, number> = {};
    for (const c of cohort) {
      if (c.mentor_id && (c.status === "active" || c.status === "pending")) {
        loads[c.mentor_id] = (loads[c.mentor_id] ?? 0) + 1;
      }
    }
    return loads;
  }, [cohort]);

  const openEscalationsCount = escalations.filter((e) => e.status === "open").length;

  const handleCreateProgram = async () => {
    try {
      await createProgram.mutateAsync({ title: newProgramTitle, description: newProgramDesc });
      toast.success("Incubation programme created");
      setProgramDialogOpen(false);
      setNewProgramTitle("");
      setNewProgramDesc("");
    } catch (err) {
      toast.error("Couldn't create programme", { description: (err as Error).message });
    }
  };

  const handleAddMilestone = async () => {
    if (!stageName.trim()) {
      toast.error("Please enter a stage name.");
      return;
    }
    try {
      await addMilestone.mutateAsync({
        program_id: program?.id || "a0000000-0000-4000-8000-000000000001",
        stage_number: milestones.length + 1,
        stage_name: stageName.trim(),
        required_output_description:
          stageDesc.trim() || "Milestone deliverables and progress requirements.",
      });
      toast.success("Stage added");
      setMilestoneDialogOpen(false);
      setStageName("");
      setStageDesc("");
    } catch (err) {
      toast.error("Couldn't add stage", { description: (err as Error).message });
    }
  };

  return (
    <AppShell
      title="Admin · Mentorship & Incubation"
      subtitle="Intelligent mentor matchmaking, cohort management, curriculum, and escalations."
      actions={
        <div className="flex items-center gap-2">
          <Link to="/admin/pathway">
            <Button
              size="sm"
              variant="outline"
              className="font-semibold text-navy hover:bg-gold/10"
            >
              <Layers className="mr-1.5 size-4 text-gold" /> Pathway CMS
            </Button>
          </Link>
          <ReloadButton
            queryKeys={[
              ["incubation_cohort"],
              ["admin_mentors"],
              ["incubation_milestones"],
              ["admin_escalations"],
              ["incubation_rollup", program?.id],
            ]}
            showLabel
          />
        </div>
      }
    >
      {/* Pending Matchmaking Notification Alert Banner */}
      {pendingMatchQueue.length > 0 && (
        <div className="mb-8 rounded-xl border-2 border-gold/40 bg-gradient-to-r from-gold/15 via-gold/5 to-white p-5 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="grid size-11 place-items-center rounded-xl bg-gold text-navy shrink-0 shadow-sm">
              <Zap className="size-6 fill-navy" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-display font-bold text-navy text-base">
                  Action Required: {pendingMatchQueue.length} Founder
                  {pendingMatchQueue.length === 1 ? "" : "s"} Awaiting Mentor Matchmaking
                </h3>
                <Pill tone="gold" className="text-[10px] uppercase font-bold tracking-wider">
                  Needs Matching
                </Pill>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                Entrepreneurs have initiated the 8-Stage Incubation Pathway. Run intelligent
                matchmaking now to pair them with verified mentors and unlock their milestones.
              </p>
            </div>
          </div>
          <Button
            onClick={() => setActiveTab("queue")}
            size="sm"
            className="bg-navy text-white hover:bg-navy/90 font-semibold shrink-0 gap-1.5"
          >
            Review Queue
            <ArrowRight className="size-3.5" />
          </Button>
        </div>
      )}

      {/* Tabs Layout */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="mb-8 flex w-full max-w-4xl flex-wrap h-auto p-1 bg-muted/70 gap-1 rounded-xl">
          <TabsTrigger value="queue" className="relative flex-1 min-w-[140px] py-2">
            Matchmaking Queue
            {pendingMatchQueue.length > 0 && (
              <span className="ml-2 rounded-full bg-gold px-2 py-0.5 text-[11px] font-bold text-navy">
                {pendingMatchQueue.length}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="assigned" className="relative flex-1 min-w-[140px] py-2">
            Assigned Pairings
            {assignedPairs.length > 0 && (
              <span className="ml-2 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
                {assignedPairs.length}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="cohort" className="flex-1 min-w-[140px] py-2">
            Cohort & Progress
          </TabsTrigger>
          <TabsTrigger value="mentors" className="flex-1 min-w-[140px] py-2">
            Mentor Directory
          </TabsTrigger>
          <TabsTrigger value="curriculum" className="flex-1 min-w-[140px] py-2">
            Curriculum Stages
          </TabsTrigger>
          <TabsTrigger value="escalations" className="flex-1 min-w-[140px] py-2">
            Escalations
            {openEscalationsCount > 0 && (
              <span className="ml-2 rounded-full bg-rose-500 px-2 py-0.5 text-[11px] font-bold text-white">
                {openEscalationsCount}
              </span>
            )}
          </TabsTrigger>
        </TabsList>

        {/* TAB 1: Matchmaking Queue */}
        <TabsContent value="queue" className="focus:outline-none space-y-6">
          <div>
            <SectionTitle
              title="Mentor Matchmaking Queue"
              subtitle="Entrepreneurs who have initiated the 8-stage incubation pathway and require mentor pairing."
            />

            {cohortLoading ? (
              <Skeleton className="h-40 rounded-xl" />
            ) : pendingMatchQueue.length === 0 ? (
              <div className="card-soft p-10 text-center flex flex-col items-center justify-center rounded-xl bg-white border border-border">
                <div className="grid size-12 place-items-center rounded-full bg-emerald-50 text-emerald-600 mb-3">
                  <CheckCircle2 className="size-6" />
                </div>
                <h3 className="font-display font-semibold text-navy text-lg">
                  All Mentorship Matchings Up to Date
                </h3>
                <p className="text-sm text-muted-foreground mt-1 max-w-md">
                  Every entrepreneur who has initiated the incubation pathway is currently paired
                  with an active mentor.
                </p>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {pendingMatchQueue.map((req) => (
                  <div
                    key={req.id}
                    className="card-soft p-5 border-2 border-border/80 bg-white rounded-xl shadow-sm flex flex-col justify-between"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                            Venture Profile
                          </span>
                          <h3 className="font-display text-lg font-bold text-navy">
                            {req.ventures?.business_name ?? "Untitled Venture"}
                          </h3>
                        </div>
                        {req.status === "declined" ? (
                          <Pill tone="danger" className="text-xs uppercase font-bold">
                            Declined — Reassign
                          </Pill>
                        ) : (
                          <Pill tone="gold" className="text-xs uppercase font-bold">
                            Pending Match
                          </Pill>
                        )}
                      </div>

                      {(req as any).declined_reason && (
                        <div className="rounded-md border border-rose-200 bg-rose-50 p-2.5 text-xs text-rose-800">
                          <span className="font-semibold">Mentor Declined: </span>
                          {(req as any).declined_reason}
                        </div>
                      )}

                      {(req as any).source === "direct_incubation" && (
                        <div className="flex items-center gap-1.5 text-xs text-amber-800 bg-amber-50 px-2.5 py-1 rounded-md border border-amber-200 font-medium">
                          <Sparkles className="size-3.5 text-amber-600" />
                          <span>Direct Request from Public Directory</span>
                        </div>
                      )}

                      {req.mentor_id && req.status !== "active" && (
                        <div className="text-xs text-navy font-medium bg-muted/40 px-2.5 py-1 rounded">
                          Preferred Mentor:{" "}
                          <span className="text-muted-foreground font-normal">
                            {mentors.find((m) => m.user_id === req.mentor_id)?.profiles
                              ?.full_name ?? "Selected Mentor"}
                          </span>
                        </div>
                      )}

                      <div className="flex flex-wrap gap-2 text-xs">
                        <Pill tone="navy">{req.ventures?.sector ?? "Technology"}</Pill>
                        <Pill tone="gold" className="capitalize">
                          {req.ventures?.stage?.replace("_", " ") ?? "idea"}
                        </Pill>
                        {req.ventures?.location && (
                          <span className="rounded-full bg-muted px-2.5 py-1 text-muted-foreground font-medium">
                            {req.ventures.location}
                          </span>
                        )}
                      </div>

                      <div className="border-t border-border/50 pt-2 text-xs space-y-1">
                        <div className="font-medium text-navy">
                          Founder:{" "}
                          <span className="text-muted-foreground">
                            {req.mentee?.full_name ?? "Founder"}
                          </span>
                        </div>
                        {(req.mentee as any)?.bio && (
                          <p className="text-muted-foreground line-clamp-2 italic">
                            "{(req.mentee as any).bio}"
                          </p>
                        )}
                        {req.ventures?.description && (
                          <p className="text-muted-foreground line-clamp-2 pt-1">
                            {req.ventures.description}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="mt-5 pt-3 border-t border-border flex items-center justify-between gap-3">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setReviewingTarget(req)}
                        className="text-xs"
                      >
                        Manual Review
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => setAutoMatchTarget(req)}
                        className="bg-gradient-to-r from-navy via-navy to-gold text-white hover:opacity-95 font-semibold text-xs gap-1.5 shadow-sm"
                      >
                        <Sparkles className="size-3.5 text-gold" />
                        Auto-Match Mentor
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </TabsContent>

        {/* TAB: Assigned Pairings */}
        <TabsContent value="assigned" className="focus:outline-none space-y-6">
          <AssignedPairingsSection
            cohort={cohort}
            cohortLoading={cohortLoading}
            mentors={mentors}
            onReview={(req) => setReviewingTarget(req)}
          />
        </TabsContent>

        {/* TAB 2: Cohort & Active Matches */}
        <TabsContent value="cohort" className="focus:outline-none space-y-8">
          <IncubationRollupSection programId={program?.id} />

          <IncubationCohortSection
            cohort={cohort}
            cohortLoading={cohortLoading}
            mentors={mentors}
            onReview={(req) => setReviewingTarget(req)}
          />
        </TabsContent>

        {/* TAB 3: Mentor Directory */}
        <TabsContent value="mentors" className="focus:outline-none space-y-6">
          <SectionTitle
            title="Mentor directory"
            subtitle="Verified mentor profiles, stated capacities, and industry expertise."
          />
          {mentorsLoading ? (
            <Skeleton className="h-40 rounded-xl" />
          ) : mentors.length === 0 ? (
            <EmptyHint>No mentor profiles submitted yet.</EmptyHint>
          ) : (
            <div className="card-soft overflow-x-auto bg-white rounded-xl shadow-sm">
              <table className="w-full text-sm">
                <thead className="bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3 text-left">Mentor</th>
                    <th className="px-4 py-3 text-left">Expertise</th>
                    <th className="px-4 py-3 text-left">Active Load</th>
                    <th className="px-4 py-3 text-left">Capacity</th>
                    <th className="px-4 py-3 text-left">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {mentors.map((m) => {
                    const activeCount = mentorActiveLoads[m.user_id] ?? 0;
                    return (
                      <tr key={m.id} className="hover:bg-muted/30">
                        <td className="px-4 py-3 font-medium text-navy">
                          <div>
                            <div className="font-bold">{m.profiles?.full_name}</div>
                            <div className="text-xs text-muted-foreground">
                              {m.profiles?.county_location ?? "Kenya"}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">
                          <div className="flex flex-wrap gap-1 max-w-xs">
                            {(m.expertise ?? []).slice(0, 3).map((exp: string) => (
                              <span
                                key={exp}
                                className="rounded bg-muted px-1.5 py-0.5 text-[11px] text-navy font-medium"
                              >
                                {exp}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`font-semibold ${
                              activeCount >= m.mentorship_capacity
                                ? "text-amber-600"
                                : "text-emerald-600"
                            }`}
                          >
                            {activeCount} active
                          </span>
                        </td>
                        <td className="px-4 py-3 text-navy">{m.mentorship_capacity} max</td>
                        <td className="px-4 py-3">
                          <Pill
                            tone={
                              m.approval_status === "approved"
                                ? "success"
                                : m.approval_status === "rejected"
                                  ? "danger"
                                  : "warning"
                            }
                          >
                            {m.approval_status}
                          </Pill>
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          <Link to={`/network?chat=mentor&userId=${m.user_id}`}>
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-xs h-7 gap-1.5 hover:border-navy text-navy font-semibold"
                            >
                              <MessageSquare className="size-3 text-gold" />
                              Chat with Mentor
                            </Button>
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </TabsContent>

        {/* TAB 4: Incubation Curriculum */}
        <TabsContent value="curriculum" className="focus:outline-none space-y-6">
          <SectionTitle
            title="Incubation curriculum"
            subtitle="The 8 milestones and required deliverables that guide entrepreneurs to graduation."
            action={
              <div className="flex items-center gap-2">
                <Link to="/admin/pathway">
                  <Button
                    size="sm"
                    variant="outline"
                    className="font-semibold text-navy hover:bg-gold/10"
                  >
                    <Layers className="size-3.5 mr-1 text-gold" /> Visual Pathway Builder
                  </Button>
                </Link>
                {program ? (
                  <Button size="sm" variant="outline" onClick={() => setMilestoneDialogOpen(true)}>
                    <Plus className="size-3.5 mr-1" /> Add stage
                  </Button>
                ) : (
                  <Button size="sm" onClick={() => setProgramDialogOpen(true)}>
                    <Plus className="size-3.5 mr-1" /> Create programme
                  </Button>
                )}
              </div>
            }
          />
          {!program ? (
            <EmptyHint>
              No incubation programme defined yet — create one to start building the stage
              checklist.
            </EmptyHint>
          ) : (
            <div className="card-soft p-5 bg-white rounded-xl shadow-sm">
              <div className="font-display text-lg font-semibold text-navy">{program.title}</div>
              <p className="mt-1 text-sm text-muted-foreground">{program.description}</p>
              <ol className="mt-5 space-y-2.5">
                {milestones.map((m) => (
                  <li
                    key={m.id}
                    className="flex items-start gap-3 rounded-lg border border-border p-3.5 bg-muted/10"
                  >
                    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-gold/20 text-xs font-bold text-navy">
                      {m.stage_number}
                    </span>
                    <div>
                      <div className="text-sm font-bold text-navy">{m.stage_name}</div>
                      <div className="text-xs text-muted-foreground mt-0.5 whitespace-pre-line">
                        {m.required_output_description}
                      </div>
                    </div>
                  </li>
                ))}
                {milestones.length === 0 && (
                  <p className="text-xs text-muted-foreground">No stages defined yet.</p>
                )}
              </ol>
            </div>
          )}
        </TabsContent>

        {/* TAB 5: Escalations */}
        <TabsContent value="escalations" className="focus:outline-none space-y-6">
          <EscalationsSection />
        </TabsContent>
      </Tabs>

      {/* Auto-Matchmaker Modal with Intelligent Scanning Animation */}
      <AutoMatchDialog
        request={autoMatchTarget}
        mentors={mentors}
        loads={mentorActiveLoads}
        onClose={() => setAutoMatchTarget(null)}
      />

      {/* Manual Admission / Review Dialog */}
      <AdmissionDecisionDialog
        match={reviewingTarget}
        mentors={mentors}
        onClose={() => setReviewingTarget(null)}
      />

      {/* Create Program Dialog */}
      <Dialog open={programDialogOpen} onOpenChange={setProgramDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New incubation programme</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <Input
              placeholder="Programme title"
              value={newProgramTitle}
              onChange={(e) => setNewProgramTitle(e.target.value)}
            />
            <Input
              placeholder="Description"
              value={newProgramDesc}
              onChange={(e) => setNewProgramDesc(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button
              onClick={handleCreateProgram}
              disabled={!newProgramTitle.trim() || createProgram.isPending}
              className="bg-navy text-navy-foreground hover:bg-navy/90"
            >
              Create
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Milestone Dialog */}
      <Dialog open={milestoneDialogOpen} onOpenChange={setMilestoneDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add incubation stage</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <Input
              placeholder="Stage name"
              value={stageName}
              onChange={(e) => setStageName(e.target.value)}
            />
            <Input
              placeholder="Required output"
              value={stageDesc}
              onChange={(e) => setStageDesc(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button
              type="button"
              onClick={handleAddMilestone}
              disabled={!stageName.trim() || addMilestone.isPending}
              className="bg-navy text-navy-foreground hover:bg-navy/90"
            >
              {addMilestone.isPending ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" />
                  Adding stage…
                </>
              ) : (
                "Add stage"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}

/* ------------------------------------------------------------------ */
/* Auto-Matchmaker Modal with Intelligent Scanning Animation          */
/* ------------------------------------------------------------------ */

function AutoMatchDialog({
  request,
  mentors,
  loads,
  onClose,
}: {
  request: IncubationCohortRow | null;
  mentors: any[];
  loads: Record<string, number>;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const [animationStep, setAnimationStep] = useState<
    "idle" | "analyzing" | "scanning" | "evaluating" | "ready"
  >("idle");
  const [progressValue, setProgressValue] = useState(0);
  const [matchResult, setMatchResult] = useState<MatchResult | null>(null);
  const [selectedMentorId, setSelectedMentorId] = useState<string>("");
  const [isAssigning, setIsAssigning] = useState(false);

  useEffect(() => {
    if (!request) {
      setAnimationStep("idle");
      setProgressValue(0);
      setMatchResult(null);
      setSelectedMentorId("");
      return;
    }

    // Run animation steps
    setAnimationStep("analyzing");
    setProgressValue(20);

    const timer1 = setTimeout(() => {
      setAnimationStep("scanning");
      setProgressValue(50);
    }, 450);

    const timer2 = setTimeout(() => {
      setAnimationStep("evaluating");
      setProgressValue(80);
    }, 950);

    const timer3 = setTimeout(() => {
      const best = findBestMentorMatch(request, mentors, loads);
      setMatchResult(best);
      if (best) setSelectedMentorId(best.mentor.user_id);
      setAnimationStep("ready");
      setProgressValue(100);
    }, 1450);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, [request, mentors, loads]);

  const handleConfirmMatch = async () => {
    if (!request || !selectedMentorId) return;
    setIsAssigning(true);
    try {
      // 1. Resolve venture_id if missing
      let ventureId = request.venture_id || request.ventures?.id;
      if (!ventureId && request.mentee_id) {
        try {
          const { data: vRow } = await supabase
            .from("ventures")
            .select("id")
            .eq("owner_id", request.mentee_id)
            .limit(1)
            .maybeSingle();
          if (vRow) ventureId = vRow.id;
        } catch (vErr) {
          console.warn("Could not lookup venture for match:", vErr);
        }
      }

      const updatePayload: Record<string, any> = {
        mentor_id: selectedMentorId,
        status: "assigned",
        assigned_at: new Date().toISOString(),
        declined_reason: null,
      };
      if (ventureId) {
        updatePayload.venture_id = ventureId;
      }

      // Update mentorship_matches
      const { error: updateError } = await supabase
        .from("mentorship_matches")
        .update(updatePayload as any)
        .eq("id", request.id);
      if (updateError) throw updateError;

      // Log status transition to match_status_history
      try {
        await (supabase as any).from("match_status_history").insert({
          match_id: request.id,
          from_status: request.status || "pending",
          to_status: "assigned",
          reason: "Admin mentor assignment",
          source: "admin",
        } as any);
      } catch (histErr) {
        console.warn("Could not write status history:", histErr);
      }

      // 2. Fetch mentor name for notifications
      const assignedMentor = mentors.find((m) => m.user_id === selectedMentorId);
      const mentorName = assignedMentor?.profiles?.full_name ?? "Expert Mentor";
      const founderName = request.mentee?.full_name ?? "Founder";
      const ventureName = request.ventures?.business_name ?? "Venture";

      // 3. Notify Mentee
      await supabase.from("notifications").insert({
        user_id: request.mentee_id,
        title: "Mentor Match Assigned!",
        message: `You have been paired with mentor ${mentorName} for the 8-Stage Incubation Pathway. We are awaiting the mentor's confirmation to unlock your workspace.`,
        link_path: "/incubation",
        type: "mentorship",
      } as any);

      // 4. Notify Mentor
      await supabase.from("notifications").insert({
        user_id: selectedMentorId,
        title: "New Incubation Mentee Assigned — Action Required",
        message: `You have been matched to guide ${founderName} (${ventureName}) through their 8-stage incubation journey. Please review and confirm acceptance in your dashboard.`,
        link_path: "/mentor",
        type: "mentorship",
      } as any);

      toast.success(`Mentor matched!`, {
        description: `${mentorName} has been assigned to ${founderName}. Pending mentor confirmation.`,
      });

      // Refetch
      queryClient.invalidateQueries({ queryKey: ["incubation_cohort"] });
      queryClient.invalidateQueries({ queryKey: ["mentorship_matches"] });
      queryClient.invalidateQueries({ queryKey: ["incubation_submissions"] });

      onClose();
    } catch (err: any) {
      toast.error("Failed to assign mentor", { description: err.message });
    } finally {
      setIsAssigning(false);
    }
  };

  const chosenMentor = useMemo(() => {
    return mentors.find((m) => m.user_id === selectedMentorId);
  }, [mentors, selectedMentorId]);

  return (
    <Dialog open={!!request} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <div className="grid size-8 place-items-center rounded-lg bg-gold/20 text-navy">
              <Sparkles className="size-4 text-gold" />
            </div>
            <div>
              <DialogTitle>Intelligent Mentor Auto-Match</DialogTitle>
              <DialogDescription>
                AI & rule-based matchmaking algorithm for {request?.ventures?.business_name}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {/* Scanning Animation State */}
        {animationStep !== "ready" ? (
          <div className="py-12 px-4 text-center space-y-5">
            <div className="relative mx-auto size-20">
              <div className="absolute inset-0 rounded-full border-4 border-gold/30 animate-ping" />
              <div className="relative grid size-20 place-items-center rounded-full bg-gradient-to-br from-navy to-navy/80 text-white shadow-lg">
                <Sparkles className="size-9 text-gold animate-pulse" />
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="font-display text-lg font-bold text-navy animate-pulse">
                {animationStep === "analyzing" &&
                  "Analyzing venture profile & stage requirements..."}
                {animationStep === "scanning" &&
                  "Scanning verified mentors for sector alignment..."}
                {animationStep === "evaluating" && "Evaluating capacity headroom and domain fit..."}
              </h4>
              <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                Comparing {request?.ventures?.sector} ({request?.ventures?.stage}) against mentor
                curricula and mentee bandwidth...
              </p>
            </div>

            <div className="max-w-xs mx-auto">
              <Progress value={progressValue} tone="gold" className="h-2 rounded-full" />
              <div className="mt-2 text-[11px] font-semibold text-muted-foreground uppercase tracking-widest">
                Computing Compatibility: {progressValue}%
              </div>
            </div>
          </div>
        ) : matchResult ? (
          /* Match Found State */
          <div className="space-y-5 py-2">
            {/* Compatibility Banner */}
            <div className="rounded-xl border-2 border-emerald-500/30 bg-gradient-to-r from-emerald-50 via-white to-gold/10 p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="grid size-7 place-items-center rounded-full bg-emerald-500 text-white">
                    <CheckCircle2 className="size-4" />
                  </span>
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                      Best Compatible Match
                    </span>
                    <h4 className="font-bold text-navy text-base">
                      {chosenMentor?.profiles?.full_name ?? matchResult.mentor.profiles?.full_name}
                    </h4>
                  </div>
                </div>
                <div className="text-right">
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1 text-xs font-bold text-white shadow-sm">
                    <Sparkles className="size-3 text-gold" />
                    {matchResult.score}% Compatibility
                  </span>
                </div>
              </div>
            </div>

            {/* Mentor Details Card */}
            <div className="rounded-xl border border-border bg-white p-4 space-y-3 shadow-sm">
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-muted-foreground uppercase font-semibold text-[10px]">
                    Location / County
                  </span>
                  <p className="font-medium text-navy">
                    {chosenMentor?.profiles?.county_location ?? "Nairobi, Kenya"}
                  </p>
                </div>
                <div>
                  <span className="text-muted-foreground uppercase font-semibold text-[10px]">
                    Current Load & Capacity
                  </span>
                  <p className="font-medium text-navy">
                    {matchResult.currentLoad} / {matchResult.capacity} active mentees
                  </p>
                </div>
              </div>

              <div>
                <span className="text-muted-foreground uppercase font-semibold text-[10px]">
                  Verified Domain Expertise
                </span>
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {(chosenMentor?.expertise ?? matchResult.mentor.expertise ?? []).map(
                    (exp: string) => (
                      <span
                        key={exp}
                        className="rounded-full bg-navy/10 px-2.5 py-0.5 text-xs font-medium text-navy"
                      >
                        {exp}
                      </span>
                    ),
                  )}
                </div>
              </div>

              {chosenMentor?.profiles?.bio && (
                <p className="text-xs text-muted-foreground italic border-t border-border/50 pt-2">
                  "{chosenMentor.profiles.bio}"
                </p>
              )}
            </div>

            {/* Structured Rationale */}
            <div className="rounded-xl bg-navy/5 border border-navy/15 p-4 space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-navy flex items-center gap-1.5">
                <ShieldCheck className="size-4 text-gold" /> Matchmaker Rationale
              </div>
              <ul className="text-xs space-y-1 text-navy/90 pl-1">
                {matchResult.reasons.map((r, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-gold font-bold">✓</span>
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Mentor Selection Override */}
            <div className="space-y-1.5 border-t border-border pt-3">
              <label className="text-xs font-semibold text-muted-foreground">
                Override or change mentor selection:
              </label>
              <Select value={selectedMentorId} onValueChange={setSelectedMentorId}>
                <SelectTrigger className="h-9 text-xs">
                  <SelectValue placeholder="Select a mentor..." />
                </SelectTrigger>
                <SelectContent>
                  {mentors
                    .filter((m) => m.approval_status === "approved")
                    .map((m) => (
                      <SelectItem key={m.user_id} value={m.user_id} className="text-xs">
                        {m.profiles?.full_name} ({m.expertise?.slice(0, 2).join(", ")}) —{" "}
                        {loads[m.user_id] ?? 0}/{m.mentorship_capacity} active
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        ) : (
          <div className="py-8 text-center text-sm text-muted-foreground">
            No approved mentors available in directory. Please approve a mentor first.
          </div>
        )}

        <DialogFooter className="mt-4 gap-2 sm:justify-end">
          <Button variant="outline" onClick={onClose} disabled={isAssigning}>
            Cancel
          </Button>
          <Button
            onClick={handleConfirmMatch}
            disabled={!selectedMentorId || isAssigning || animationStep !== "ready"}
            className="bg-navy text-white hover:bg-navy/90 font-semibold gap-1.5"
          >
            {isAssigning ? (
              <>
                <Loader2 className="size-4 animate-spin mr-1" />
                Assigning &amp; Notifying...
              </>
            ) : (
              <>
                <UserCheck className="size-4 mr-1" />
                Confirm &amp; Assign Mentor
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ------------------------------------------------------------------ */
/* Escalations Section                                                */
/* ------------------------------------------------------------------ */

function EscalationsSection() {
  const { data: escalations = [], isLoading } = useAdminEscalations();
  const resolve = useResolveEscalation();
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});

  const open = escalations.filter((e) => e.status === "open");
  const resolved = escalations.filter((e) => e.status === "resolved");

  const handleResolve = (id: string) => {
    resolve.mutate(
      { id, adminNotes: notesDraft[id] },
      {
        onSuccess: () => toast.success("Marked resolved"),
        onError: (err: Error) => toast.error(err.message || "Could not resolve this."),
      },
    );
  };

  return (
    <section>
      <SectionTitle
        title="Mentor escalations"
        subtitle="Issues mentors have flagged for the incubation team."
      />

      {isLoading && <Skeleton className="h-28 rounded-xl" />}

      {!isLoading && open.length === 0 && (
        <EmptyHint>Nothing open — every escalation has been resolved.</EmptyHint>
      )}

      <div className="space-y-3">
        {open.map((e) => (
          <div key={e.id} className="card-soft p-4 bg-white rounded-xl shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 font-semibold text-navy">
                  <Flag className="size-4 text-rose-500" />
                  {e.mentorship_matches?.mentor?.full_name ?? "Mentor"} ·{" "}
                  {e.mentorship_matches?.mentee?.full_name ?? "Mentee"}
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{e.reason}</p>
                <div className="mt-1 text-xs text-muted-foreground">
                  {new Date(e.created_at).toLocaleString()}
                </div>
              </div>
              <Pill tone="warning">open</Pill>
            </div>

            <Textarea
              rows={2}
              className="mt-3 text-xs"
              placeholder="Notes on how this was resolved (optional)"
              value={notesDraft[e.id] ?? ""}
              onChange={(ev) => setNotesDraft((n) => ({ ...n, [e.id]: ev.target.value }))}
            />
            <div className="mt-2 flex justify-end">
              <Button
                size="sm"
                onClick={() => handleResolve(e.id)}
                disabled={resolve.isPending}
                className="bg-navy text-navy-foreground hover:bg-navy/90"
              >
                Mark resolved
              </Button>
            </div>
          </div>
        ))}
      </div>

      {resolved.length > 0 && (
        <div className="mt-6">
          <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Resolved
          </h4>
          <div className="grid gap-2 md:grid-cols-2">
            {resolved.map((e) => (
              <div key={e.id} className="card-soft p-3 bg-white rounded-xl">
                <div className="text-sm font-medium text-navy">
                  {e.mentorship_matches?.mentor?.full_name ?? "Mentor"} ·{" "}
                  {e.mentorship_matches?.mentee?.full_name ?? "Mentee"}
                </div>
                <p className="mt-1 truncate text-xs text-muted-foreground">{e.reason}</p>
                {e.admin_notes && (
                  <p className="mt-1 text-xs text-navy">
                    <span className="font-semibold">Resolution: </span>
                    {e.admin_notes}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Incubation Rollup Section                                          */
/* ------------------------------------------------------------------ */

function IncubationRollupSection({ programId }: { programId: string | undefined }) {
  const { data: rollup = [], isLoading } = useIncubationRollup(programId);

  if (!programId) return null;

  return (
    <section>
      <SectionTitle
        title="Programme rollup"
        subtitle="Completion by stage across the admitted cohort."
      />
      {isLoading ? (
        <Skeleton className="h-32 rounded-xl" />
      ) : rollup.length === 0 ? (
        <EmptyHint>
          <ClipboardCheck className="mx-auto mb-2 size-6 text-muted-foreground" /> No stages defined
          yet.
        </EmptyHint>
      ) : (
        <div className="card-soft overflow-x-auto p-5 bg-white rounded-xl shadow-sm">
          <div className="space-y-4">
            {rollup.map((r) => {
              const pct = r.total === 0 ? 0 : Math.round((r.complete / r.total) * 100);
              return (
                <div key={r.stage_number}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-navy">
                      {r.stage_number}. {r.stage_name}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {r.complete}/{r.total} complete
                      {r.needs_revision > 0 && ` · ${r.needs_revision} needs revision`}
                      {r.pending > 0 && ` · ${r.pending} pending review`}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-navy transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Assigned Mentor-Entrepreneur Pairings Section                       */
/* ------------------------------------------------------------------ */

function AssignedPairingsSection({
  cohort,
  cohortLoading,
  mentors,
  onReview,
}: {
  cohort: IncubationCohortRow[];
  cohortLoading: boolean;
  mentors: any[];
  onReview: (c: IncubationCohortRow) => void;
}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "completed">("all");
  const [viewMode, setViewMode] = useState<"grouped" | "table">("grouped");
  const [expandedMentorIds, setExpandedMentorIds] = useState<Set<string>>(new Set());

  const toggleMentorExpanded = (mentorId: string) => {
    setExpandedMentorIds((prev) => {
      const next = new Set(prev);
      if (next.has(mentorId)) {
        next.delete(mentorId);
      } else {
        next.add(mentorId);
      }
      return next;
    });
  };

  // All pairs that have an assigned mentor
  const assignedList = useMemo(() => {
    return cohort.filter((c) => !!c.mentor_id);
  }, [cohort]);

  // Filtered by search & status
  const filteredList = useMemo(() => {
    return assignedList.filter((c) => {
      const assignedMentor = mentors.find((m) => m.user_id === c.mentor_id);
      const mentorName = (assignedMentor?.profiles?.full_name ?? "").toLowerCase();
      const menteeName = (c.mentee?.full_name ?? "").toLowerCase();
      const ventureName = (c.ventures?.business_name ?? "").toLowerCase();
      const sector = (c.ventures?.sector ?? "").toLowerCase();
      const q = searchTerm.toLowerCase().trim();

      const matchesSearch =
        !q ||
        mentorName.includes(q) ||
        menteeName.includes(q) ||
        ventureName.includes(q) ||
        sector.includes(q);

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && c.status === "active") ||
        (statusFilter === "completed" && c.status === "completed");

      return matchesSearch && matchesStatus;
    });
  }, [assignedList, mentors, searchTerm, statusFilter]);

  // Group filtered results by mentor
  const groupedByMentor = useMemo(() => {
    const map = new Map<string, IncubationCohortRow[]>();
    for (const item of filteredList) {
      if (!item.mentor_id) continue;
      const cur = map.get(item.mentor_id) || [];
      cur.push(item);
      map.set(item.mentor_id, cur);
    }

    const groups: { mentor: any; pairs: IncubationCohortRow[] }[] = [];
    map.forEach((pairs, mentorId) => {
      const mentorObj = mentors.find((m) => m.user_id === mentorId) || {
        user_id: mentorId,
        profiles: { full_name: "Assigned Mentor" },
        expertise: [],
        mentorship_capacity: 3,
      };
      groups.push({ mentor: mentorObj, pairs });
    });

    groups.sort((a, b) =>
      (a.mentor.profiles?.full_name || "").localeCompare(b.mentor.profiles?.full_name || ""),
    );
    return groups;
  }, [filteredList, mentors]);

  const uniqueMentorsCount = new Set(assignedList.map((c) => c.mentor_id).filter(Boolean)).size;
  const avgLoad =
    uniqueMentorsCount > 0 ? (assignedList.length / uniqueMentorsCount).toFixed(1) : "0";

  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <SectionTitle
          title="Assigned Mentorship Pairings"
          subtitle="Real-time view of entrepreneurs matched with verified mentors across the 8-stage incubation pathway."
        />
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className="flex rounded-lg border border-border bg-white p-0.5 shadow-sm">
            <button
              onClick={() => setViewMode("grouped")}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition ${
                viewMode === "grouped"
                  ? "bg-navy text-white shadow-xs"
                  : "text-muted-foreground hover:text-navy"
              }`}
            >
              <LayoutGrid className="size-3.5" />
              Grouped by Mentor
            </button>
            <button
              onClick={() => setViewMode("table")}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition ${
                viewMode === "table"
                  ? "bg-navy text-white shadow-xs"
                  : "text-muted-foreground hover:text-navy"
              }`}
            >
              <ListFilter className="size-3.5" />
              Table View
            </button>
          </div>
        </div>
      </div>

      {/* KPI Stats Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="rounded-xl border border-border bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase text-muted-foreground">
            <Users className="size-4 text-navy" />
            Total Active Pairings
          </div>
          <div className="mt-2 text-2xl font-bold font-display text-navy">
            {assignedList.length}
          </div>
          <div className="text-[11px] text-muted-foreground mt-0.5">Matched entrepreneurs</div>
        </div>
        <div className="rounded-xl border border-border bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase text-muted-foreground">
            <UserCheck className="size-4 text-emerald-600" />
            Active Mentors
          </div>
          <div className="mt-2 text-2xl font-bold font-display text-emerald-700">
            {uniqueMentorsCount}
          </div>
          <div className="text-[11px] text-muted-foreground mt-0.5">Guiding ventures</div>
        </div>
        <div className="rounded-xl border border-border bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase text-muted-foreground">
            <Briefcase className="size-4 text-amber-600" />
            Avg. Mentees / Mentor
          </div>
          <div className="mt-2 text-2xl font-bold font-display text-amber-700">{avgLoad}</div>
          <div className="text-[11px] text-muted-foreground mt-0.5">Workload distribution</div>
        </div>
        <div className="rounded-xl border border-border bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase text-muted-foreground">
            <ShieldCheck className="size-4 text-blue-600" />
            Completed Graduates
          </div>
          <div className="mt-2 text-2xl font-bold font-display text-blue-700">
            {assignedList.filter((c) => c.status === "completed").length}
          </div>
          <div className="text-[11px] text-muted-foreground mt-0.5">Finished all 8 stages</div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="rounded-xl border border-border bg-white p-4 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search mentor, founder, venture, sector..."
            className="pl-9 h-9 text-xs"
          />
        </div>
        <div className="flex items-center gap-1.5 w-full sm:w-auto">
          {(["all", "active", "completed"] as const).map((s) => (
            <Button
              key={s}
              size="sm"
              variant={statusFilter === s ? "default" : "outline"}
              onClick={() => setStatusFilter(s)}
              className={`capitalize text-xs h-8 ${
                statusFilter === s
                  ? "bg-navy text-white"
                  : "border-border text-navy hover:bg-muted/50"
              }`}
            >
              {s === "all" ? "All Statuses" : s}
            </Button>
          ))}
          {searchTerm && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setSearchTerm("")}
              className="text-xs text-muted-foreground h-8"
            >
              Clear
            </Button>
          )}
        </div>
      </div>

      {/* Content Rendering */}
      {cohortLoading ? (
        <Skeleton className="h-48 rounded-xl" />
      ) : assignedList.length === 0 ? (
        <div className="rounded-xl border border-border bg-white p-12 text-center shadow-sm">
          <div className="grid size-12 place-items-center rounded-full bg-amber-50 text-amber-600 mx-auto mb-3">
            <Users className="size-6" />
          </div>
          <h3 className="font-display font-semibold text-navy text-lg">
            No Mentor Pairings Assigned Yet
          </h3>
          <p className="text-sm text-muted-foreground mt-1 max-w-md mx-auto">
            When entrepreneurs initiate the incubation pathway and are matched with mentors in the
            Matchmaking Queue, their active pairings will appear here.
          </p>
        </div>
      ) : filteredList.length === 0 ? (
        <div className="rounded-xl border border-border bg-white p-8 text-center shadow-sm">
          <p className="text-sm text-muted-foreground">
            No pairings match "{searchTerm}" with status "{statusFilter}".
          </p>
          <Button
            size="sm"
            variant="outline"
            className="mt-3 text-xs"
            onClick={() => {
              setSearchTerm("");
              setStatusFilter("all");
            }}
          >
            Reset Filters
          </Button>
        </div>
      ) : viewMode === "grouped" ? (
        /* Grouped by Mentor Card View */
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-muted-foreground px-1 pb-1">
            <span className="font-medium">
              {groupedByMentor.length} mentor{groupedByMentor.length === 1 ? "" : "s"} with active
              assignments &bull; Click any card to expand/collapse
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setExpandedMentorIds(new Set(groupedByMentor.map((g) => g.mentor.user_id)))
                }
                className="text-xs font-semibold text-navy hover:underline"
              >
                Expand all
              </button>
              <span>&bull;</span>
              <button
                type="button"
                onClick={() => setExpandedMentorIds(new Set())}
                className="text-xs font-semibold text-muted-foreground hover:text-navy hover:underline"
              >
                Collapse all
              </button>
            </div>
          </div>

          {groupedByMentor.map(({ mentor, pairs }) => {
            const capacity = mentor.mentorship_capacity ?? 3;
            const currentCount = pairs.length;
            const isAtCapacity = currentCount >= capacity;
            const isExpanded = expandedMentorIds.has(mentor.user_id);

            return (
              <div
                key={mentor.user_id}
                className="rounded-xl border border-border/80 bg-white shadow-xs overflow-hidden transition-all"
              >
                {/* Mentor Card Header - Clickable to expand/collapse */}
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => toggleMentorExpanded(mentor.user_id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      toggleMentorExpanded(mentor.user_id);
                    }
                  }}
                  className={`bg-gradient-to-r from-muted/40 via-muted/20 to-white px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 cursor-pointer hover:bg-muted/30 transition-colors select-none group ${
                    isExpanded ? "border-b border-border" : ""
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="size-11 rounded-full bg-navy/10 text-navy font-bold flex items-center justify-center text-sm ring-2 ring-white shadow-xs shrink-0 overflow-hidden">
                      {mentor.profiles?.profile_photo_url ? (
                        <img
                          src={mentor.profiles.profile_photo_url}
                          alt={mentor.profiles?.full_name}
                          className="size-full object-cover"
                        />
                      ) : (
                        <span>
                          {(mentor.profiles?.full_name ?? "M")
                            .split(" ")
                            .map((p: string) => p[0])
                            .slice(0, 2)
                            .join("")}
                        </span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-display font-bold text-navy text-base group-hover:text-gold transition-colors">
                          {mentor.profiles?.full_name ?? "Verified Mentor"}
                        </h3>
                        <Pill tone="navy" className="text-[10px]">
                          Mentor
                        </Pill>
                        {mentor.profiles?.county_location && (
                          <span className="text-xs text-muted-foreground">
                            · {mentor.profiles.county_location}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 mt-1">
                        {(mentor.expertise ?? []).slice(0, 3).map((exp: string) => (
                          <span
                            key={exp}
                            className="inline-block rounded bg-navy/5 px-2 py-0.5 text-[11px] font-medium text-navy border border-navy/10"
                          >
                            {exp}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Mentor Load Indicator & Expand/Collapse Toggle */}
                  <div className="flex items-center gap-3 self-end md:self-auto shrink-0">
                    <div className="text-right">
                      <div className="text-xs font-semibold text-navy">
                        {currentCount} assigned {currentCount === 1 ? "mentee" : "mentees"}
                      </div>
                      <div className="text-[11px] text-muted-foreground">
                        Capacity: {capacity} max
                      </div>
                    </div>
                    <Pill tone={isAtCapacity ? "warning" : "success"} className="text-xs font-bold">
                      {isAtCapacity ? "At Capacity" : `${capacity - currentCount} Available`}
                    </Pill>
                    <div className="flex items-center gap-1.5 rounded-full border border-border bg-white px-3 py-1.5 text-xs font-semibold text-navy transition-all group-hover:border-navy group-hover:bg-navy/5 shadow-2xs">
                      <span>{isExpanded ? "Hide Mentees" : "View Mentees"}</span>
                      <ChevronDown
                        className={`size-3.5 text-navy transition-transform duration-200 ${
                          isExpanded ? "rotate-180" : ""
                        }`}
                      />
                    </div>
                  </div>
                </div>

                {/* Assigned Mentees Cards (Only shown when expanded) */}
                {isExpanded && (
                  <div className="p-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 bg-muted/5 animate-in fade-in-50 duration-200">
                    {pairs.map((pair) => (
                      <div
                        key={pair.id}
                        className="rounded-xl border border-border/70 bg-white p-4 flex flex-col justify-between hover:border-gold/50 transition-colors shadow-xs"
                      >
                        <div className="space-y-3">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                                Assigned Founder
                              </span>
                              <div className="font-semibold text-navy text-sm">
                                {pair.mentee?.full_name ?? "Entrepreneur"}
                              </div>
                              {pair.mentee?.county_location && (
                                <div className="text-xs text-muted-foreground">
                                  {pair.mentee.county_location}
                                </div>
                              )}
                            </div>
                            <Pill
                              tone={ADMISSION_TONE[pair.status] ?? "gold"}
                              className="text-[11px] capitalize"
                            >
                              {ADMISSION_LABEL[pair.status] ?? pair.status}
                            </Pill>
                          </div>

                          {/* Venture Details */}
                          <div className="rounded-lg bg-surface/80 p-3 border border-border/60 space-y-1.5">
                            <div className="flex items-center gap-1.5">
                              <Building2 className="size-3.5 text-navy shrink-0" />
                              <span className="font-bold text-xs text-navy truncate">
                                {pair.ventures?.business_name ?? "Venture"}
                              </span>
                            </div>
                            <div className="flex flex-wrap gap-1 text-[10px]">
                              {pair.ventures?.sector && (
                                <span className="rounded bg-navy/5 px-1.5 py-0.5 text-navy font-medium">
                                  {pair.ventures.sector}
                                </span>
                              )}
                              {pair.ventures?.stage && (
                                <span className="rounded bg-gold/15 px-1.5 py-0.5 text-navy capitalize font-medium">
                                  {pair.ventures.stage.replace("_", " ")}
                                </span>
                              )}
                            </div>
                            {pair.ventures?.description && (
                              <p className="text-[11px] text-muted-foreground line-clamp-2">
                                {pair.ventures.description}
                              </p>
                            )}
                          </div>

                          <div className="text-[11px] text-muted-foreground flex items-center justify-between">
                            <span>Matched:</span>
                            <span className="font-medium text-navy">
                              {new Date(pair.created_at).toLocaleDateString()}
                            </span>
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="mt-4 pt-3 border-t border-border/60 flex items-center">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => onReview(pair)}
                            className="text-xs h-7 gap-1.5 w-full hover:border-navy text-navy font-medium"
                          >
                            <ArrowLeftRight className="size-3 text-gold" />
                            Reassign Mentor
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        /* Table View */
        <div className="rounded-xl border border-border bg-white shadow-sm overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground border-b border-border">
              <tr>
                <th className="px-4 py-3 text-left">Assigned Mentor</th>
                <th className="px-4 py-3 text-left">Founder / Mentee</th>
                <th className="px-4 py-3 text-left">Venture</th>
                <th className="px-4 py-3 text-left">Sector</th>
                <th className="px-4 py-3 text-left">Matched Date</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredList.map((pair) => {
                const assignedMentor = mentors.find((m) => m.user_id === pair.mentor_id);
                return (
                  <tr key={pair.id} className="hover:bg-muted/20 transition-colors">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-navy">
                        {assignedMentor?.profiles?.full_name ?? "Assigned Mentor"}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {(assignedMentor?.expertise ?? []).slice(0, 2).join(", ") || "Mentor"}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-medium text-navy">
                      <div>{pair.mentee?.full_name ?? "Founder"}</div>
                      <div className="text-xs text-muted-foreground">
                        {pair.mentee?.county_location ?? "Kenya"}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-bold text-navy">
                        {pair.ventures?.business_name ?? "—"}
                      </div>
                      <div className="text-xs text-muted-foreground capitalize">
                        {pair.ventures?.stage?.replace("_", " ") ?? "Idea"}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Pill tone="navy" className="text-xs">
                        {pair.ventures?.sector ?? "Technology"}
                      </Pill>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground text-xs whitespace-nowrap">
                      {new Date(pair.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      <Pill tone={ADMISSION_TONE[pair.status] ?? "gold"} className="capitalize">
                        {ADMISSION_LABEL[pair.status] ?? pair.status}
                      </Pill>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => onReview(pair)}
                          className="text-xs h-7 gap-1 hover:border-navy text-navy font-medium"
                        >
                          <ArrowLeftRight className="size-3 text-gold" />
                          Reassign Mentor
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Incubation Cohort Section                                          */
/* ------------------------------------------------------------------ */

function IncubationCohortSection({
  cohort,
  cohortLoading,
  mentors,
  onReview,
}: {
  cohort: IncubationCohortRow[];
  cohortLoading: boolean;
  mentors: any[];
  onReview: (c: IncubationCohortRow) => void;
}) {
  const setDemoDay = useSetDemoDaySelection();

  const toggleDemoDay = (c: IncubationCohortRow) => {
    setDemoDay.mutate(
      { matchId: c.id, selected: !c.selected_for_demo_day },
      {
        onSuccess: () =>
          toast.success(
            c.selected_for_demo_day
              ? "Removed from demo day."
              : `${c.ventures?.business_name ?? "Venture"} selected for demo day.`,
          ),
        onError: (err: Error) => toast.error(err.message || "Could not update this."),
      },
    );
  };

  return (
    <section>
      <SectionTitle
        title="Incubation cohort"
        subtitle="Admit, waitlist, assign mentors, or select ventures for Demo Day."
      />
      {cohortLoading ? (
        <Skeleton className="h-40 rounded-xl" />
      ) : cohort.length === 0 ? (
        <EmptyHint>
          <Users className="mx-auto mb-2 size-6 text-muted-foreground" /> No ventures are in the
          incubation pathway yet.
        </EmptyHint>
      ) : (
        <div className="card-soft overflow-x-auto bg-white rounded-xl shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-4 py-3 text-left">Venture</th>
                <th className="px-4 py-3 text-left">Founder</th>
                <th className="px-4 py-3 text-left">Mentor</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-left">Demo day</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {cohort.map((c) => {
                const assignedMentor = mentors.find((m) => m.user_id === c.mentor_id);
                return (
                  <tr key={c.id} className="hover:bg-muted/30">
                    <td className="px-4 py-3 font-medium text-navy">
                      <div>
                        <span className="font-bold">{c.ventures?.business_name ?? "—"}</span>
                        <div className="text-xs text-muted-foreground">{c.ventures?.sector}</div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-navy font-medium">
                      {c.mentee?.full_name ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {assignedMentor?.profiles?.full_name ? (
                        <span className="font-medium text-navy">
                          {assignedMentor.profiles.full_name}
                        </span>
                      ) : (
                        <span className="text-amber-600 font-semibold text-xs">Unassigned</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <Pill
                        tone={ADMISSION_TONE[c.status] ?? "gold"}
                        title={c.admin_notes ?? undefined}
                      >
                        {ADMISSION_LABEL[c.status] ?? c.status}
                      </Pill>
                    </td>
                    <td className="px-4 py-3">
                      {c.status === "active" || c.status === "completed" ? (
                        <button
                          onClick={() => toggleDemoDay(c)}
                          disabled={setDemoDay.isPending}
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium transition ${
                            c.selected_for_demo_day
                              ? "border-gold bg-gold/15 text-navy"
                              : "border-border text-muted-foreground hover:border-gold/40"
                          }`}
                        >
                          <Star
                            className={`size-3.5 ${c.selected_for_demo_day ? "fill-gold" : ""}`}
                          />
                          {c.selected_for_demo_day ? "Selected" : "Select"}
                        </button>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button size="sm" variant="outline" onClick={() => onReview(c)}>
                        Review
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Admission Decision Dialog                                          */
/* ------------------------------------------------------------------ */

const DECISION_OPTIONS: {
  value: "active" | "waitlisted" | "needs_more_info" | "terminated";
  label: string;
}[] = [
  { value: "active", label: "Admit" },
  { value: "waitlisted", label: "Waitlist" },
  { value: "needs_more_info", label: "Ask for more information" },
  { value: "terminated", label: "Decline" },
];

function AdmissionDecisionDialog({
  match,
  mentors,
  onClose,
}: {
  match: IncubationCohortRow | null;
  mentors: any[];
  onClose: () => void;
}) {
  const decide = useDecideIncubationAdmission();
  const [status, setStatus] = useState<"active" | "waitlisted" | "needs_more_info" | "terminated">(
    "active",
  );
  const [notes, setNotes] = useState("");
  const [selectedMentor, setSelectedMentor] = useState<string>("");

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      onClose();
      setStatus("active");
      setNotes("");
      setSelectedMentor("");
    } else if (match) {
      setStatus(
        match.status === "waitlisted" ||
          match.status === "needs_more_info" ||
          match.status === "terminated"
          ? match.status
          : "active",
      );
      setNotes(match.admin_notes ?? "");
      setSelectedMentor(match.mentor_id ?? "");
    }
  };

  const handleSubmit = () => {
    if (!match) return;
    decide.mutate(
      {
        matchId: match.id,
        status,
        adminNotes: notes.trim() || undefined,
        mentorId: selectedMentor || undefined,
      },
      {
        onSuccess: () => {
          toast.success("Decision recorded and the applicant notified.");
          handleOpenChange(false);
        },
        onError: (err: Error) => toast.error(err.message || "Could not record this decision."),
      },
    );
  };

  return (
    <Dialog open={!!match} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Review {match?.ventures?.business_name ?? "application"}</DialogTitle>
          <DialogDescription>
            {match?.mentee?.full_name ?? "This applicant"} will be notified of your decision.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <Select value={status} onValueChange={(v) => setStatus(v as typeof status)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {DECISION_OPTIONS.map((o) => (
                  <SelectItem key={o.value} value={o.value}>
                    {o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {status === "active" && (
            <div className="space-y-2">
              <Label>Assign Mentor</Label>
              <Select value={selectedMentor} onValueChange={setSelectedMentor}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a mentor..." />
                </SelectTrigger>
                <SelectContent>
                  {mentors
                    .filter((m) => m.approval_status === "approved")
                    .map((m) => (
                      <SelectItem key={m.user_id} value={m.user_id}>
                        {m.profiles?.full_name} ({(m.expertise ?? []).slice(0, 2).join(", ")})
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="space-y-2">
            <Label>Notes (Optional)</Label>
            <Textarea
              placeholder="Internal notes or feedback for the applicant"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => handleOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={decide.isPending}
            className="bg-navy text-white hover:bg-navy/90 font-semibold"
          >
            {decide.isPending ? (
              <>
                <Loader2 className="size-4 mr-1.5 animate-spin" />
                Saving decision...
              </>
            ) : (
              "Save decision"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
