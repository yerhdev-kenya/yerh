import { useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Pill, EmptyHint, SectionTitle } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  useIncubationPrograms,
  useIncubationMilestones,
  useCreateMilestone,
  useUpdateMilestone,
  useDeleteMilestone,
  useMilestoneResources,
  useAttachMilestoneResource,
  useDetachMilestoneResource,
  useMilestoneChecklistItems,
  useCreateMilestoneChecklistItem,
  useDeleteMilestoneChecklistItem,
  useSeedCanonicalMilestones,
  useUpdateMilestoneMaterials,
  CANONICAL_INCUBATION_PROGRAM,
} from "@/hooks/useIncubation";
import { useAdminResources } from "@/hooks/useResources";
import { DocumentUploadField } from "@/components/shared";
import { resolveDocumentUrl } from "@/hooks/useUpload";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { IncubationMilestone, Resource, StageMaterial } from "@/lib/rows";
import {
  Plus,
  ArrowUp,
  ArrowDown,
  Edit2,
  Trash2,
  FileText,
  CheckSquare,
  Layers,
  Clock,
  Paperclip,
  CheckCircle2,
  AlertCircle,
  Link as LinkIcon,
  ChevronRight,
  FolderPlus,
  Loader2,
  Sparkles,
  Video,
  FileSpreadsheet,
  FileCode,
  ExternalLink,
  Download,
  FolderArchive,
  Play,
} from "lucide-react";
import { toast } from "sonner";

export default function AdminPathwayBuilder() {
  const { data: programs = [], isLoading: programsLoading } = useIncubationPrograms();
  const [selectedProgramId, setSelectedProgramId] = useState<string>("");

  const activeProgram = programs.find((p) => p.id === selectedProgramId) ?? programs[0];
  const programId = activeProgram?.id;

  const { data: milestones = [], isLoading: milestonesLoading } =
    useIncubationMilestones(programId);
  const { data: allResources = [] } = useAdminResources();

  const createMilestone = useCreateMilestone();
  const updateMilestone = useUpdateMilestone();
  const deleteMilestone = useDeleteMilestone();
  const seedMilestones = useSeedCanonicalMilestones();

  // Dialog states
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingMilestone, setEditingMilestone] = useState<IncubationMilestone | null>(null);
  const [deletingMilestone, setDeletingMilestone] = useState<IncubationMilestone | null>(null);
  const [isCreatingStage, setIsCreatingStage] = useState(false);

  // New stage form
  const [stageNumber, setStageNumber] = useState<number>(milestones.length + 1);
  const [stageName, setStageName] = useState("");
  const [stageDescription, setStageDescription] = useState("");
  const [estimatedWeeks, setEstimatedWeeks] = useState(2);

  // Manage Deliverables drawer / modal state
  const [managingMilestone, setManagingMilestone] = useState<IncubationMilestone | null>(null);

  const handleAddStage = async () => {
    if (!stageName.trim()) {
      toast.error("Please enter a stage name.");
      return;
    }

    setIsCreatingStage(true);
    try {
      await createMilestone.mutateAsync({
        program_id: programId || CANONICAL_INCUBATION_PROGRAM.id,
        stage_number: stageNumber || milestones.length + 1,
        stage_name: stageName.trim(),
        required_output_description:
          stageDescription.trim() || "Milestone deliverables and progress requirements.",
        order_index: stageNumber || milestones.length + 1,
        estimated_weeks: estimatedWeeks || 2,
      });
      toast.success("New pathway stage created!");
      setIsAddDialogOpen(false);
      setStageName("");
      setStageDescription("");
      setStageNumber(milestones.length + 2);
    } catch (err) {
      toast.error("Could not create stage", { description: (err as Error).message });
    } finally {
      setIsCreatingStage(false);
    }
  };

  const handleUpdateStage = async () => {
    if (!editingMilestone || !editingMilestone.stage_name.trim()) return;
    try {
      await updateMilestone.mutateAsync({
        id: editingMilestone.id,
        patch: {
          stage_name: editingMilestone.stage_name.trim(),
          stage_number: editingMilestone.stage_number,
          required_output_description: editingMilestone.required_output_description,
          estimated_weeks: editingMilestone.estimated_weeks ?? 2,
        },
      });
      toast.success("Stage updated successfully");
      setEditingMilestone(null);
    } catch (err) {
      toast.error("Could not update stage", { description: (err as Error).message });
    }
  };

  const handleDeleteStage = async () => {
    if (!deletingMilestone) return;
    try {
      await deleteMilestone.mutateAsync(deletingMilestone.id);
      toast.success("Stage removed from pathway");
      setDeletingMilestone(null);
    } catch (err) {
      toast.error("Could not delete stage", { description: (err as Error).message });
    }
  };

  const handleReorder = async (milestone: IncubationMilestone, direction: "up" | "down") => {
    const sorted = [...milestones].sort(
      (a, b) => (a.order_index ?? a.stage_number) - (b.order_index ?? b.stage_number),
    );
    const index = sorted.findIndex((m) => m.id === milestone.id);
    if (index < 0) return;
    if (direction === "up" && index === 0) return;
    if (direction === "down" && index === sorted.length - 1) return;

    const targetIndex = direction === "up" ? index - 1 : index + 1;
    const targetMilestone = sorted[targetIndex];

    const currentOrder = milestone.order_index ?? milestone.stage_number;
    const targetOrder = targetMilestone.order_index ?? targetMilestone.stage_number;

    try {
      await Promise.all([
        updateMilestone.mutateAsync({
          id: milestone.id,
          patch: { order_index: targetOrder, stage_number: targetOrder },
        }),
        updateMilestone.mutateAsync({
          id: targetMilestone.id,
          patch: { order_index: currentOrder, stage_number: currentOrder },
        }),
      ]);
      toast.success("Stage reordered");
    } catch (err) {
      toast.error("Failed to reorder stages", { description: (err as Error).message });
    }
  };

  return (
    <AppShell
      title="Admin · Incubation Pathway CMS"
      subtitle="Architect the milestone stages, required deliverables, and template resources for virtual incubation."
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Layers className="size-5 text-gold" />
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Current Track
            </div>
            <select
              value={activeProgram?.id ?? ""}
              onChange={(e) => setSelectedProgramId(e.target.value)}
              className="mt-0.5 rounded-md border border-input bg-background px-3 py-1 text-sm font-bold text-navy"
            >
              {programs.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {milestones.length === 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                seedMilestones.mutate(programId, {
                  onSuccess: () => toast.success("Seeded canonical 8-stage incubation pathway!"),
                  onError: (err) =>
                    toast.error("Failed to seed pathway", { description: err.message }),
                });
              }}
              disabled={seedMilestones.isPending}
              className="font-medium text-navy hover:bg-gold/10"
            >
              {seedMilestones.isPending ? (
                <>
                  <Loader2 className="mr-1.5 size-3.5 animate-spin" />
                  Seeding Pathway…
                </>
              ) : (
                <>
                  <Sparkles className="mr-1.5 size-3.5 text-gold" />
                  Seed Canonical 8 Stages
                </>
              )}
            </Button>
          )}

          <Button
            onClick={() => {
              setStageNumber(milestones.length + 1);
              setIsAddDialogOpen(true);
            }}
            className="bg-navy text-navy-foreground hover:bg-navy/90"
          >
            <Plus className="mr-1.5 size-4" /> Add Stage
          </Button>
        </div>
      </div>

      {milestonesLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))}
        </div>
      ) : milestones.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border/80 bg-surface/50 p-12 text-center">
          <Layers className="mx-auto size-10 text-muted-foreground/40 mb-3" />
          <h3 className="font-display text-lg font-bold text-navy">No Stages In This Pathway</h3>
          <p className="mt-1 text-sm text-muted-foreground max-w-md mx-auto">
            You can initialize the standard 8-stage YERH incubation pathway with one click, or add
            custom stages sequentially.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button
              variant="outline"
              onClick={() => {
                seedMilestones.mutate(programId, {
                  onSuccess: () => toast.success("Seeded canonical 8-stage incubation pathway!"),
                  onError: (err) =>
                    toast.error("Failed to seed pathway", { description: err.message }),
                });
              }}
              disabled={seedMilestones.isPending}
              className="font-medium text-navy hover:bg-gold/10"
            >
              {seedMilestones.isPending ? (
                <>
                  <Loader2 className="mr-1.5 size-3.5 animate-spin" />
                  Seeding Pathway…
                </>
              ) : (
                <>
                  <Sparkles className="mr-1.5 size-3.5 text-gold" />
                  Seed Canonical 8 Stages
                </>
              )}
            </Button>
            <Button
              onClick={() => {
                setStageNumber(1);
                setIsAddDialogOpen(true);
              }}
              className="bg-navy text-navy-foreground hover:bg-navy/90"
            >
              <Plus className="mr-1.5 size-4" /> Add Custom Stage
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {milestones
            .slice()
            .sort((a, b) => (a.order_index ?? a.stage_number) - (b.order_index ?? b.stage_number))
            .map((m, idx, arr) => (
              <div
                key={m.id}
                className="card-soft flex flex-col justify-between p-5 md:flex-row md:items-center gap-4 transition-all hover:border-gold/50"
              >
                <div className="flex items-start gap-4">
                  <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-gold/15 text-navy font-display text-base font-bold">
                    {m.stage_number}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-display text-lg font-bold text-navy">{m.stage_name}</h3>
                      <Pill tone="navy">Stage {m.stage_number}</Pill>
                      {m.estimated_weeks && (
                        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                          <Clock className="size-3" /> ~{m.estimated_weeks} wks
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
                      {m.required_output_description}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 self-end md:self-center">
                  <div className="flex items-center border rounded-md overflow-hidden bg-background">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleReorder(m, "up")}
                      className="p-2 hover:bg-muted disabled:opacity-30 text-navy"
                      title="Move Up"
                    >
                      <ArrowUp className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === arr.length - 1}
                      onClick={() => handleReorder(m, "down")}
                      className="p-2 hover:bg-muted disabled:opacity-30 text-navy border-l"
                      title="Move Down"
                    >
                      <ArrowDown className="size-3.5" />
                    </button>
                  </div>

                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setManagingMilestone(m)}
                    className="h-9 font-medium"
                  >
                    <FolderArchive className="mr-1.5 size-3.5 text-gold" /> Materials & Deliverables
                    {(m.materials?.length || 0) > 0 && (
                      <span className="ml-1.5 rounded-full bg-gold/20 px-1.5 py-0.2 text-[10px] font-bold text-navy">
                        {m.materials?.length}
                      </span>
                    )}
                  </Button>

                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setEditingMilestone({ ...m })}
                    className="h-9 px-2.5"
                    title="Edit Stage"
                  >
                    <Edit2 className="size-3.5" />
                  </Button>

                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setDeletingMilestone(m)}
                    className="h-9 px-2.5 text-rose-600 hover:bg-rose-50"
                    title="Delete Stage"
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              </div>
            ))}
        </div>
      )}

      {/* Add Stage Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Add Pathway Stage</DialogTitle>
            <DialogDescription>
              Create a new sequential milestone for this incubation pathway.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-2">
            <div className="grid grid-cols-[100px_1fr] gap-3">
              <div>
                <Label className="text-xs font-semibold">Stage #</Label>
                <Input
                  type="number"
                  value={stageNumber}
                  onChange={(e) => setStageNumber(parseInt(e.target.value) || 1)}
                  className="mt-1"
                />
              </div>
              <div>
                <Label className="text-xs font-semibold">Stage Name</Label>
                <Input
                  placeholder="e.g. Financial Modelling & Valuation"
                  value={stageName}
                  onChange={(e) => setStageName(e.target.value)}
                  className="mt-1"
                />
              </div>
            </div>

            <div>
              <Label className="text-xs font-semibold">Required Output & Evaluation Criteria</Label>
              <Textarea
                placeholder="Explain the tangible deliverable founders must submit to complete this milestone..."
                value={stageDescription}
                onChange={(e) => setStageDescription(e.target.value)}
                className="mt-1 h-24 text-sm"
              />
            </div>

            <div>
              <Label className="text-xs font-semibold">Estimated Duration (Weeks)</Label>
              <Input
                type="number"
                min={1}
                max={12}
                value={estimatedWeeks}
                onChange={(e) => setEstimatedWeeks(parseInt(e.target.value) || 2)}
                className="mt-1 w-32"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleAddStage}
              disabled={isCreatingStage || createMilestone.isPending || !stageName.trim()}
              className="bg-navy text-navy-foreground hover:bg-navy/90"
            >
              {isCreatingStage || createMilestone.isPending ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" />
                  Creating Stage…
                </>
              ) : (
                <>
                  <Plus className="mr-1.5 size-4" />
                  Create Stage
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Stage Dialog */}
      <Dialog open={!!editingMilestone} onOpenChange={(open) => !open && setEditingMilestone(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Pathway Stage</DialogTitle>
            <DialogDescription>Modify stage parameters and expectations.</DialogDescription>
          </DialogHeader>

          {editingMilestone && (
            <div className="space-y-3 py-2">
              <div className="grid grid-cols-[100px_1fr] gap-3">
                <div>
                  <Label className="text-xs font-semibold">Stage #</Label>
                  <Input
                    type="number"
                    value={editingMilestone.stage_number}
                    onChange={(e) =>
                      setEditingMilestone({
                        ...editingMilestone,
                        stage_number: parseInt(e.target.value) || 1,
                      })
                    }
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label className="text-xs font-semibold">Stage Name</Label>
                  <Input
                    value={editingMilestone.stage_name}
                    onChange={(e) =>
                      setEditingMilestone({
                        ...editingMilestone,
                        stage_name: e.target.value,
                      })
                    }
                    className="mt-1"
                  />
                </div>
              </div>

              <div>
                <Label className="text-xs font-semibold">Required Output Description</Label>
                <Textarea
                  value={editingMilestone.required_output_description}
                  onChange={(e) =>
                    setEditingMilestone({
                      ...editingMilestone,
                      required_output_description: e.target.value,
                    })
                  }
                  className="mt-1 h-24 text-sm"
                />
              </div>

              <div>
                <Label className="text-xs font-semibold">Estimated Weeks</Label>
                <Input
                  type="number"
                  min={1}
                  value={editingMilestone.estimated_weeks ?? 2}
                  onChange={(e) =>
                    setEditingMilestone({
                      ...editingMilestone,
                      estimated_weeks: parseInt(e.target.value) || 2,
                    })
                  }
                  className="mt-1 w-32"
                />
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingMilestone(null)}>
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleUpdateStage}
              disabled={updateMilestone.isPending || !editingMilestone?.stage_name.trim()}
              className="bg-navy text-navy-foreground hover:bg-navy/90"
            >
              {updateMilestone.isPending ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" />
                  Saving Changes…
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Stage Dialog */}
      <AlertDialog
        open={!!deletingMilestone}
        onOpenChange={(open) => !open && setDeletingMilestone(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Stage {deletingMilestone?.stage_number}?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove &ldquo;{deletingMilestone?.stage_name}&rdquo; from the
              pathway? Existing founder submissions associated with this stage may be affected.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteStage}
              className="bg-rose-600 text-white hover:bg-rose-700"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Deliverables & Templates Manager Dialog */}
      {managingMilestone && (
        <DeliverablesManagerDialog
          milestone={managingMilestone}
          allResources={allResources}
          onClose={() => setManagingMilestone(null)}
        />
      )}
    </AppShell>
  );
}

function getMaterialIcon(type?: string | null) {
  switch (type?.toLowerCase()) {
    case "video":
      return <Video className="size-4 text-purple-600" />;
    case "xlsx":
    case "xls":
    case "csv":
      return <FileSpreadsheet className="size-4 text-emerald-600" />;
    case "docx":
    case "doc":
      return <FileText className="size-4 text-blue-600" />;
    case "zip":
    case "rar":
      return <FileCode className="size-4 text-amber-600" />;
    case "link":
      return <ExternalLink className="size-4 text-sky-500" />;
    case "pdf":
    default:
      return <FileText className="size-4 text-rose-500" />;
  }
}

function DeliverablesManagerDialog({
  milestone,
  allResources,
  onClose,
}: {
  milestone: IncubationMilestone;
  allResources: Resource[];
  onClose: () => void;
}) {
  const [activeTab, setActiveTab] = useState("materials");

  // Stage Materials state
  const [materials, setMaterials] = useState<StageMaterial[]>(milestone.materials ?? []);
  const updateMaterials = useUpdateMilestoneMaterials();
  const [newMatTitle, setNewMatTitle] = useState("");
  const [newMatType, setNewMatType] = useState("pdf");
  const [newMatUrl, setNewMatUrl] = useState("");
  const [newMatSize, setNewMatSize] = useState("");
  const [isAddingMaterial, setIsAddingMaterial] = useState(false);
  const [openingMaterialId, setOpeningMaterialId] = useState<string | null>(null);

  // Deliverables Checklist state
  const { data: checklistItems = [] } = useMilestoneChecklistItems(milestone.id);
  const createChecklistItem = useCreateMilestoneChecklistItem();
  const deleteChecklistItem = useDeleteMilestoneChecklistItem();
  const [newChecklistTitle, setNewChecklistTitle] = useState("");
  const [newChecklistDesc, setNewChecklistDesc] = useState("");

  // Library Templates state
  const { data: attachedResources = [] } = useMilestoneResources(milestone.id);
  const attachResource = useAttachMilestoneResource();
  const detachResource = useDetachMilestoneResource();
  const [selectedResourceId, setSelectedResourceId] = useState("");

  const handleOpenMaterial = async (mat: StageMaterial) => {
    const rawUrl = mat.file_url || mat.url;
    if (!rawUrl) return;
    setOpeningMaterialId(mat.id);
    try {
      if (/^https?:\/\//i.test(rawUrl)) {
        window.open(rawUrl, "_blank", "noopener,noreferrer");
      } else {
        const resolved = await resolveDocumentUrl(rawUrl);
        window.open(resolved, "_blank", "noopener,noreferrer");
      }
    } catch {
      toast.error("Could not open material file.");
    } finally {
      setOpeningMaterialId(null);
    }
  };

  const handleAddMaterial = async () => {
    if (!newMatTitle.trim()) {
      toast.error("Please enter a title for the material.");
      return;
    }
    if (!newMatUrl.trim()) {
      toast.error("Please upload a file or paste a public link/video URL.");
      return;
    }

    setIsAddingMaterial(true);
    const newMaterial: StageMaterial = {
      id: crypto.randomUUID(),
      title: newMatTitle.trim(),
      url: newMatUrl.trim(),
      file_url: newMatUrl.trim(),
      file_type: newMatType,
      file_size: newMatSize.trim() || undefined,
    };

    const nextMaterials = [...materials, newMaterial];
    try {
      await updateMaterials.mutateAsync({
        milestoneId: milestone.id,
        materials: nextMaterials,
      });
      setMaterials(nextMaterials);
      setNewMatTitle("");
      setNewMatUrl("");
      setNewMatSize("");
      toast.success("Stage material added!");
    } catch (err) {
      toast.error("Failed to add material", { description: (err as Error).message });
    } finally {
      setIsAddingMaterial(false);
    }
  };

  const handleDeleteMaterial = async (id: string) => {
    const nextMaterials = materials.filter((m) => m.id !== id);
    try {
      await updateMaterials.mutateAsync({
        milestoneId: milestone.id,
        materials: nextMaterials,
      });
      setMaterials(nextMaterials);
      toast.success("Material removed");
    } catch (err) {
      toast.error("Failed to remove material", { description: (err as Error).message });
    }
  };

  const handleAddChecklistItem = async () => {
    if (!newChecklistTitle.trim()) return;
    try {
      await createChecklistItem.mutateAsync({
        milestone_id: milestone.id,
        title: newChecklistTitle.trim(),
        description: newChecklistDesc.trim() || null,
        is_required: true,
        order_index: checklistItems.length + 1,
      });
      toast.success("Checklist item added");
      setNewChecklistTitle("");
      setNewChecklistDesc("");
    } catch (err) {
      toast.error("Failed to add checklist item", { description: (err as Error).message });
    }
  };

  const handleAttachResource = async () => {
    if (!selectedResourceId) return;
    try {
      await attachResource.mutateAsync({
        milestone_id: milestone.id,
        resource_id: selectedResourceId,
        is_required_template: true,
      });
      toast.success("Template resource attached");
      setSelectedResourceId("");
    } catch (err) {
      toast.error("Failed to attach resource", { description: (err as Error).message });
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <span className="rounded bg-gold/15 px-2 py-0.5 text-xs text-navy font-bold">
              Stage {milestone.stage_number}
            </span>
            <span>{milestone.stage_name} · Stage Content & Materials</span>
          </DialogTitle>
          <DialogDescription>
            Upload stage learning materials, video guides, spreadsheets, deliverable checklists, and
            templates.
          </DialogDescription>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-2">
          <TabsList className="grid grid-cols-3 mb-4">
            <TabsTrigger value="materials" className="text-xs font-semibold">
              <FolderArchive className="size-3.5 mr-1.5 text-gold" /> Stage Materials (
              {materials.length})
            </TabsTrigger>
            <TabsTrigger value="checklist" className="text-xs font-semibold">
              <CheckCircle2 className="size-3.5 mr-1.5 text-emerald-600" /> Deliverables (
              {checklistItems.length})
            </TabsTrigger>
            <TabsTrigger value="templates" className="text-xs font-semibold">
              <Paperclip className="size-3.5 mr-1.5 text-navy" /> Library Templates (
              {attachedResources.length})
            </TabsTrigger>
          </TabsList>

          {/* TAB 1: Stage Materials & Media */}
          <TabsContent value="materials" className="space-y-5 focus:outline-none">
            <div className="rounded-xl border border-border/80 bg-muted/10 p-4 space-y-3">
              <div className="flex items-center gap-2">
                <FolderArchive className="size-4 text-gold" />
                <h4 className="text-sm font-semibold text-navy">
                  Add Stage Material or Video Link
                </h4>
              </div>
              <p className="text-xs text-muted-foreground">
                Upload files (PDF, spreadsheets, templates) or paste direct links to videos
                (YouTube, Loom, Vimeo) or interactive tools.
              </p>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <Label className="text-xs flex items-center gap-1 font-medium">
                    Material Title <span className="text-rose-500">*</span>
                  </Label>
                  <Input
                    value={newMatTitle}
                    onChange={(e) => setNewMatTitle(e.target.value)}
                    placeholder="e.g. Problem Validation Video Guide & Framework"
                    className="h-8 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Resource Type</Label>
                  <Select value={newMatType} onValueChange={setNewMatType}>
                    <SelectTrigger className="h-8 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="video">Video / Media (YouTube, Loom, MP4)</SelectItem>
                      <SelectItem value="pdf">PDF Document / Guide</SelectItem>
                      <SelectItem value="xlsx">Excel / Financial Spreadsheet</SelectItem>
                      <SelectItem value="docx">Word Document / Template</SelectItem>
                      <SelectItem value="link">External Link / Tool / Figma</SelectItem>
                      <SelectItem value="zip">ZIP Archive / Toolkit</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-1">
                <Label className="text-xs flex items-center gap-1 font-medium">
                  Upload File or Paste Link / Video URL <span className="text-rose-500">*</span>
                </Label>
                <DocumentUploadField
                  label=""
                  scope="cms"
                  value={newMatUrl && !/^https?:\/\//i.test(newMatUrl) ? newMatUrl : null}
                  onChange={(path) => setNewMatUrl(path ?? "")}
                  hint="Upload a document/video or enter a URL below."
                />
                <Input
                  value={newMatUrl}
                  onChange={(e) => setNewMatUrl(e.target.value)}
                  placeholder="https://... (e.g. YouTube, Loom, Google Drive, or storage path)"
                  className="h-8 text-sm mt-1"
                />
              </div>

              <div className="flex items-center gap-2">
                <Input
                  value={newMatSize}
                  onChange={(e) => setNewMatSize(e.target.value)}
                  placeholder="File size or duration (e.g. 2.4 MB or 12 mins)"
                  className="h-8 text-sm max-w-xs"
                />
                <Button
                  size="sm"
                  onClick={handleAddMaterial}
                  disabled={isAddingMaterial || !newMatTitle.trim() || !newMatUrl.trim()}
                  className="bg-navy text-navy-foreground hover:bg-navy/90 text-xs h-8"
                >
                  {isAddingMaterial ? (
                    <>
                      <Loader2 className="mr-1.5 size-3.5 animate-spin" />
                      Adding Material…
                    </>
                  ) : (
                    <>
                      <Plus className="mr-1.5 size-3.5" />
                      Add Stage Material
                    </>
                  )}
                </Button>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="text-sm font-semibold text-navy flex items-center gap-2">
                <span>Attached Stage Materials ({materials.length})</span>
              </h4>

              {materials.length === 0 ? (
                <div className="rounded-lg border border-dashed p-6 text-center text-xs text-muted-foreground">
                  <FolderArchive className="mx-auto size-8 text-muted-foreground/30 mb-2" />
                  No materials attached directly to this stage yet. Upload a video walkthrough,
                  framework worksheet, or spreadsheet above.
                </div>
              ) : (
                <div className="grid gap-2">
                  {materials.map((m) => {
                    const isOpening = openingMaterialId === m.id;
                    return (
                      <div
                        key={m.id}
                        className="flex items-center justify-between rounded-lg border border-border/80 bg-background p-3 hover:border-gold/50 transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0 pr-3">
                          <div className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted/60">
                            {getMaterialIcon(m.file_type)}
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-navy truncate">
                              {m.title}
                            </div>
                            <div className="flex items-center gap-2 text-[11px] text-muted-foreground uppercase">
                              <span className="font-semibold text-gold">
                                {m.file_type ?? "FILE"}
                              </span>
                              {m.file_size && <span>· {m.file_size}</span>}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleOpenMaterial(m)}
                            disabled={isOpening}
                            className="h-8 px-2.5 text-xs text-navy font-medium"
                            title="Preview / Open Material"
                          >
                            {isOpening ? (
                              <Loader2 className="size-3.5 animate-spin" />
                            ) : (
                              <>
                                <ExternalLink className="size-3.5 mr-1" /> Open
                              </>
                            )}
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleDeleteMaterial(m.id)}
                            className="h-8 w-8 p-0 text-rose-600 hover:text-rose-700 hover:bg-rose-50"
                            title="Remove Material"
                          >
                            <Trash2 className="size-3.5" />
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </TabsContent>

          {/* TAB 2: Deliverable Tasks Checklist */}
          <TabsContent value="checklist" className="space-y-4 focus:outline-none">
            <div>
              <h4 className="flex items-center gap-2 text-sm font-bold text-navy mb-1.5">
                <CheckCircle2 className="size-4 text-emerald-600" /> Deliverable Checklist
                Requirements
              </h4>
              <p className="text-xs text-muted-foreground mb-3">
                Founders must fulfill these items when submitting deliverables for Stage{" "}
                {milestone.stage_number}.
              </p>

              <div className="space-y-2">
                {checklistItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-lg border bg-surface p-3 text-sm"
                  >
                    <div>
                      <div className="font-semibold text-navy flex items-center gap-1.5">
                        {item.title}
                        {item.is_required && (
                          <span className="rounded bg-rose-100 text-rose-800 text-[10px] px-1.5 py-0.2 font-medium">
                            Required
                          </span>
                        )}
                      </div>
                      {item.description && (
                        <p className="text-xs text-muted-foreground mt-0.5">{item.description}</p>
                      )}
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() =>
                        deleteChecklistItem.mutate({ id: item.id, milestone_id: milestone.id })
                      }
                      className="text-rose-600 hover:bg-rose-50 h-8 px-2"
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                ))}

                {checklistItems.length === 0 && (
                  <p className="text-xs text-muted-foreground italic py-1">
                    No discrete checklist items yet. Add one below to guide founders.
                  </p>
                )}
              </div>

              <div className="mt-3 rounded-lg border border-dashed p-3 space-y-2 bg-background">
                <Input
                  placeholder="e.g. Upload completed 3-year cash flow spreadsheet"
                  value={newChecklistTitle}
                  onChange={(e) => setNewChecklistTitle(e.target.value)}
                  className="text-sm h-8"
                />
                <Input
                  placeholder="Additional instructions or guidelines (optional)"
                  value={newChecklistDesc}
                  onChange={(e) => setNewChecklistDesc(e.target.value)}
                  className="text-xs h-8"
                />
                <div className="flex justify-end">
                  <Button
                    size="sm"
                    onClick={handleAddChecklistItem}
                    disabled={!newChecklistTitle.trim() || createChecklistItem.isPending}
                    className="bg-navy text-navy-foreground text-xs h-7"
                  >
                    <Plus className="mr-1 size-3" /> Add Requirement
                  </Button>
                </div>
              </div>
            </div>
          </TabsContent>

          {/* TAB 3: Attached Templates & Resources from Library */}
          <TabsContent value="templates" className="space-y-4 focus:outline-none">
            <div>
              <h4 className="flex items-center gap-2 text-sm font-bold text-navy mb-1.5">
                <Paperclip className="size-4 text-gold" /> Attach Platform Library Resources
              </h4>
              <p className="text-xs text-muted-foreground mb-3">
                Link existing templates from the platform-wide resource library to Stage{" "}
                {milestone.stage_number}.
              </p>

              <div className="space-y-2">
                {attachedResources.map((rel: any) => {
                  const res = rel.resources;
                  return (
                    <div
                      key={rel.id}
                      className="flex items-center justify-between rounded-lg border bg-surface p-3 text-sm"
                    >
                      <div className="flex items-center gap-2.5">
                        <FileText className="size-4 text-gold" />
                        <div>
                          <div className="font-semibold text-navy">
                            {res?.title ?? "Attached File"}
                          </div>
                          <div className="text-xs text-muted-foreground">{res?.category}</div>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() =>
                          detachResource.mutate({
                            milestone_id: milestone.id,
                            resource_id: rel.resource_id,
                          })
                        }
                        className="text-rose-600 hover:bg-rose-50 h-8 px-2"
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  );
                })}

                {attachedResources.length === 0 && (
                  <p className="text-xs text-muted-foreground italic py-1">
                    No library templates attached to this stage yet.
                  </p>
                )}
              </div>

              <div className="mt-3 flex items-center gap-2">
                <select
                  value={selectedResourceId}
                  onChange={(e) => setSelectedResourceId(e.target.value)}
                  className="h-8 flex-1 rounded-md border border-input bg-background px-3 text-xs"
                >
                  <option value="">Select a resource from the library…</option>
                  {allResources.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.title} ({r.category})
                    </option>
                  ))}
                </select>
                <Button
                  size="sm"
                  onClick={handleAttachResource}
                  disabled={!selectedResourceId || attachResource.isPending}
                  className="bg-navy text-navy-foreground text-xs h-8"
                >
                  Attach
                </Button>
              </div>
            </div>
          </TabsContent>
        </Tabs>

        <DialogFooter className="mt-4 border-t pt-3">
          <Button onClick={onClose} className="bg-navy text-navy-foreground">
            Done
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
