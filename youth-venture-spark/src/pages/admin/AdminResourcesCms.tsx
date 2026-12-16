import { useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Pill, EmptyHint, SectionTitle, DocumentUploadField } from "@/components/shared";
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
import { AnnouncementsModal } from "@/components/admin/AnnouncementsModal";
import { FaqsModal } from "@/components/admin/FaqsModal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/app/auth-context";
import { supabase } from "@/lib/client";
import {
  useAdminResources,
  useCreateResource,
  useUpdateResource,
  useDeleteResource,
  useToggleResourcePublished,
} from "@/hooks/useResources";
import { resolveDocumentUrl } from "@/hooks/useUpload";
import {
  RESOURCE_CATEGORIES,
  SUSTAINABLE_DEVELOPMENT_GOALS,
  PLATFORM_SECTORS,
  formatBytes,
} from "@/lib/resource-taxonomy";
import type { Resource } from "@/lib/rows";
import {
  Plus,
  FileText,
  Trash2,
  Edit2,
  ExternalLink,
  Download,
  Loader2,
  CheckCircle,
  Eye,
  EyeOff,
} from "lucide-react";
import { toast } from "sonner";

export default function AdminResourcesCms() {
  const { user } = useAuth();
  const { data: resources = [], isLoading: resourcesLoading } = useAdminResources();
  const createResource = useCreateResource();
  const updateResource = useUpdateResource();
  const deleteResource = useDeleteResource();
  const togglePublished = useToggleResourcePublished();

  // New Resource form state
  const [resourceTitle, setResourceTitle] = useState("");
  const [resourceCategory, setResourceCategory] = useState<string>(RESOURCE_CATEGORIES[0]);
  const [resourceDescription, setResourceDescription] = useState("");
  const [uploadedFilePath, setUploadedFilePath] = useState<string | null>(null);
  const [externalUrl, setExternalUrl] = useState("");
  const [selectedSdgs, setSelectedSdgs] = useState<string[]>([]);
  const [selectedSectors, setSelectedSectors] = useState<string[]>([]);
  const [isPublishedNew, setIsPublishedNew] = useState(true);

  // Edit Resource modal state
  const [editingResource, setEditingResource] = useState<Resource | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editCategory, setEditCategory] = useState<string>(RESOURCE_CATEGORIES[0]);
  const [editDescription, setEditDescription] = useState("");
  const [editUploadedFilePath, setEditUploadedFilePath] = useState<string | null>(null);
  const [editExternalUrl, setEditExternalUrl] = useState("");
  const [editSdgs, setEditSdgs] = useState<string[]>([]);
  const [editSectors, setEditSectors] = useState<string[]>([]);
  const [editPublished, setEditPublished] = useState(true);

  // Delete confirmation state
  const [deletingResource, setDeletingResource] = useState<Resource | null>(null);

  // Testing link state
  const [testingId, setTestingId] = useState<string | null>(null);

  const toggleArrayItem = (arr: string[], setArr: (val: string[]) => void, item: string) => {
    setArr(arr.includes(item) ? arr.filter((x) => x !== item) : [...arr, item]);
  };

  const addResource = async () => {
    const trimmedTitle = resourceTitle.trim();
    if (!trimmedTitle) {
      toast.error("Resource title is required");
      return;
    }

    const finalUrl = externalUrl.trim() || uploadedFilePath?.trim() || "";
    if (!finalUrl) {
      toast.error("Please upload a file or provide a link");
      return;
    }

    try {
      let currentUserId = user?.id;
      if (!currentUserId) {
        const { data: authData } = await supabase.auth.getUser();
        currentUserId = authData?.user?.id;
      }

      await createResource.mutateAsync({
        title: trimmedTitle,
        category: resourceCategory,
        description: resourceDescription.trim() || null,
        file_url: finalUrl,
        uploaded_by: currentUserId ?? null,
        sdg_tags: selectedSdgs.length > 0 ? selectedSdgs : null,
        sector_tags: selectedSectors.length > 0 ? selectedSectors : null,
        is_published: isPublishedNew,
      });

      toast.success("Resource posted successfully!");
      setResourceTitle("");
      setResourceDescription("");
      setUploadedFilePath(null);
      setExternalUrl("");
      setSelectedSdgs([]);
      setSelectedSectors([]);
    } catch (err) {
      toast.error("Could not post resource", { description: (err as Error).message });
    }
  };

  const openEditModal = (r: Resource) => {
    setEditingResource(r);
    setEditTitle(r.title);
    setEditCategory(r.category);
    setEditDescription(r.description ?? "");
    if (/^https?:\/\//i.test(r.file_url)) {
      setEditExternalUrl(r.file_url);
      setEditUploadedFilePath(null);
    } else {
      setEditUploadedFilePath(r.file_url);
      setEditExternalUrl("");
    }
    setEditSdgs(r.sdg_tags ?? []);
    setEditSectors(r.sector_tags ?? []);
    setEditPublished(r.is_published);
  };

  const handleUpdate = async () => {
    if (!editingResource) return;
    if (!editTitle.trim()) {
      toast.error("Title is required");
      return;
    }
    const finalEditUrl = editExternalUrl.trim() || editUploadedFilePath?.trim() || "";
    if (!finalEditUrl) {
      toast.error("Please upload a file or provide an external link");
      return;
    }

    try {
      await updateResource.mutateAsync({
        id: editingResource.id,
        patch: {
          title: editTitle.trim(),
          category: editCategory,
          description: editDescription.trim() || null,
          file_url: finalEditUrl,
          sdg_tags: editSdgs.length > 0 ? editSdgs : null,
          sector_tags: editSectors.length > 0 ? editSectors : null,
          is_published: editPublished,
        },
      });
      toast.success("Resource updated successfully");
      setEditingResource(null);
    } catch (err) {
      toast.error("Could not update resource", { description: (err as Error).message });
    }
  };

  const handleDelete = async () => {
    if (!deletingResource) return;
    try {
      await deleteResource.mutateAsync(deletingResource.id);
      toast.success("Resource deleted");
      setDeletingResource(null);
    } catch (err) {
      toast.error("Could not delete resource", { description: (err as Error).message });
    }
  };

  const handleTogglePublish = async (r: Resource) => {
    const nextState = !r.is_published;
    try {
      await togglePublished.mutateAsync({ id: r.id, is_published: nextState });
      toast.success(nextState ? "Resource published" : "Resource moved to draft");
    } catch (err) {
      toast.error("Failed to update status", { description: (err as Error).message });
    }
  };

  const handleTestLink = async (r: Resource) => {
    setTestingId(r.id);
    try {
      if (/^https?:\/\//i.test(r.file_url)) {
        window.open(r.file_url, "_blank", "noopener,noreferrer");
      } else {
        const resolved = await resolveDocumentUrl(r.file_url);
        if (!resolved || (resolved === r.file_url && !resolved.startsWith("http"))) {
          toast.error("Storage path could not be resolved.");
          return;
        }
        window.open(resolved, "_blank", "noopener,noreferrer");
      }
    } catch (err) {
      toast.error("Failed to open file", { description: (err as Error).message });
    } finally {
      setTestingId(null);
    }
  };

  return (
    <AppShell
      title="Admin · Resources & CMS"
      subtitle="The resource library, homepage announcements, and FAQs — all editable without a code deploy."
    >
      <section>
        <SectionTitle title="Add New Resource" />
        <div className="card-soft mb-8 space-y-4 p-5">
          <div className="grid gap-3 md:grid-cols-[1fr_200px]">
            <div>
              <Label className="text-xs font-semibold text-navy">Resource Title</Label>
              <Input
                placeholder="e.g. Financial Model Template (Pre-seed to Series A)"
                value={resourceTitle}
                onChange={(e) => setResourceTitle(e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <Label className="text-xs font-semibold text-navy">Category</Label>
              <select
                value={resourceCategory}
                onChange={(e) => setResourceCategory(e.target.value)}
                className="mt-1 h-9 w-full rounded-md border border-input bg-background px-3 text-sm font-medium"
              >
                {RESOURCE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <Label className="text-xs font-semibold text-navy">Description / How to Use</Label>
            <Textarea
              placeholder="Brief explanation of what this tool/template is for and how founders should use it..."
              value={resourceDescription}
              onChange={(e) => setResourceDescription(e.target.value)}
              className="mt-1 h-20 text-sm"
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <Label className="text-xs font-semibold text-navy mb-1.5 block">
                Target Sectors (Optional)
              </Label>
              <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto rounded-md border p-2 bg-background">
                {PLATFORM_SECTORS.map((sector) => {
                  const active = selectedSectors.includes(sector);
                  return (
                    <button
                      key={sector}
                      type="button"
                      onClick={() => toggleArrayItem(selectedSectors, setSelectedSectors, sector)}
                      className={`rounded px-2 py-1 text-xs transition ${
                        active
                          ? "bg-navy text-navy-foreground font-medium"
                          : "bg-surface text-muted-foreground hover:bg-muted"
                      }`}
                    >
                      {sector}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <Label className="text-xs font-semibold text-navy mb-1.5 block">
                SDG Alignment (Optional)
              </Label>
              <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto rounded-md border p-2 bg-background">
                {SUSTAINABLE_DEVELOPMENT_GOALS.map((sdg) => {
                  const active = selectedSdgs.includes(sdg);
                  return (
                    <button
                      key={sdg}
                      type="button"
                      onClick={() => toggleArrayItem(selectedSdgs, setSelectedSdgs, sdg)}
                      className={`rounded px-2 py-1 text-xs transition ${
                        active
                          ? "bg-gold text-navy font-semibold"
                          : "bg-surface text-muted-foreground hover:bg-muted"
                      }`}
                    >
                      {sdg}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="pt-2">
            <DocumentUploadField
              label="Upload Resource File"
              scope="cms"
              value={uploadedFilePath}
              onChange={(path) => {
                setUploadedFilePath(path);
                if (path) setExternalUrl("");
              }}
              hint="Upload a PDF, template spreadsheet, presentation, or toolkit (max 10MB)."
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex-1 min-w-40">
              <Label className="text-xs text-muted-foreground mb-1 block">
                …or provide an external URL
              </Label>
              <Input
                placeholder="https://example.com/guide.pdf"
                value={externalUrl}
                onChange={(e) => {
                  setExternalUrl(e.target.value);
                  if (e.target.value) setUploadedFilePath(null);
                }}
              />
            </div>
            <div className="flex items-center gap-4 self-end">
              <label className="flex items-center gap-2 text-sm text-navy cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPublishedNew}
                  onChange={(e) => setIsPublishedNew(e.target.checked)}
                  className="rounded border-input text-navy focus:ring-gold"
                />
                Publish immediately
              </label>
              <Button
                type="button"
                onClick={addResource}
                disabled={createResource.isPending}
                className="bg-navy text-navy-foreground hover:bg-navy/90 font-semibold"
              >
                {createResource.isPending ? (
                  <Loader2 className="mr-1.5 size-4 animate-spin" />
                ) : (
                  <Plus className="mr-1.5 size-4" />
                )}
                Post Resource
              </Button>
            </div>
          </div>

          {uploadedFilePath && (
            <div className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded px-2.5 py-1.5 flex items-center gap-1.5">
              <CheckCircle className="size-3.5 text-emerald-600 shrink-0" />
              <span>
                Ready to post uploaded file:{" "}
                <strong className="font-mono">{uploadedFilePath}</strong>
              </span>
            </div>
          )}
          {externalUrl && (
            <div className="text-xs text-blue-700 bg-blue-50 border border-blue-200 rounded px-2.5 py-1.5 flex items-center gap-1.5">
              <ExternalLink className="size-3.5 text-blue-600 shrink-0" />
              <span>
                Ready to post external link: <strong className="break-all">{externalUrl}</strong>
              </span>
            </div>
          )}
        </div>

        <SectionTitle title="Existing Resources" />
        {resourcesLoading ? (
          <div className="grid gap-3 md:grid-cols-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-32 rounded-xl" />
            ))}
          </div>
        ) : resources.length === 0 ? (
          <EmptyHint>No resources uploaded yet.</EmptyHint>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {resources.map((r) => {
              const isTesting = testingId === r.id;
              const isExternal = /^https?:\/\//i.test(r.file_url);

              return (
                <div
                  key={r.id}
                  className="card-soft flex flex-col justify-between p-4 transition-all hover:border-navy/30"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <div className="grid size-8 place-items-center rounded bg-accent text-navy">
                          <FileText className="size-4" />
                        </div>
                        <div>
                          <div className="font-semibold text-navy text-sm leading-tight">
                            {r.title}
                          </div>
                          <div className="text-xs text-muted-foreground">{r.category}</div>
                        </div>
                      </div>
                      <Pill tone={r.is_published ? "success" : "warning"}>
                        {r.is_published ? "Published" : "Draft"}
                      </Pill>
                    </div>

                    {r.description && (
                      <p className="mt-2 text-xs text-muted-foreground line-clamp-2">
                        {r.description}
                      </p>
                    )}

                    <div className="mt-2 flex flex-wrap gap-1">
                      {r.sdg_tags?.slice(0, 2).map((sdg) => (
                        <span
                          key={sdg}
                          className="rounded bg-gold/15 px-1.5 py-0.5 text-[10px] text-navy font-medium"
                        >
                          {sdg}
                        </span>
                      ))}
                      {r.sector_tags?.slice(0, 1).map((sector) => (
                        <span
                          key={sector}
                          className="rounded bg-navy/10 px-1.5 py-0.5 text-[10px] text-navy"
                        >
                          {sector}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-border/50 pt-2.5 text-xs text-muted-foreground">
                    <button
                      type="button"
                      onClick={() => handleTestLink(r)}
                      disabled={isTesting}
                      className="inline-flex items-center gap-1 text-xs text-navy hover:text-gold font-medium"
                    >
                      {isTesting ? (
                        <Loader2 className="size-3.5 animate-spin" />
                      ) : isExternal ? (
                        <ExternalLink className="size-3.5" />
                      ) : (
                        <Download className="size-3.5" />
                      )}
                      Test Link
                    </button>

                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleTogglePublish(r)}
                        className="h-8 px-2 text-xs"
                        title={r.is_published ? "Unpublish" : "Publish"}
                      >
                        {r.is_published ? (
                          <EyeOff className="size-3.5 text-amber-600" />
                        ) : (
                          <Eye className="size-3.5 text-emerald-600" />
                        )}
                        <span className="ml-1">{r.is_published ? "Unpublish" : "Publish"}</span>
                      </Button>

                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openEditModal(r)}
                        className="h-8 px-2 text-xs"
                      >
                        <Edit2 className="size-3.5 mr-1" /> Edit
                      </Button>

                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setDeletingResource(r)}
                        className="h-8 px-2 text-xs text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Edit Resource Dialog */}
      <Dialog open={!!editingResource} onOpenChange={(open) => !open && setEditingResource(null)}>
        <DialogContent className="max-w-lg max-h-[90vh] flex flex-col overflow-hidden p-6">
          <DialogHeader className="shrink-0 pb-2">
            <DialogTitle>Edit Resource</DialogTitle>
            <DialogDescription>
              Update details, file path, or category for this resource.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-2 overflow-y-auto pr-2 flex-1">
            <div>
              <Label className="text-xs font-semibold">Title</Label>
              <Input
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="mt-1"
              />
            </div>

            <div>
              <Label className="text-xs font-semibold">Category</Label>
              <select
                value={editCategory}
                onChange={(e) => setEditCategory(e.target.value)}
                className="mt-1 h-9 w-full rounded-md border border-input bg-background px-3 text-sm font-medium"
              >
                {RESOURCE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <Label className="text-xs font-semibold">Description</Label>
              <Textarea
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                className="mt-1 h-20 text-sm"
              />
            </div>

            <div className="pt-1">
              <DocumentUploadField
                label="Resource File (Upload / Replace)"
                scope="cms"
                value={editUploadedFilePath}
                onChange={(path) => {
                  setEditUploadedFilePath(path);
                  if (path) setEditExternalUrl("");
                }}
                hint="Upload or drag a file to replace the existing document (PDF, Excel, Word, PPT up to 10MB)."
              />
            </div>

            <div>
              <Label className="text-xs font-semibold">…or External URL</Label>
              <Input
                placeholder="https://example.com/guide.pdf"
                value={editExternalUrl}
                onChange={(e) => {
                  setEditExternalUrl(e.target.value);
                  if (e.target.value) setEditUploadedFilePath(null);
                }}
                className="mt-1"
              />
              <p className="mt-1 text-[11px] text-muted-foreground">
                External resource or webinar/video link.
              </p>
            </div>

            {editUploadedFilePath && (
              <div className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded px-2.5 py-1.5 flex items-center gap-1.5">
                <CheckCircle className="size-3.5 text-emerald-600 shrink-0" />
                <span>
                  Selected document file:{" "}
                  <strong className="font-mono">{editUploadedFilePath}</strong>
                </span>
              </div>
            )}
            {editExternalUrl && (
              <div className="text-xs text-blue-700 bg-blue-50 border border-blue-200 rounded px-2.5 py-1.5 flex items-center gap-1.5">
                <ExternalLink className="size-3.5 text-blue-600 shrink-0" />
                <span>
                  Selected external link: <strong className="break-all">{editExternalUrl}</strong>
                </span>
              </div>
            )}

            <div className="flex items-center gap-2 pt-2">
              <input
                type="checkbox"
                id="edit_published"
                checked={editPublished}
                onChange={(e) => setEditPublished(e.target.checked)}
                className="rounded border-input text-navy focus:ring-gold"
              />
              <Label htmlFor="edit_published" className="text-xs font-medium cursor-pointer">
                Published (visible in Resource Library)
              </Label>
            </div>
          </div>

          <DialogFooter className="shrink-0 pt-4 border-t border-border/60">
            <Button variant="outline" onClick={() => setEditingResource(null)}>
              Cancel
            </Button>
            <Button
              onClick={handleUpdate}
              disabled={updateResource.isPending}
              className="bg-navy text-navy-foreground hover:bg-navy/90"
            >
              {updateResource.isPending ? "Saving…" : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Alert Dialog */}
      <AlertDialog
        open={!!deletingResource}
        onOpenChange={(open) => !open && setDeletingResource(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Resource?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete &ldquo;{deletingResource?.title}&rdquo;? This action
              cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-rose-600 text-white hover:bg-rose-700"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <section className="mt-12 flex flex-wrap gap-4">
        <AnnouncementsModal isOpen={false} onClose={() => {}} />
        <FaqsModal />
      </section>
    </AppShell>
  );
}
