import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DateTimePicker } from "@/components/ui/date-time-picker";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogTrigger,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Megaphone, Pencil, Trash, X } from "lucide-react";
import { toast } from "sonner";
import { useCreateAnnouncement, useUpdateAnnouncement, useDeleteAnnouncement, useAdminCms } from "@/hooks/useCms";
import { Link } from "react-router-dom";
import { LivePreview } from "@/components/admin/LivePreview";

export function AnnouncementsModal() {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);

  const { data: cms } = useAdminCms();
  const createAnnouncement = useCreateAnnouncement();
  const updateAnnouncement = useUpdateAnnouncement();
  const deleteAnnouncement = useDeleteAnnouncement();

  function saveAnnouncement() {
    if (!title.trim() || !body.trim()) return toast.error("Title and message are required.");
    const dateObj = scheduledAt ? new Date(scheduledAt) : undefined;
    const expiresObj = expiresAt ? new Date(expiresAt) : undefined;

    if (dateObj && expiresObj && expiresObj <= dateObj) {
      return toast.error("Expiration time must be after the start time.");
    }

    const resetForm = () => {
      setTitle("");
      setBody("");
      setScheduledAt("");
      setExpiresAt("");
      setEditingId(null);
    };

    if (editingId) {
      updateAnnouncement.mutate(
        { 
          id: editingId, 
          patch: { 
            title, 
            body, 
            created_at: dateObj ? dateObj.toISOString() : undefined,
            expires_at: expiresObj ? expiresObj.toISOString() : null 
          } 
        },
        {
          onSuccess: () => {
            toast.success("Announcement updated!");
            resetForm();
          },
          onError: (err) => toast.error("Could not update", { description: err.message }),
        }
      );
    } else {
      createAnnouncement.mutate(
        { title, body, audience: "all", scheduledAt: dateObj, expiresAt: expiresObj },
        {
          onSuccess: () => {
            toast.success("Announcement posted!");
            resetForm();
          },
          onError: (err) => toast.error("Could not post", { description: err.message }),
        }
      );
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2">
          <Megaphone className="size-4" /> Manage Announcements
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Announcements</DialogTitle>
          <DialogDescription>Post a new announcement or manage existing ones.</DialogDescription>
        </DialogHeader>

        <div className="card-soft mb-4 space-y-3 p-4">
          <Input placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
          <Textarea
            placeholder="Message"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={2}
          />
          <div className="flex gap-4">
            <div className="flex-1">
              <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground block mb-1">
                Start time (optional)
              </label>
              <DateTimePicker
                value={scheduledAt}
                onChange={setScheduledAt}
                placeholder="Select start date & time..."
              />
            </div>
            <div className="flex-1">
              <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground block mb-1">
                End time (optional)
              </label>
              <DateTimePicker
                value={expiresAt}
                onChange={setExpiresAt}
                placeholder="Select end date & time..."
              />
            </div>
          </div>

          <LivePreview
            description="the dashboard announcement bar"
            devices={["desktop"]}
            contentHeight={120}
          >
            <AnnouncementPreview title={title} body={body} />
          </LivePreview>

          <Button
            onClick={saveAnnouncement}
            disabled={createAnnouncement.isPending || updateAnnouncement.isPending}
            className="bg-navy text-navy-foreground hover:bg-navy/90 w-full"
          >
            <Megaphone className="size-4 mr-2" /> {editingId ? "Update" : scheduledAt ? "Schedule" : "Post"} announcement
          </Button>
          {editingId && (
            <Button
              variant="ghost"
              onClick={() => {
                setTitle("");
                setBody("");
                setScheduledAt("");
                setExpiresAt("");
                setEditingId(null);
              }}
              className="w-full text-muted-foreground hover:text-navy"
            >
              Cancel Edit
            </Button>
          )}
        </div>

        <div className="space-y-2 mt-4">
          <h3 className="font-semibold text-navy text-sm">Past & Scheduled Announcements</h3>
          {(cms?.announcements ?? []).map((a) => (
            <div key={a.id} className="card-soft p-3 flex items-start justify-between gap-4">
              <div>
                <div className="text-sm font-medium text-navy">{a.title}</div>
                <p className="text-xs text-muted-foreground">{a.body}</p>
                <div className="flex gap-2 items-center mt-1">
                  <p className="text-[10px] text-muted-foreground uppercase">
                    {new Date(a.expires_at || "").getTime() > Date.now()
                      ? new Date(a.created_at).getTime() > Date.now()
                        ? "Scheduled"
                        : "Active"
                      : "Expired"}
                  </p>
                  {a.created_at && (
                    <p className="text-[10px] text-gold uppercase">
                      From: {new Date(a.created_at).toLocaleString()}
                    </p>
                  )}
                  {a.expires_at && (
                    <p className="text-[10px] text-red-400 uppercase">
                      To: {new Date(a.expires_at).toLocaleString()}
                    </p>
                  )}
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <Button
                  size="icon"
                  variant="ghost"
                  className="size-7 text-muted-foreground hover:text-gold"
                  title="Edit announcement"
                  onClick={() => {
                    setTitle(a.title);
                    setBody(a.body);
                    setScheduledAt(a.created_at ? new Date(a.created_at).toISOString().slice(0, 16) : "");
                    setExpiresAt(a.expires_at ? new Date(a.expires_at).toISOString().slice(0, 16) : "");
                    setEditingId(a.id);
                  }}
                >
                  <Pencil className="size-3.5" />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  className="size-7 text-muted-foreground hover:text-red-500"
                  onClick={() => {
                    if (confirm("Delete this announcement?")) {
                      deleteAnnouncement.mutate(a.id, {
                        onSuccess: () => toast.success("Announcement deleted"),
                        onError: (err) =>
                          toast.error("Error deleting", { description: err.message }),
                      });
                    }
                  }}
                >
                  <Trash className="size-3.5" />
                </Button>
              </div>
            </div>
          ))}
          {(cms?.announcements ?? []).length === 0 && (
            <div className="text-sm text-muted-foreground">No announcements yet.</div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

/** Mirrors the dashboard announcement bar exactly. */
function AnnouncementPreview({ title, body }: { title: string; body: string }) {
  return (
    <div className="flex h-full w-full bg-white relative">
      <div className="bg-gold text-navy px-4 py-2 flex items-center justify-between shadow-md relative z-40 overflow-hidden group w-full absolute top-0 left-0 right-0">
        <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/4 w-32 h-32 bg-white/20 rounded-full blur-2xl pointer-events-none" />

        <div className="flex-1 min-w-0 flex items-center gap-3">
          <div className="bg-navy/10 p-1.5 rounded-full shrink-0">
            <Megaphone className="size-4 text-navy" />
          </div>
          <div className="flex items-center gap-2 truncate">
            <span className="font-bold text-sm shrink-0">Announcement:</span>
            <span className="text-sm font-medium truncate">
              {title.trim() || "Announcement title"}
            </span>
            <span className="text-navy/70 text-sm truncate hidden sm:inline-block">
              � {body.trim() || "Your message appears here."}
            </span>
            <span className="text-xs font-bold underline shrink-0 hover:text-white transition-colors ml-2 cursor-pointer">
              Read more
            </span>
          </div>
        </div>

        <button className="shrink-0 ml-4 p-1 rounded-full hover:bg-navy/10 transition-colors pointer-events-none">
          <X className="size-4" />
        </button>
      </div>
    </div>
  );
}
