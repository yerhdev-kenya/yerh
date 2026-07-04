import { useState } from "react";
import { AppShell } from "@/components/yerh/AppShell";
import { Pill } from "@/components/yerh/ui-bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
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
import { EVENTS as INITIAL_EVENTS, type EventItem } from "@/app/mock-data";
import { Plus, Pencil, Trash2, Calendar, MapPin } from "lucide-react";
import { toast } from "sonner";

const EVENT_TYPES: EventItem["type"][] = [
  "Bootcamp",
  "Summit",
  "Demo Day",
  "Exhibition",
  "Workshop",
];

type EventFormState = Omit<EventItem, "id" | "registered"> & { id?: string };

const emptyForm: EventFormState = {
  name: "",
  type: "Bootcamp",
  date: "",
  location: "",
  description: "",
  spots: 50,
};

export default function AdminEvents() {
  const [events, setEvents] = useState<EventItem[]>(INITIAL_EVENTS);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState<EventFormState>(emptyForm);
  const [deleteTarget, setDeleteTarget] = useState<EventItem | null>(null);

  const isEditing = !!form.id;

  const openCreate = () => {
    setForm(emptyForm);
    setDialogOpen(true);
  };

  const openEdit = (event: EventItem) => {
    setForm({ ...event });
    setDialogOpen(true);
  };

  const handleSave = () => {
    if (!form.name.trim() || !form.date.trim()) {
      toast.error("Event name and date are required.");
      return;
    }
    if (isEditing) {
      setEvents((es) => es.map((e) => (e.id === form.id ? { ...e, ...form, id: form.id! } : e)));
      toast.success("Event updated", { description: form.name });
    } else {
      const newEvent: EventItem = { ...form, id: `e${Date.now()}`, registered: 0 };
      setEvents((es) => [newEvent, ...es]);
      toast.success("Event created", { description: "It's now open for registration." });
    }
    setDialogOpen(false);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    setEvents((es) => es.filter((e) => e.id !== deleteTarget.id));
    toast.success("Event removed", { description: deleteTarget.name });
    setDeleteTarget(null);
  };

  return (
    <AppShell
      title="Admin · Events"
      subtitle="Manage bootcamps, summits and exhibitions."
      actions={
        <Button
          size="sm"
          className="bg-navy text-navy-foreground hover:bg-navy/90"
          onClick={openCreate}
        >
          <Plus className="size-4" /> New event
        </Button>
      }
    >
      <div className="grid gap-4 md:grid-cols-2">
        {events.map((e) => (
          <div key={e.id} className="card-soft p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <Pill tone="gold">{e.type}</Pill>
                <h3 className="mt-2 font-display text-lg font-semibold text-navy">{e.name}</h3>
                <div className="mt-2 flex flex-wrap gap-4 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="size-3.5" /> {e.date}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="size-3.5" /> {e.location}
                  </span>
                </div>
              </div>
              <div className="flex gap-1">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => openEdit(e)}
                  aria-label={`Edit ${e.name}`}
                >
                  <Pencil className="size-4" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setDeleteTarget(e)}
                  aria-label={`Delete ${e.name}`}
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            </div>
            <div className="mt-4 flex items-center gap-3">
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full bg-gold"
                  style={{ width: `${Math.min(100, (e.registered / e.spots) * 100)}%` }}
                />
              </div>
              <div className="text-xs font-medium text-navy">
                {e.registered}/{e.spots}
              </div>
            </div>
          </div>
        ))}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{isEditing ? "Edit event" : "New event"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <Label htmlFor="name">Event name</Label>
              <Input
                id="name"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="e.g. Investor Readiness Workshop"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Type</Label>
                <Select
                  value={form.type}
                  onValueChange={(v) => setForm((f) => ({ ...f, type: v as EventItem["type"] }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {EVENT_TYPES.map((t) => (
                      <SelectItem key={t} value={t}>
                        {t}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="spots">Capacity</Label>
                <Input
                  id="spots"
                  type="number"
                  min={1}
                  value={form.spots}
                  onChange={(e) => setForm((f) => ({ ...f, spots: Number(e.target.value) }))}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="date">Date</Label>
                <Input
                  id="date"
                  value={form.date}
                  onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
                  placeholder="e.g. Aug 14, 2026"
                />
              </div>
              <div>
                <Label htmlFor="location">Location</Label>
                <Input
                  id="location"
                  value={form.location}
                  onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
                  placeholder="e.g. Online or KICC, Nairobi"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button className="bg-navy text-navy-foreground hover:bg-navy/90" onClick={handleSave}>
              {isEditing ? "Save changes" : "Create event"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete "{deleteTarget?.name}"?</AlertDialogTitle>
            <AlertDialogDescription>
              This removes the event from the schedule for this prototype session. This action can't
              be undone here.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-rose-600 hover:bg-rose-700">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppShell>
  );
}
