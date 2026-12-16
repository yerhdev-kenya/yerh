import { useState, useEffect } from "react";
import {
  useAnnouncements,
  useCreateAnnouncement,
  useUpdateAnnouncement,
  useDeleteAnnouncement,
} from "@/hooks/useCms";
import { useGroups } from "@/hooks/useGroups";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Trash2, Plus, Megaphone, Loader2, Pencil } from "lucide-react";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function AnnouncementsModal(props: any) {
  const [isOpen, setIsOpen] = useState(false);

  const { data: announcements = [] } = useAnnouncements();
  const createAnnouncement = useCreateAnnouncement();
  const updateAnnouncement = useUpdateAnnouncement();
  const deleteAnnouncement = useDeleteAnnouncement();

  const { getGroups } = useGroups();
  const { data: allGroups = [] } = getGroups;

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [targetGroupId, setTargetGroupId] = useState<string>("all");
  const [expiresInDays, setExpiresInDays] = useState("3");
  const [editingId, setEditingId] = useState<string | null>(null);

  const activeAnnouncements = announcements?.filter((a) => a.is_active) || [];

  const handleSave = () => {
    if (!title || !body) return toast.error("Title and body are required");

    const days = parseInt(expiresInDays);
    if (isNaN(days) || days < 1) return toast.error("Invalid expiration days");

    const dateObj = new Date();
    const expiresObj = new Date();
    expiresObj.setDate(expiresObj.getDate() + days);

    const audience = "all" as const;
    const finalGroupId = targetGroupId === "all" ? null : targetGroupId;

    if (editingId) {
      updateAnnouncement.mutate(
        {
          id: editingId,
          patch: {
            title,
            body,
            audience,
            target_group_id: finalGroupId,
            expires_at: expiresObj.toISOString(),
          },
        },
        {
          onSuccess: () => {
            toast.success("Announcement updated!");
            resetForm();
          },
        },
      );
    } else {
      createAnnouncement.mutate(
        {
          title,
          body,
          audience,
          target_group_id: finalGroupId,
          scheduledAt: dateObj,
          expiresAt: expiresObj,
        },
        {
          onSuccess: () => {
            toast.success("Announcement posted!");
            resetForm();
          },
        },
      );
    }
  };

  const resetForm = () => {
    setTitle("");
    setBody("");
    setTargetGroupId("all");
    setExpiresInDays("3");
    setEditingId(null);
  };

  const handleEdit = (a: any) => {
    setEditingId(a.id);
    setTitle(a.title);
    setBody(a.body);
    setTargetGroupId(a.target_group_id || "all");

    if (a.expires_at) {
      const diff = new Date(a.expires_at).getTime() - new Date().getTime();
      const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
      setExpiresInDays(Math.max(1, days).toString());
    } else {
      setExpiresInDays("3");
    }
  };

  const isPending = createAnnouncement.isPending || updateAnnouncement.isPending;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="h-24 w-full sm:w-64 flex-col gap-2 relative">
          <Megaphone className="size-6 text-navy" />
          <span className="font-semibold text-navy">Manage Announcements</span>
          <span className="text-xs text-muted-foreground">
            {activeAnnouncements.length} active now
          </span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Platform Announcements</DialogTitle>
          <DialogDescription>
            Broadcast messages to the landing page and specific user dashboards.
          </DialogDescription>
        </DialogHeader>

        <div className="grid md:grid-cols-2 gap-8 mt-4">
          <div className="space-y-4">
            <h3 className="font-semibold text-sm">
              {editingId ? "Edit Announcement" : "Post New Announcement"}
            </h3>

            <div className="space-y-2">
              <label className="text-xs font-medium text-muted-foreground">Title</label>
              <Input
                placeholder="e.g., Scheduled Maintenance"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-muted-foreground">Message Body</label>
              <Textarea
                placeholder="Details about the announcement..."
                className="resize-none h-24"
                value={body}
                onChange={(e) => setBody(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-medium text-muted-foreground">Target Audience</label>
                <Select value={targetGroupId} onValueChange={setTargetGroupId}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Global (All Users & Landing Page)</SelectItem>
                    {allGroups.map((g: any) => (
                      <SelectItem key={g.id} value={g.id}>
                        Only {g.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-medium text-muted-foreground">Duration (Days)</label>
                <Input
                  type="number"
                  min="1"
                  value={expiresInDays}
                  onChange={(e) => setExpiresInDays(e.target.value)}
                />
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <Button
                onClick={handleSave}
                disabled={isPending}
                className="flex-1 bg-navy text-white hover:bg-navy/90"
              >
                {isPending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : editingId ? (
                  "Save Changes"
                ) : (
                  "Post Announcement"
                )}
              </Button>
              {editingId && (
                <Button variant="outline" onClick={resetForm}>
                  Cancel
                </Button>
              )}
            </div>
          </div>

          <div className="space-y-4 border-t md:border-t-0 md:border-l pt-6 md:pt-0 md:pl-6">
            <h3 className="font-semibold text-sm">Active Announcements</h3>
            {activeAnnouncements.length === 0 ? (
              <p className="text-sm text-muted-foreground italic">No active announcements.</p>
            ) : (
              <div className="space-y-3">
                {activeAnnouncements.map((a: any) => (
                  <div key={a.id} className="p-3 border rounded-lg bg-slate-50 relative group">
                    <h4 className="font-semibold text-sm text-navy pr-12">{a.title}</h4>
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{a.body}</p>

                    {a.target_group_id && (
                      <span className="inline-block mt-2 px-2 py-0.5 bg-indigo-100 text-indigo-700 rounded-full text-[10px] font-medium">
                        Targeted Group
                      </span>
                    )}

                    <div className="absolute top-2 right-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-slate-500 hover:text-navy"
                        onClick={() => handleEdit(a)}
                      >
                        <Pencil className="size-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-rose-500 hover:text-rose-600 hover:bg-rose-50"
                        onClick={() => deleteAnnouncement.mutate(a.id)}
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
