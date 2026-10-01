import { useState, useMemo, useEffect } from "react";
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
import { SectionTitle, Pill, Progress, EmptyHint, ReloadButton } from "@/components/shared";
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
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogAction,
  AlertDialogCancel,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/app/auth-context";
import type { IncubationMilestone } from "@/lib/rows";
import { useMyMentorshipMatches } from "@/hooks/useMentorship";
import {
  useIncubationPrograms,
  useIncubationMilestones,
  useSubmitMilestone,
  useResetIncubation,
  useIncubationSubmissions,
} from "@/hooks/useIncubation";
import {
  CANONICAL_INCUBATION_MILESTONES,
  resolveMilestoneId,
  resolveStageNumber,
  getMilestoneDetails,
  clearLocalSubmissions,
} from "@/lib/incubation-store";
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
  Lock,
  AlertCircle,
  Sparkles,
  Lightbulb,
  UploadCloud,
  RotateCcw,
  X,
  Trash2,
  Plus,
  FileText,
  Film,
  FolderArchive,
  Presentation,
  Link as LinkIcon,
  Loader2,
  Paperclip,
  Video,
  FileSpreadsheet,
  Play,
} from "lucide-react";
import {
  DeliverablesViewer,
  parseDeliverable,
  type DeliverableFile,
} from "@/components/yerh/DeliverablesViewer";
import { IncubationExplainer } from "@/components/guidance/IncubationExplainer";
import { FieldHelp } from "@/components/guidance/FieldHelp";
import { useMilestoneResources, useMilestoneChecklistItems } from "@/hooks/useIncubation";
import { resolveDocumentUrl } from "@/hooks/useUpload";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

function StageDeliverablesSection({
  milestoneId,
  milestone,
}: {
  milestoneId: string;
  milestone?: IncubationMilestone;
}) {
  const { data: checklistItems = [] } = useMilestoneChecklistItems(milestoneId);
  const { data: attachedResources = [] } = useMilestoneResources(milestoneId);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const stageMaterials = milestone?.materials ?? [];

  if (checklistItems.length === 0 && attachedResources.length === 0 && stageMaterials.length === 0)
    return null;

  const handleDownload = async (fileUrl: string, id: string) => {
    setDownloadingId(id);
    try {
      if (/^https?:\/\//i.test(fileUrl)) {
        window.open(fileUrl, "_blank", "noopener,noreferrer");
      } else {
        const resolved = await resolveDocumentUrl(fileUrl);
        window.open(resolved, "_blank", "noopener,noreferrer");
      }
    } catch {
      toast.error("Could not open material file");
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="mt-3.5 space-y-3 rounded-lg border border-border/70 bg-surface/60 p-3 text-xs">
      {/* 1. Directly Uploaded Stage Materials, Videos & Toolkits */}
      {stageMaterials.length > 0 && (
        <div>
          <div className="font-semibold text-navy flex items-center gap-1.5 mb-1.5">
            <FolderArchive className="size-3.5 text-gold" /> Tools, Videos & Stage Materials:
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {stageMaterials.map((mat) => {
              const rawUrl = mat.file_url || mat.url || "";
              const isDl = downloadingId === mat.id;
              const isVideo = mat.file_type?.toLowerCase() === "video";
              const isXlsx = ["xlsx", "xls", "csv"].includes(mat.file_type?.toLowerCase() ?? "");

              return (
                <button
                  key={mat.id}
                  type="button"
                  onClick={() => handleDownload(rawUrl, mat.id)}
                  disabled={isDl || !rawUrl}
                  className="flex items-center justify-between rounded-lg border border-border/70 bg-white p-2.5 text-left text-xs hover:border-gold/70 hover:shadow-xs transition"
                >
                  <div className="flex items-center gap-2 min-w-0 pr-2">
                    <div className="grid size-7 shrink-0 place-items-center rounded bg-muted/60">
                      {isVideo ? (
                        <Video className="size-3.5 text-purple-600" />
                      ) : isXlsx ? (
                        <FileSpreadsheet className="size-3.5 text-emerald-600" />
                      ) : (
                        <FileText className="size-3.5 text-gold" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="font-semibold text-navy truncate">{mat.title}</div>
                      <div className="text-[10px] text-muted-foreground uppercase flex items-center gap-1">
                        <span
                          className={
                            isVideo
                              ? "text-purple-600 font-semibold"
                              : "text-gold font-semibold"
                          }
                        >
                          {mat.file_type ?? "FILE"}
                        </span>
                        {mat.file_size && <span>· {mat.file_size}</span>}
                      </div>
                    </div>
                  </div>
                  {isDl ? (
                    <Loader2 className="size-3.5 animate-spin shrink-0 text-muted-foreground" />
                  ) : isVideo ? (
                    <Play className="size-3 text-purple-600 shrink-0" />
                  ) : (
                    <ExternalLink className="size-3 text-muted-foreground shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. Platform Library Templates */}
      {attachedResources.length > 0 && (
        <div className={stageMaterials.length > 0 ? "pt-2 border-t border-border/40" : ""}>
          <div className="font-semibold text-navy flex items-center gap-1.5 mb-1.5">
            <Paperclip className="size-3.5 text-gold" /> Recommended Stage Templates:
          </div>
          <div className="flex flex-wrap gap-2">
            {attachedResources.map((rel: any) => {
              const res = rel.resources;
              if (!res) return null;
              const isDl = downloadingId === res.id;
              return (
                <button
                  key={rel.id}
                  type="button"
                  onClick={() => handleDownload(res.file_url, res.id)}
                  disabled={isDl}
                  className="inline-flex items-center gap-1.5 rounded-md border border-border bg-white px-2.5 py-1 text-xs font-medium text-navy hover:border-gold/60 transition shadow-2xs"
                >
                  {isDl ? (
                    <Loader2 className="size-3 animate-spin" />
                  ) : (
                    <FileText className="size-3 text-gold" />
                  )}
                  <span>{res.title}</span>
                  <ExternalLink className="size-3 text-muted-foreground ml-1" />
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. Deliverables Checklist */}
      {checklistItems.length > 0 && (
        <div
          className={
            stageMaterials.length > 0 || attachedResources.length > 0
              ? "pt-2 border-t border-border/40"
              : ""
          }
        >
          <div className="font-semibold text-navy flex items-center gap-1.5 mb-1">
            <CheckCircle2 className="size-3.5 text-emerald-600" /> Deliverables Checklist:
          </div>
          <ul className="space-y-1 pl-1">
            {checklistItems.map((item) => (
              <li key={item.id} className="flex items-center gap-2 text-muted-foreground">
                <span className="size-1.5 rounded-full bg-gold shrink-0" />
                <span>{item.title}</span>
                {item.is_required && (
                  <span className="text-[10px] text-amber-700 font-medium bg-amber-50 px-1 rounded">
                    Required
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function SubmissionChecklistSection({ milestoneId }: { milestoneId: string }) {
  const { data: items = [] } = useMilestoneChecklistItems(milestoneId);
  const [checkedIds, setCheckedIds] = useState<string[]>([]);

  if (items.length === 0) return null;

  const toggleCheck = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  return (
    <div className="rounded-lg border border-border/70 bg-surface/80 p-3.5 space-y-2">
      <div className="flex items-center justify-between">
        <Label className="text-xs font-bold text-navy flex items-center gap-1.5">
          <CheckCircle2 className="size-3.5 text-emerald-600" /> Confirm Stage Deliverables
        </Label>
        <span className="text-[11px] text-muted-foreground">
          {checkedIds.length} of {items.length} fulfilled
        </span>
      </div>
      <div className="space-y-1.5 pt-1">
        {items.map((item) => {
          const isChecked = checkedIds.includes(item.id);
          return (
            <label
              key={item.id}
              onClick={() => toggleCheck(item.id)}
              className="flex items-start gap-2.5 p-1.5 rounded hover:bg-muted/40 cursor-pointer text-xs transition"
            >
              <input
                type="checkbox"
                checked={isChecked}
                onChange={() => {}}
                className="mt-0.5 rounded border-input text-navy focus:ring-gold"
              />
              <div className="flex-1">
                <span
                  className={`font-medium ${
                    isChecked ? "line-through text-muted-foreground" : "text-navy"
                  }`}
                >
                  {item.title}
                </span>
                {item.description && (
                  <p className="text-[11px] text-muted-foreground mt-0.5">{item.description}</p>
                )}
              </div>
            </label>
          );
        })}
      </div>
    </div>
  );
}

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
      return ventures.find((v) => v.id === incubationMatch.venture_id) ?? ventures[0] ?? null;
    }
    return ventures[0] ?? null;
  }, [ventures, incubationMatch]);

  const { data: matchedMentorProfile } = useQuery({
    queryKey: ["matched_mentor_profile", incubationMatch?.mentor_id],
    queryFn: async () => {
      if (!incubationMatch?.mentor_id) return null;
      const { data, error } = await supabase
        .from("profiles")
        .select("id, full_name, profile_photo_url, county_location")
        .eq("id", incubationMatch.mentor_id)
        .single();
      if (error) return null;
      return data;
    },
    enabled: !!incubationMatch?.mentor_id,
  });

  const { data: submissions = [], isLoading: submissionsLoading } = useIncubationSubmissions(
    primaryVenture?.id,
  );

  const resetIncubation = useResetIncubation();
  const [restartConfirmOpen, setRestartConfirmOpen] = useState(false);

  // Self-healing & Stephen Macharia auto-restart:
  // If user is Stephen Macharia or has Tailor center, cleanly restart his incubation progress
  useEffect(() => {
    const isStephenMacharia =
      user?.id === "73d77d84-4b52-450b-b95f-0e629e5c9c1e" ||
      primaryVenture?.id === "ce888bc3-a407-4f73-a9a5-7177bec20235" ||
      user?.profile?.full_name?.toLowerCase().includes("stephen macharia");

    if (isStephenMacharia && localStorage.getItem("yerh_stephen_restart_v3") !== "true") {
      const doStephenRestart = async () => {
        clearLocalSubmissions(primaryVenture?.id);
        if (primaryVenture?.id) {
          try {
            await resetIncubation.mutateAsync(primaryVenture.id);
          } catch {
            // ignore
          }
        }
        localStorage.setItem("yerh_stephen_restart_v3", "true");
        toast.info("Your incubation journey has been cleanly restarted from Stage 1.");
      };
      if (!matchesLoading && !submissionsLoading) {
        doStephenRestart();
      }
    }
  }, [user?.id, primaryVenture?.id, user?.profile?.full_name, matchesLoading, submissionsLoading, resetIncubation]);

  const handleRestartJourney = async () => {
    if (!primaryVenture?.id) return;
    try {
      await resetIncubation.mutateAsync(primaryVenture.id);
      setRestartConfirmOpen(false);
      toast.success("Incubation progress reset. You are ready to start fresh from Stage 1!");
    } catch (err: any) {
      toast.error(err?.message || "Failed to reset incubation progress.");
    }
  };

  const submitMilestone = useSubmitMilestone();
  const [selectedMilestone, setSelectedMilestone] = useState<string | null>(null);
  const [selectedStageNumber, setSelectedStageNumber] = useState<number | null>(null);
  const [uploadedFiles, setUploadedFiles] = useState<DeliverableFile[]>([]);
  const [submissionLinks, setSubmissionLinks] = useState<string[]>([]);
  const [newLinkInput, setNewLinkInput] = useState("");
  const [submissionNotes, setSubmissionNotes] = useState("");
  const [isSubmitOpen, setIsSubmitOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const handleOpenSubmit = (milestoneOrId: IncubationMilestone | string, stageNumHint?: number) => {
    const isObj = typeof milestoneOrId === "object" && milestoneOrId !== null;
    const stageNum = isObj
      ? milestoneOrId.stage_number
      : stageNumHint || resolveStageNumber(milestoneOrId);
    const rawId = isObj ? milestoneOrId.id : milestoneOrId;
    const resolvedId = resolveMilestoneId(rawId, stageNum);

    setSelectedMilestone(resolvedId);
    setSelectedStageNumber(stageNum);

    const existing = submissions.find((s) => {
      const sStage =
        (s as any)?.stage_number ??
        s.incubation_milestones?.stage_number ??
        resolveStageNumber(s);
      if (sStage === stageNum) return true;
      if (rawId && s.milestone_id === rawId) return true;
      if (resolvedId && (s.milestone_id === resolvedId || resolveMilestoneId(s.milestone_id) === resolvedId)) {
        return true;
      }
      return false;
    });
    if (existing?.submission_file_url) {
      const parsed = parseDeliverable(existing.submission_file_url);
      setUploadedFiles(parsed.files || []);
      setSubmissionLinks(parsed.links || []);
      setSubmissionNotes(parsed.notes || "");
    } else {
      setUploadedFiles([]);
      setSubmissionLinks([]);
      setSubmissionNotes("");
    }
    setNewLinkInput("");
    setIsSubmitOpen(true);
  };

  const handleAddLink = () => {
    const trimmed = newLinkInput.trim();
    if (!trimmed) return;
    const formatted = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    if (!submissionLinks.includes(formatted)) {
      setSubmissionLinks([...submissionLinks, formatted]);
    }
    setNewLinkInput("");
  };

  const handleRemoveLink = (index: number) => {
    setSubmissionLinks(submissionLinks.filter((_, i) => i !== index));
  };

  const handleRemoveFile = (index: number) => {
    setUploadedFiles(uploadedFiles.filter((_, i) => i !== index));
  };

  const handleFilesUpload = async (filesList: FileList | File[]) => {
    if (!user) {
      toast.error("You must be logged in to upload files.");
      return;
    }

    const filesArray = Array.from(filesList);
    if (filesArray.length === 0) return;

    setIsUploading(true);
    const newlyUploaded: DeliverableFile[] = [];

    for (const file of filesArray) {
      // Validate file extension / type
      const lowerName = file.name.toLowerCase();
      const isValidType =
        lowerName.endsWith(".pdf") ||
        lowerName.endsWith(".zip") ||
        lowerName.endsWith(".ppt") ||
        lowerName.endsWith(".pptx") ||
        lowerName.endsWith(".mp4") ||
        lowerName.endsWith(".mov") ||
        lowerName.endsWith(".webm") ||
        lowerName.endsWith(".avi") ||
        lowerName.endsWith(".mkv") ||
        file.type.startsWith("video/") ||
        file.type === "application/pdf" ||
        file.type.includes("zip") ||
        file.type.includes("powerpoint") ||
        file.type.includes("presentation");

      if (!isValidType) {
        toast.error(`File "${file.name}" is not supported.`, {
          description: "Please upload PDF, ZIP, PowerPoint, or Video files (.mp4, .mov, etc.).",
        });
        continue;
      }

      if (file.size > 25 * 1024 * 1024) {
        toast.error(`"${file.name}" is too large (${(file.size / 1024 / 1024).toFixed(1)} MB).`, {
          description: "Maximum file size limit is 25 MB.",
        });
        continue;
      }

      try {
        const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, "_");
        const path = `${user.id}/${Date.now()}-${safeName}`;

        let downloadUrl = "";
        let uploadSucceeded = false;

        // Try public-images
        try {
          const { error: uploadErr } = await supabase.storage
            .from("public-images")
            .upload(path, file, { upsert: true });

          if (!uploadErr) {
            const { data } = supabase.storage.from("public-images").getPublicUrl(path);
            if (data?.publicUrl) {
              downloadUrl = data.publicUrl;
              uploadSucceeded = true;
            }
          }
        } catch {
          // ignore
        }

        if (!uploadSucceeded) {
          try {
            const { error: docErr } = await supabase.storage
              .from("documents")
              .upload(path, file, { upsert: true });
            if (!docErr) {
              const { data } = await supabase.storage
                .from("documents")
                .createSignedUrl(path, 60 * 60 * 24 * 365);
              if (data?.signedUrl) {
                downloadUrl = data.signedUrl;
                uploadSucceeded = true;
              }
            }
          } catch {
            // ignore
          }
        }

        // Resilient fallback for local / dev without storage bucket
        if (!uploadSucceeded || !downloadUrl) {
          downloadUrl = await new Promise<string>((resolve) => {
            if (file.size < 5 * 1024 * 1024) {
              const reader = new FileReader();
              reader.onloadend = () => resolve(reader.result as string);
              reader.onerror = () => resolve(URL.createObjectURL(file));
              reader.readAsDataURL(file);
            } else {
              resolve(URL.createObjectURL(file));
            }
          });
        }

        newlyUploaded.push({
          name: file.name,
          url: downloadUrl,
          size: file.size,
          type: file.type || "application/octet-stream",
        });
      } catch (err: any) {
        toast.error(`Failed to upload ${file.name}: ${err.message}`);
      }
    }

    if (newlyUploaded.length > 0) {
      setUploadedFiles((prev) => [...prev, ...newlyUploaded]);
      toast.success(
        `Uploaded ${newlyUploaded.length} deliverable file${newlyUploaded.length === 1 ? "" : "s"}.`,
      );
    }
    setIsUploading(false);
  };

  const handleSubmitMilestone = async () => {
    if (!selectedMilestone) {
      toast.error("Please select a milestone to submit.");
      return;
    }
    const targetVenture = primaryVenture ?? ventures[0];
    if (!targetVenture) {
      toast.error("Please register a venture first before submitting milestones.");
      return;
    }

    if (uploadedFiles.length === 0) {
      toast.error("Milestone submission requirement not met", {
        description: "You must submit at least one file (PDF, ZIP, PowerPoint) or video.",
      });
      return;
    }

    const curMilestone =
      milestones.find((m) => m.id === selectedMilestone) ||
      getMilestoneDetails(selectedStageNumber || selectedMilestone);
    const stageNum =
      selectedStageNumber || curMilestone?.stage_number || resolveStageNumber(selectedMilestone);
    const resolvedMilestoneId = resolveMilestoneId(selectedMilestone, stageNum);

    try {
      // 1. Ensure mentorship match is linked with this target venture
      if (incubationMatch) {
        if (!incubationMatch.venture_id || incubationMatch.venture_id !== targetVenture.id) {
          try {
            await supabase
              .from("mentorship_matches")
              .update({ venture_id: targetVenture.id } as any)
              .eq("id", incubationMatch.id);
          } catch (syncErr) {
            console.warn("Could not sync venture_id to mentorship match:", syncErr);
          }
        }
      } else {
        try {
          await initiatePathway.mutateAsync(targetVenture.id);
        } catch (initErr) {
          console.warn("Could not initiate pathway:", initErr);
        }
      }

      // 2. Build payload and submit
      const payload = JSON.stringify({
        files: uploadedFiles,
        links: submissionLinks,
        notes: submissionNotes.trim() || undefined,
      });

      await submitMilestone.mutateAsync({
        venture_id: targetVenture.id,
        milestone_id: resolvedMilestoneId,
        stage_number: stageNum,
        submission_file_url: payload,
        match_id: incubationMatch?.id,
      });

      // 3. Resolve milestone info for notifications
      const stageName = curMilestone?.stage_name ?? getMilestoneDetails(stageNum).stage_name;
      const milestoneTitle = `Stage ${stageNum}: ${stageName}`;

      // 4. Dispatch notification to assigned mentor
      const mentorId = incubationMatch?.mentor_id;
      if (mentorId) {
        try {
          await supabase.from("notifications").insert({
            user_id: mentorId,
            type: "milestone_submission",
            title: "New Milestone Deliverable Submitted",
            message: `${targetVenture.business_name} submitted deliverables for ${milestoneTitle}. Ready for review in your mentor dashboard.`,
            link_path: "/mentor",
          } as any);
        } catch (notifErr) {
          console.warn("Could not notify mentor of submission:", notifErr);
        }
      }

      // 5. Also alert admins for visibility
      try {
        const { data: adminRoles } = await supabase
          .from("user_roles")
          .select("user_id")
          .in("role", ["admin", "super_admin"]);

        if (adminRoles && adminRoles.length > 0) {
          for (const adm of adminRoles) {
            await supabase.from("notifications").insert({
              user_id: adm.user_id,
              type: "milestone_submission",
              title: "New Incubation Deliverables Submitted",
              message: `${targetVenture.business_name} submitted ${milestoneTitle} awaiting review.`,
              link_path: "/admin/mentorship",
            } as any);
          }
        }
      } catch (admErr) {
        console.warn("Could not notify admins of submission:", admErr);
      }

      toast.success("Milestone submitted successfully!", {
        description: mentorId
          ? "Your deliverables have been dispatched to your mentor for review."
          : "Your deliverables have been saved. They will be reviewed as soon as your mentor is matched.",
      });

      queryClient.invalidateQueries({ queryKey: ["incubation_submissions"] });
      queryClient.invalidateQueries({ queryKey: ["mentorship_matches"] });

      setIsSubmitOpen(false);
      setUploadedFiles([]);
      setSubmissionLinks([]);
      setSubmissionNotes("");
    } catch (err: any) {
      console.error("Submission failed:", err);
      toast.error("Failed to submit milestone", { description: err?.message || "Unknown error" });
    }
  };

  const initiatePathway = useMutation({
    mutationFn: async (ventureId: string | null) => {
      const vId = ventureId || ventures[0]?.id || null;

      // Check if match already exists
      const { data: existingMatches } = await supabase
        .from("mentorship_matches")
        .select("*")
        .eq("mentee_id", user!.id)
        .eq("pathway", "virtual_incubation");

      if (existingMatches && existingMatches.length > 0) {
        return existingMatches[0];
      }

      // Query candidate placeholder mentor so NOT NULL and notification triggers are satisfied
      let placeholderMentorId: string | null = null;
      try {
        const { data: mentors } = await supabase
          .from("mentor_profiles")
          .select("user_id")
          .eq("approval_status", "approved")
          .limit(1);

        if (mentors && mentors.length > 0) {
          placeholderMentorId = mentors[0].user_id;
        } else {
          const { data: anyMentors } = await supabase
            .from("mentor_profiles")
            .select("user_id")
            .limit(1);
          if (anyMentors && anyMentors.length > 0) {
            placeholderMentorId = anyMentors[0].user_id;
          } else {
            const { data: admins } = await supabase
              .from("user_roles")
              .select("user_id")
              .in("role", ["admin", "super_admin"])
              .limit(1);
            if (admins && admins.length > 0) {
              placeholderMentorId = admins[0].user_id;
            } else {
              const { data: anyProfiles } = await supabase
                .from("profiles")
                .select("id")
                .neq("id", user!.id)
                .limit(1);
              if (anyProfiles && anyProfiles.length > 0) {
                placeholderMentorId = anyProfiles[0].id;
              } else {
                placeholderMentorId = user!.id;
              }
            }
          }
        }
      } catch (lookupErr) {
        console.warn("Could not lookup candidate mentor:", lookupErr);
        placeholderMentorId = user!.id;
      }

      // Prepare insert payload
      const insertPayload: Record<string, any> = {
        mentee_id: user!.id,
        venture_id: vId,
        pathway: "virtual_incubation",
        status: "pending",
        mentor_id: placeholderMentorId || user!.id,
      };

      let created: any = null;
      const { data, error } = await supabase
        .from("mentorship_matches")
        .insert(insertPayload as any)
        .select("*")
        .single();

      if (error) {
        // Fallback: If placeholder mentor failed, try alternate insert
        const retry = await supabase
          .from("mentorship_matches")
          .insert({
            mentee_id: user!.id,
            venture_id: vId,
            pathway: "virtual_incubation",
            status: "pending",
            mentor_id: user!.id,
          } as any)
          .select("*")
          .single();

        if (retry.error) {
          console.warn("Could not create match record in DB:", retry.error);
          created = {
            id: crypto.randomUUID(),
            mentee_id: user!.id,
            venture_id: vId,
            pathway: "virtual_incubation",
            status: "pending",
            mentor_id: placeholderMentorId || user!.id,
            created_at: new Date().toISOString(),
          };
        } else {
          created = retry.data;
        }
      } else {
        created = data;
      }

      // Notify admin for matchmaking
      try {
        const { data: adminRoles } = await supabase
          .from("user_roles")
          .select("user_id")
          .in("role", ["admin", "super_admin"]);

        if (adminRoles && adminRoles.length > 0) {
          for (const adm of adminRoles) {
            await supabase.from("notifications").insert({
              user_id: adm.user_id,
              title: "Incubation Matchmaking Required",
              body: `A founder has initiated the 8-stage Incubation Pathway and is ready for mentor matchmaking.`,
              link_path: "/admin/mentorship",
              type: "match_request",
            } as any);
          }
        }
      } catch (notifyErr) {
        console.warn("Could not post admin notification:", notifyErr);
      }

      return created;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["mentorship_matches"] });
      queryClient.invalidateQueries({ queryKey: ["incubation_cohort"] });
      toast.success("Incubation pathway initiated! Step 1 is now available to start.");
    },
    onError: (err: any) => {
      toast.error("Could not initiate pathway", {
        description: err?.message || "Please check your connection and try again.",
      });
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
    <AppShell
      actions={
        <div className="flex items-center gap-2">
          <ReloadButton
            queryKeys={[
              ["mentorship_matches"],
              ["incubation_submissions"],
              ["incubation_milestones"],
            ]}
            showLabel
          />
        </div>
      }
    >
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
            onClick={async () => {
              try {
                await initiatePathway.mutateAsync(primaryVenture?.id || null);
              } catch (err) {
                console.error("Initiation failed:", err);
              }
            }}
            disabled={initiatePathway.isPending}
          >
            {initiatePathway.isPending ? "Initiating..." : "Initiate Pathway"}
          </Button>
        </div>
      ) : (
        <div className="space-y-6">
          {!incubationMatch.mentor_id || incubationMatch.status === "pending" ? (
            <div className="card-soft p-5 bg-gradient-to-r from-navy/5 via-gold/5 to-white border border-navy/15 rounded-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-sm">
              <div className="flex items-start gap-3.5">
                <div className="grid size-11 place-items-center rounded-xl bg-gold/20 text-navy shrink-0 mt-0.5">
                  <Clock className="size-6 text-gold animate-pulse" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-navy text-base">
                      Pathway Initiated · Mentor Matchmaking in Progress
                    </h3>
                    <Pill tone="gold" className="text-[10px] uppercase font-bold tracking-wider">
                      Matching
                    </Pill>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1 max-w-2xl">
                    You have initiated the 8-stage pathway for{" "}
                    <strong>{primaryVenture?.business_name ?? "your venture"}</strong>. Our admin
                    team is currently pairing you with an expert mentor. You can begin{" "}
                    <strong>Stage 1: Onboarding and Baseline</strong> immediately below. Note that{" "}
                    <strong>
                      Stage 2 unlocks once your mentor is assigned and approves Stage 1
                    </strong>
                    .
                  </p>
                </div>
              </div>
            </div>
          ) : incubationMatch.status === "assigned" ? (
            <div className="card-soft p-5 bg-gradient-to-r from-gold/10 via-gold/5 to-white border border-gold/30 rounded-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-sm">
              <div className="flex items-start gap-3.5">
                <div className="grid size-11 place-items-center rounded-xl bg-gold/20 text-navy shrink-0 mt-0.5">
                  <Clock className="size-6 text-gold animate-pulse" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-navy text-base">
                      Mentor Matched · Awaiting Confirmation
                    </h3>
                    <Pill tone="gold" className="text-[10px] uppercase font-bold tracking-wider">
                      Confirming
                    </Pill>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1 max-w-2xl">
                    You have been paired with mentor{" "}
                    <strong>{matchedMentorProfile?.full_name ?? "an Expert Mentor"}</strong>. They
                    have been notified to review and accept the pairing. You can prepare and upload your{" "}
                    <strong>Stage 1 deliverables</strong> below in the meantime.
                  </p>
                </div>
              </div>
            </div>
          ) : incubationMatch.status === "declined" ? (
            <div className="card-soft p-5 bg-gradient-to-r from-navy/5 via-gold/5 to-white border border-navy/15 rounded-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-sm">
              <div className="flex items-start gap-3.5">
                <div className="grid size-11 place-items-center rounded-xl bg-gold/20 text-navy shrink-0 mt-0.5">
                  <Clock className="size-6 text-gold animate-pulse" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-navy text-base">
                      Finding a New Mentor Match
                    </h3>
                    <Pill tone="gold" className="text-[10px] uppercase font-bold tracking-wider">
                      Reassigning
                    </Pill>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1 max-w-2xl">
                    The programme team is currently reassigning your venture to another expert mentor.
                    Your Stage 1 progress is preserved and remains active.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="card-soft p-6 bg-navy text-white rounded-xl shadow-sm">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                  <Pill
                    tone="gold"
                    className="mb-2 uppercase tracking-widest text-[10px] font-bold"
                  >
                    Active Incubation Program
                  </Pill>
                  <h2 className="font-display text-2xl font-bold">
                    {primaryVenture?.business_name ?? "Your Venture"}
                  </h2>
                  <p className="text-white/80 mt-1 flex items-center gap-2 text-sm">
                    <GraduationCap className="size-4 text-gold" />
                    Matched with{" "}
                    <span className="font-semibold text-white">
                      {matchedMentorProfile?.full_name ?? "Expert Mentor"}
                    </span>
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
          )}

          <IncubationExplainer />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <SectionTitle
              title="Your Incubation Journey"
              subtitle="Complete each milestone deliverables in sequence. Mentors review and validate each stage."
            />
            {primaryVenture && (
              <Button
                variant="outline"
                size="sm"
                className="text-muted-foreground hover:text-rose-600 hover:border-rose-300 gap-1.5 self-start sm:self-auto text-xs"
                onClick={() => setRestartConfirmOpen(true)}
              >
                <RotateCcw className="size-3.5" />
                Restart Journey
              </Button>
            )}
          </div>

          <div className="grid gap-4">
            {(() => {
              const sortedMilestones =
                milestones.length > 0
                  ? [...milestones].sort((a, b) => a.stage_number - b.stage_number)
                  : CANONICAL_INCUBATION_MILESTONES;

              const isMentorAssigned =
                !!incubationMatch?.mentor_id && incubationMatch.status === "active";

              const findStageSubmission = (stage: number, mId?: string) => {
                return submissions.find((s) => {
                  const sStage =
                    (s as any)?.stage_number ??
                    s.incubation_milestones?.stage_number ??
                    resolveStageNumber(s);
                  if (sStage === stage) return true;
                  if (mId && s.milestone_id === mId) return true;
                  if (mId && resolveMilestoneId(s.milestone_id) === resolveMilestoneId(mId)) {
                    return true;
                  }
                  return false;
                });
              };

              const stage1Milestone = sortedMilestones.find((m) => m.stage_number === 1);
              const stage1Sub = stage1Milestone ? findStageSubmission(1, stage1Milestone.id) : null;
              const isStage1Approved =
                stage1Sub?.status === "complete" || stage1Sub?.status === "approved";

              return sortedMilestones.map((milestone) => {
                const stageNumber = milestone.stage_number;
                const sub = findStageSubmission(stageNumber, milestone.id);

                const isCompleted = sub?.status === "complete" || sub?.status === "approved";
                const isPending = sub?.status === "pending";
                const isRejected = sub?.status === "needs_revision" || sub?.status === "rejected";

                let isUnlocked = false;
                let lockReason = "";

                if (stageNumber === 1) {
                  // Stage 1 is ALWAYS accessible upon pathway initiation
                  isUnlocked = true;
                } else if (stageNumber === 2) {
                  // Stage 2 requires mentor assignment AND Stage 1 approval
                  if (!isMentorAssigned) {
                    isUnlocked = false;
                    lockReason =
                      "Locked: Waiting for admin to match and assign a mentor to your venture.";
                  } else if (!isStage1Approved) {
                    isUnlocked = false;
                    if (isPending) {
                      lockReason = "Locked: Waiting for your mentor to review and approve Stage 1.";
                    } else if (isRejected) {
                      lockReason = "Locked: Stage 1 requires revisions requested by your mentor.";
                    } else {
                      lockReason =
                        "Locked: Please submit and obtain mentor approval on Stage 1 first.";
                    }
                  } else {
                    isUnlocked = true;
                  }
                } else {
                  // Subsequent stages require mentor AND prior stage completion
                  const prevMilestone = sortedMilestones.find(
                    (m) => m.stage_number === stageNumber - 1,
                  );
                  const prevSub = prevMilestone
                    ? findStageSubmission(stageNumber - 1, prevMilestone.id)
                    : null;
                  const isPrevApproved =
                    prevSub?.status === "complete" || prevSub?.status === "approved";

                  if (!isMentorAssigned) {
                    isUnlocked = false;
                    lockReason = "Locked: Requires active mentor guidance.";
                  } else if (!isPrevApproved) {
                    isUnlocked = false;
                    lockReason = `Locked: Complete and obtain approval on Stage ${stageNumber - 1} (${prevMilestone?.stage_name ?? ""}) first.`;
                  } else {
                    isUnlocked = true;
                  }
                }

                return (
                  <div
                    key={stageNumber}
                    className={`card-soft p-5 flex items-start gap-4 transition-all rounded-xl ${
                      isCompleted
                        ? "border-emerald-200 bg-emerald-50/20"
                        : isPending
                          ? "border-navy/30 bg-navy/5"
                          : isRejected
                            ? "border-rose-200 bg-rose-50/20"
                            : isUnlocked
                              ? "border-gold shadow-md bg-white"
                              : "opacity-60 bg-muted/20 border-dashed"
                    }`}
                  >
                    <div className="shrink-0 mt-1">
                      {isCompleted ? (
                        <CheckCircle2 className="size-6 text-emerald-500" />
                      ) : isPending ? (
                        <Clock className="size-6 text-navy" />
                      ) : isRejected ? (
                        <AlertCircle className="size-6 text-rose-500" />
                      ) : isUnlocked ? (
                        <Circle className="size-6 text-gold fill-gold/20" />
                      ) : (
                        <Lock className="size-5 text-muted-foreground" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <h3
                              className={`font-bold ${isUnlocked ? "text-navy text-lg" : "text-navy/80"}`}
                            >
                              Stage {stageNumber}: {milestone.stage_name}
                            </h3>
                            <FieldHelp
                              content={`Complete all deliverables for Stage ${stageNumber}. Your mentor will review and validate before unlocking the next stage.`}
                            />
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          {isCompleted && <Pill tone="success">Completed</Pill>}
                          {isPending && <Pill tone="navy">Pending Mentor Review</Pill>}
                          {isRejected && <Pill tone="danger">Needs Revision</Pill>}
                          {isUnlocked && !isCompleted && !isPending && !isRejected && (
                            <Pill tone="gold">In Progress</Pill>
                          )}
                          {!isUnlocked && <Pill tone="default">Locked</Pill>}

                          {isUnlocked && !isCompleted && (
                            <Button
                              size="sm"
                              className="bg-navy text-white hover:bg-navy/90"
                              onClick={() => handleOpenSubmit(milestone)}
                            >
                              {isPending
                                ? "Update Submission"
                                : isRejected
                                  ? "Resubmit Milestone"
                                  : "Submit Milestone"}
                            </Button>
                          )}
                        </div>
                      </div>

                      {(milestone as any).required_output_description && (
                        <p className="mt-2 text-sm text-muted-foreground whitespace-pre-line">
                          {(milestone as any).required_output_description.split("|||").pop()}
                        </p>
                      )}

                      <StageDeliverablesSection
                        milestoneId={milestone.id}
                        milestone={milestone}
                      />

                      {!isUnlocked && lockReason && (
                        <div className="mt-3">
                          <p className="text-xs font-medium text-amber-800 bg-amber-50 rounded-md px-3 py-1.5 border border-amber-200 inline-block">
                            {lockReason}
                          </p>
                        </div>
                      )}

                      {sub?.submission_file_url && (
                        <div className="mt-3">
                          <DeliverablesViewer deliverable={sub.submission_file_url} />
                        </div>
                      )}

                      {sub?.mentor_notes && (
                        <div
                          className={`mt-3 p-3 rounded-md text-xs border ${
                            isCompleted
                              ? "bg-emerald-50 text-emerald-900 border-emerald-200"
                              : "bg-rose-50 text-rose-900 border-rose-200"
                          }`}
                        >
                          <span className="font-semibold">Mentor Feedback: </span>
                          {sub.mentor_notes}
                        </div>
                      )}

                      {sub?.mentor_recommendations && (
                        <div className="mt-2.5 p-3 rounded-lg text-xs border border-amber-200 bg-amber-50/80 text-amber-950 flex items-start gap-2.5 shadow-2xs">
                          <Lightbulb className="size-4 text-amber-600 shrink-0 mt-0.5" />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-semibold text-amber-900">Mentor Recommendations</span>
                              <Pill tone="gold" className="text-[10px] py-0 px-1.5 font-medium">Optional</Pill>
                            </div>
                            <p className="text-amber-950/90 leading-relaxed whitespace-pre-wrap">
                              {sub.mentor_recommendations}
                            </p>
                          </div>
                        </div>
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
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-display text-navy">
              Submit Milestone Deliverable
            </DialogTitle>
            <DialogDescription>
              Upload required deliverable files or videos, and add any live links (Figma, GitHub,
              Loom, Drive) for your mentor.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-5 py-2">
            {selectedMilestone && (
              <SubmissionChecklistSection milestoneId={selectedMilestone} />
            )}

            {/* Required Files / Videos Dropzone */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-bold text-navy flex items-center gap-1.5">
                  Deliverable Files & Videos
                  <span className="text-rose-500 font-semibold text-xs">*Required</span>
                </Label>
                <span className="text-[11px] text-muted-foreground">
                  PDF, ZIP, PPT, Video (Max 25MB)
                </span>
              </div>

              {/* Drag & Drop Zone */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  if (e.dataTransfer.files) {
                    handleFilesUpload(e.dataTransfer.files);
                  }
                }}
                className={`border-2 border-dashed rounded-xl p-6 text-center transition-all cursor-pointer ${
                  isDragging
                    ? "border-gold bg-gold/10 scale-[1.01]"
                    : "border-border hover:border-navy/40 bg-muted/10 hover:bg-muted/20"
                }`}
                onClick={() => {
                  document.getElementById("milestone-file-input")?.click();
                }}
              >
                <input
                  id="milestone-file-input"
                  type="file"
                  multiple
                  accept=".pdf,.zip,.ppt,.pptx,.mp4,.mov,.webm,.avi,.mkv,application/pdf,application/zip,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation,video/*"
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files) {
                      handleFilesUpload(e.target.files);
                    }
                  }}
                />

                <div className="flex flex-col items-center justify-center gap-2">
                  <div className="grid size-12 place-items-center rounded-full bg-navy/5 text-navy">
                    {isUploading ? (
                      <Loader2 className="size-6 animate-spin text-navy" />
                    ) : (
                      <UploadCloud className="size-6 text-navy" />
                    )}
                  </div>
                  <div>
                    <span className="text-sm font-semibold text-navy">
                      {isUploading
                        ? "Uploading deliverables..."
                        : "Drag & drop files or videos here"}
                    </span>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      or{" "}
                      <span className="text-navy font-semibold underline underline-offset-2">
                        browse files
                      </span>{" "}
                      from your device
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-1.5 mt-1">
                    <span className="rounded bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700 border border-rose-200">
                      .PDF
                    </span>
                    <span className="rounded bg-orange-50 px-2 py-0.5 text-[10px] font-bold text-orange-700 border border-orange-200">
                      .PPT / .PPTX
                    </span>
                    <span className="rounded bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700 border border-amber-200">
                      .ZIP
                    </span>
                    <span className="rounded bg-sky-50 px-2 py-0.5 text-[10px] font-bold text-sky-700 border border-sky-200">
                      VIDEO (.MP4, .MOV, .WEBM)
                    </span>
                  </div>
                </div>
              </div>

              {/* Uploaded Files Chips/Cards */}
              {uploadedFiles.length > 0 && (
                <div className="space-y-2 mt-3">
                  <div className="text-xs font-semibold text-navy flex items-center justify-between">
                    <span>Attached Deliverables ({uploadedFiles.length})</span>
                    <span className="text-[11px] text-emerald-600 font-medium flex items-center gap-1">
                      <CheckCircle2 className="size-3.5" /> Requirement satisfied
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    {uploadedFiles.map((f, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between gap-3 p-2.5 rounded-lg border border-border bg-white shadow-2xs"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <FileText className="size-4 text-navy shrink-0" />
                          <div className="min-w-0">
                            <span
                              className="text-xs font-semibold text-navy truncate block"
                              title={f.name}
                            >
                              {f.name}
                            </span>
                            {f.size && (
                              <span className="text-[10px] text-muted-foreground">
                                {(f.size / 1024 / 1024).toFixed(2)} MB
                              </span>
                            )}
                          </div>
                        </div>
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() => handleRemoveFile(idx)}
                          className="size-7 p-0 text-muted-foreground hover:text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {uploadedFiles.length === 0 && (
                <p className="text-xs text-amber-800 bg-amber-50 rounded-md p-2 border border-amber-200 flex items-center gap-1.5">
                  <AlertCircle className="size-3.5 shrink-0" />
                  At least one deliverable file (PDF, ZIP, PowerPoint) or video is required to
                  submit this milestone.
                </p>
              )}
            </div>

            {/* Optional Links Section */}
            <div className="space-y-2 pt-2 border-t border-border">
              <Label className="text-sm font-bold text-navy flex items-center justify-between">
                <span>Reference Links (Optional)</span>
                <span className="text-xs font-normal text-muted-foreground">
                  Figma, GitHub, Drive, Docs
                </span>
              </Label>
              <div className="flex gap-2">
                <Input
                  type="url"
                  placeholder="https://..."
                  value={newLinkInput}
                  onChange={(e) => setNewLinkInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddLink();
                    }
                  }}
                  className="text-xs h-9"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleAddLink}
                  className="shrink-0 text-xs h-9"
                >
                  <Plus className="size-3.5 mr-1" /> Add Link
                </Button>
              </div>

              {submissionLinks.length > 0 && (
                <div className="space-y-1 mt-2">
                  {submissionLinks.map((link, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between gap-2 p-2 rounded-md bg-muted/20 border border-border text-xs"
                    >
                      <a
                        href={link}
                        target="_blank"
                        rel="noreferrer"
                        className="text-navy hover:underline truncate flex items-center gap-1.5"
                      >
                        <LinkIcon className="size-3 text-gold shrink-0" />
                        {link}
                      </a>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => handleRemoveLink(idx)}
                        className="size-6 p-0 text-muted-foreground hover:text-rose-600"
                      >
                        <X className="size-3.5" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Optional Mentor Recommendations Display */}
            {(() => {
              const activeStageSubmission = submissions.find((s) => {
                const sStage = (s as any)?.stage_number ?? s.incubation_milestones?.stage_number ?? resolveStageNumber(s);
                return sStage === selectedStageNumber;
              });

              const prevStageSubmission = selectedStageNumber && selectedStageNumber > 1
                ? submissions.find((s) => {
                    const sStage = (s as any)?.stage_number ?? s.incubation_milestones?.stage_number ?? resolveStageNumber(s);
                    return sStage === selectedStageNumber - 1;
                  })
                : null;

              const relevantRecommendation =
                activeStageSubmission?.mentor_recommendations || prevStageSubmission?.mentor_recommendations;
              const sourceLabel = activeStageSubmission?.mentor_recommendations
                ? `Stage ${selectedStageNumber}`
                : `Stage ${(selectedStageNumber ?? 2) - 1}`;

              if (!relevantRecommendation) return null;

              return (
                <div className="rounded-xl border border-amber-200/90 bg-amber-50/70 p-3.5 text-xs text-amber-950 space-y-1.5 shadow-2xs">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 font-semibold text-amber-900">
                      <Lightbulb className="size-4 text-amber-600 shrink-0" />
                      <span>Mentor Recommendations ({sourceLabel})</span>
                    </div>
                    <Pill tone="gold" className="text-[10px] py-0 px-1.5 font-medium">Optional Guidance</Pill>
                  </div>
                  <p className="text-amber-950/90 leading-relaxed whitespace-pre-wrap pl-5.5">
                    {relevantRecommendation}
                  </p>
                  <p className="text-[11px] text-amber-800/80 italic pl-5.5 pt-0.5">
                    These recommendations are voluntary growth suggestions. Feel free to adopt them or mention in your notes how you've addressed them.
                  </p>
                </div>
              );
            })()}

            {/* Optional Notes */}
            <div className="space-y-2 pt-2 border-t border-border">
              <div className="flex items-center justify-between">
                <Label htmlFor="notes" className="text-sm font-bold text-navy">
                  Notes for Mentor (Optional)
                </Label>
                <span className="text-[11px] text-muted-foreground">Context, questions, or recommendation updates</span>
              </div>
              <textarea
                id="notes"
                rows={3}
                placeholder="Add any specific context, questions, or note any optional mentor recommendations you've incorporated..."
                value={submissionNotes}
                onChange={(e) => setSubmissionNotes(e.target.value)}
                className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-xs shadow-xs focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring"
              />
            </div>
          </div>

          <DialogFooter className="border-t border-border pt-3 gap-2">
            <Button
              variant="outline"
              onClick={() => setIsSubmitOpen(false)}
              disabled={submitMilestone.isPending || isUploading}
            >
              Cancel
            </Button>
            <Button
              className="bg-navy text-white hover:bg-navy/90 font-semibold"
              onClick={handleSubmitMilestone}
              disabled={submitMilestone.isPending || isUploading || uploadedFiles.length === 0}
            >
              {submitMilestone.isPending ? (
                <>
                  <Loader2 className="size-3.5 animate-spin mr-1.5" />
                  Submitting...
                </>
              ) : (
                "Submit Milestone"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Confirmation Dialog for Restarting Incubation Journey */}
      <AlertDialog open={restartConfirmOpen} onOpenChange={setRestartConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Restart Incubation Journey?</AlertDialogTitle>
            <AlertDialogDescription>
              This will clear all milestone submissions and deliverables for{" "}
              <strong>{primaryVenture?.business_name ?? "your venture"}</strong>, allowing you to
              restart your incubation journey afresh from Stage 1. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-rose-600 hover:bg-rose-700 text-white"
              onClick={handleRestartJourney}
              disabled={resetIncubation.isPending}
            >
              {resetIncubation.isPending ? "Restarting…" : "Yes, Restart Journey"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppShell>
  );
}
