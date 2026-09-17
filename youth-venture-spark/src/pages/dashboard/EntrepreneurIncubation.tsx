import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  BreadcrumbLink,
} from "@/components/ui/breadcrumb";
import { SectionTitle, Pill, Progress, EmptyHint } from "@/components/shared";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/app/auth-context";
import { useMyMentorshipMatches } from "@/hooks/useMentorship";
import {
  useIncubationPrograms,
  useIncubationMilestones,
  useSubmitMilestone,
  useIncubationSubmissions,
} from "@/hooks/useIncubation";
import { useMyVentures } from "@/hooks/useMarketplace";
import { supabase } from "@/lib/client";
import { toast } from "sonner";
import {
  Rocket,
  Target,
  CheckCircle2,
  Circle,
  Clock,
  MessageSquare,
  ExternalLink,
  GraduationCap,
} from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export default function EntrepreneurIncubation() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { data: matches = [], isLoading: matchesLoading } = useMyMentorshipMatches();
  const { data: ventures = [], isLoading: venturesLoading } = useMyVentures();

  const { data: programs = [] } = useIncubationPrograms();
  const programId = programs[0]?.id;
  const { data: milestones = [], isLoading: milestonesLoading } =
    useIncubationMilestones(programId);

  const incubationMatch = useMemo(() => {
    return matches.find((m) => m.pathway === "virtual_incubation");
  }, [matches]);

  const primaryVenture = useMemo(() => {
    if (incubationMatch?.venture_id) {
      return ventures.find((v) => v.id === incubationMatch.venture_id);
    }
    return null;
  }, [ventures, incubationMatch]);

  const { data: submissions = [], isLoading: submissionsLoading } = useIncubationSubmissions(
    primaryVenture?.id,
  );

  const submitMilestone = useSubmitMilestone();
  const [selectedMilestone, setSelectedMilestone] = useState<string | null>(null);
  const [submissionUrl, setSubmissionUrl] = useState("");
  const [isSubmitOpen, setIsSubmitOpen] = useState(false);

  const handleOpenSubmit = (milestoneId: string) => {
    setSelectedMilestone(milestoneId);
    setSubmissionUrl("");
    setIsSubmitOpen(true);
  };

  const handleSubmitMilestone = async () => {
    if (!selectedMilestone || !primaryVenture) return;
    try {
      await submitMilestone.mutateAsync({
        venture_id: primaryVenture.id,
        milestone_id: selectedMilestone,
        submission_file_url: submissionUrl || undefined,
      });
      toast.success("Milestone submitted successfully!");
      setIsSubmitOpen(false);
    } catch (err: any) {
      toast.error("Failed to submit milestone", { description: err.message });
    }
  };

  const initiatePathway = useMutation({
    mutationFn: async (ventureId: string | null) => {
      const { data, error } = await supabase
        .from("mentorship_matches")
        .insert({
          mentee_id: user!.id,
          venture_id: ventureId,
          pathway: "virtual_incubation",
          status: "pending",
        } as any)
        .select("*")
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["mentorship_matches"] });
      toast.success("Pathway initiated! The admin team is matching you with a mentor.");
    },
  });

  const isLoading = matchesLoading || venturesLoading || milestonesLoading || submissionsLoading;

  if (isLoading) {
    return (
      <AppShell>
        <div className="flex h-[50vh] items-center justify-center">
          <div className="size-8 animate-spin rounded-full border-4 border-navy border-t-transparent" />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <Breadcrumb className="mb-6">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link to="/dashboard">Dashboard</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Incubation Pathway</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-navy">Incubation Pathway</h1>
        <p className="mt-2 text-lg text-muted-foreground">
          The 8-stage guided accelerator program to build, validate, and scale your venture.
        </p>
      </div>

      {!incubationMatch ? (
        <div className="card-soft p-8 text-center flex flex-col items-center">
          <Rocket className="size-16 text-gold mb-6" />
          <h2 className="font-display text-2xl font-bold text-navy mb-3">
            Ready to accelerate your journey?
          </h2>
          <p className="max-w-xl text-muted-foreground mb-8">
            Join the 8-stage YERH Incubation Pathway. You will be matched with an expert mentor who
            will guide you from Idea Validation all the way to Investment Readiness.
          </p>
          <Button
            size="lg"
            className="bg-navy text-white hover:bg-navy/90 text-lg px-8 py-6 h-auto"
            onClick={() => initiatePathway.mutate(primaryVenture?.id || null)}
            disabled={initiatePathway.isPending}
          >
            {initiatePathway.isPending ? "Initiating..." : "Initiate Pathway"}
          </Button>
        </div>
      ) : !incubationMatch.mentor_id || incubationMatch.status === "pending" ? (
        <div className="card-soft p-8 text-center flex flex-col items-center bg-navy/5 border-navy/10">
          <Clock className="size-16 text-navy mb-6 animate-pulse" />
          <h2 className="font-display text-2xl font-bold text-navy mb-3">Application Received</h2>
          <p className="max-w-xl text-muted-foreground">
            You have successfully initiated the pathway for{" "}
            <strong>{primaryVenture?.business_name}</strong>. Our admin team is currently reviewing
            your profile to hand-pick and auto-assign the perfect expert mentor for your specific
            stage and sector.
          </p>
          <Pill tone="gold" className="mt-6 px-4 py-2 text-sm uppercase tracking-widest font-bold">
            Matching in Progress
          </Pill>
        </div>
      ) : (
        <div className="space-y-8">
          <div className="card-soft p-6 bg-navy text-white">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <Pill tone="gold" className="mb-3 uppercase tracking-widest text-[10px] font-bold">
                  Active Program
                </Pill>
                <h2 className="font-display text-2xl font-bold">{primaryVenture?.business_name}</h2>
                <p className="text-white/80 mt-1 flex items-center gap-2">
                  <GraduationCap className="size-4" /> Matched with Mentor
                </p>
              </div>
              <Button
                asChild
                variant="outline"
                className="bg-white/10 text-white border-white/20 hover:bg-white/20"
              >
                <Link to="/network">
                  <MessageSquare className="size-4 mr-2" /> Cohort Chat
                </Link>
              </Button>
            </div>
          </div>

          <SectionTitle title="Your Incubation Journey" />

          <div className="grid gap-4">
            {(() => {
              const sortedMilestones =
                milestones.length > 0
                  ? [...milestones].sort((a, b) => a.stage_number - b.stage_number)
                  : ([
                      { id: "mock-1", stage_number: 1, stage_name: "Onboarding and Baseline" },
                      {
                        id: "mock-2",
                        stage_number: 2,
                        stage_name: "Problem and Customer Validation",
                      },
                      { id: "mock-3", stage_number: 3, stage_name: "Business Model Design" },
                      {
                        id: "mock-4",
                        stage_number: 4,
                        stage_name: "Product / Service Development",
                      },
                      { id: "mock-5", stage_number: 5, stage_name: "Market Access and Sales" },
                      {
                        id: "mock-6",
                        stage_number: 6,
                        stage_name: "Financial and Operations Readiness",
                      },
                      {
                        id: "mock-7",
                        stage_number: 7,
                        stage_name: "Pitch and Investment Readiness",
                      },
                      { id: "mock-8", stage_number: 8, stage_name: "Graduation and Follow-up" },
                    ] as any[]);

              let foundCurrent = false;

              return sortedMilestones.map((milestone) => {
                const stageNumber = milestone.stage_number;
                const sub = submissions.find((s) => s.milestone_id === milestone.id);

                let status = "locked";
                if (sub) {
                  if (sub.status === "approved") status = "approved";
                  else if (sub.status === "pending") status = "pending";
                  else if (sub.status === "rejected") status = "rejected";
                }

                if (status === "locked" && !foundCurrent) {
                  status = "current";
                  foundCurrent = true;
                } else if (status === "rejected" && !foundCurrent) {
                  foundCurrent = true;
                }

                const isCurrent = status === "current" || status === "rejected";
                const isApproved = status === "approved";
                const isPending = status === "pending";

                return (
                  <div
                    key={stageNumber}
                    className={`card-soft p-5 flex items-start gap-4 transition-all ${isCurrent ? "border-gold shadow-md" : isApproved ? "opacity-70" : isPending ? "border-navy/30" : "opacity-50"}`}
                  >
                    <div className="shrink-0 mt-1">
                      {isApproved ? (
                        <CheckCircle2 className="size-6 text-emerald-500" />
                      ) : isCurrent ? (
                        <Circle className="size-6 text-gold fill-gold/20" />
                      ) : isPending ? (
                        <Clock className="size-6 text-navy" />
                      ) : (
                        <Circle className="size-6 text-muted-foreground" />
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                        <h3
                          className={`font-bold ${isCurrent ? "text-navy text-lg" : "text-navy/80"}`}
                        >
                          Stage {stageNumber}: {milestone.stage_name}
                        </h3>
                        <div className="flex items-center gap-2">
                          {isCurrent && <Pill tone="gold">In Progress</Pill>}
                          {isPending && <Pill tone="navy">Pending Review</Pill>}
                          {isApproved && <Pill tone="default">Completed</Pill>}
                          {status === "rejected" && <Pill tone="danger">Needs Revision</Pill>}

                          {isCurrent && (
                            <Button
                              size="sm"
                              variant="default"
                              className="bg-navy text-white hover:bg-navy/90"
                              onClick={() => handleOpenSubmit(milestone.id)}
                            >
                              Submit Milestone
                            </Button>
                          )}
                        </div>
                      </div>
                      {(milestone as any).required_output_description && (
                        <p className="mt-2 text-sm text-muted-foreground whitespace-pre-line">
                          {(milestone as any).required_output_description.split("|||").pop()}
                        </p>
                      )}
                    </div>
                  </div>
                );
              });
            })()}
          </div>
        </div>
      )}

      <Dialog open={isSubmitOpen} onOpenChange={setIsSubmitOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Submit Milestone</DialogTitle>
            <DialogDescription>
              Provide a link to your work (e.g. Google Doc, Pitch Deck, Video) for your mentor to
              review.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="url">Submission Link (Optional)</Label>
              <Input
                id="url"
                type="url"
                placeholder="https://..."
                value={submissionUrl}
                onChange={(e) => setSubmissionUrl(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsSubmitOpen(false)}>
              Cancel
            </Button>
            <Button
              className="bg-navy text-white hover:bg-navy/90"
              onClick={handleSubmitMilestone}
              disabled={submitMilestone.isPending}
            >
              {submitMilestone.isPending ? "Submitting..." : "Submit"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
