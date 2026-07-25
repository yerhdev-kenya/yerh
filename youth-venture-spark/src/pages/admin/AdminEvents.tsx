import { useState } from "react";
import { Link } from "react-router-dom";
import { format } from "date-fns";
import { AppShell } from "@/components/yerh/AppShell";
import { Pill, SectionTitle } from "@/components/yerh/ui-bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { SurveyBuilder } from "@/components/yerh/SurveyBuilder";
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
import {
  EVENTS as INITIAL_EVENTS,
  MENTORS,
  PROJECTS,
  DEFAULT_PRE_SURVEY,
  DEFAULT_POST_SURVEY,
  type EventItem,
  type LessonResource,
  type SurveyQuestion,
} from "@/app/mock-data";
import { useProgress } from "@/app/progress-context";
import {
  Plus,
  Pencil,
  Trash2,
  Calendar as CalendarLucide,
  CalendarIcon,
  Clock,
  MapPin,
  ClipboardList,
  Trophy,
  Upload,
  Link2,
} from "lucide-react";
import { toast } from "sonner";

const EVENT_TYPES: EventItem["type"][] = [
  "Bootcamp",
  "Summit",
  "Demo Day",
  "Exhibition",
  "Workshop",
];
const RESOURCE_TYPES: LessonResource["type"][] = [
  "PDF",
  "Slides",
  "Spreadsheet",
  "Video",
  "Template",
  "Link",
];

type EventFormState = Omit<EventItem, "id" | "registered"> & { id?: string };

const emptyForm: EventFormState = {
  name: "",
  type: "Bootcamp",
  date: "",
  startDate: undefined,
  endDate: undefined,
  startTime: "09:00",
  endTime: "17:00",
  location: "",
  description: "",
  spots: 50,
  facilitatorId: undefined,
  meetingLink: "",
  resources: [],
  preSurvey: DEFAULT_PRE_SURVEY.map((q) => ({ ...q })),
  postSurvey: DEFAULT_POST_SURVEY.map((q) => ({ ...q })),
};

function toForm(event: EventItem): EventFormState {
  return {
    ...event,
    preSurvey: (event.preSurvey ?? DEFAULT_PRE_SURVEY).map((q) => ({ ...q })),
    postSurvey: (event.postSurvey ?? DEFAULT_POST_SURVEY).map((q) => ({ ...q })),
  };
}

function fromForm(form: EventFormState, id: string, registered: number): EventItem {
  return { ...form, id, registered };
}

export default function AdminEvents() {
  const [events, setEvents] = useState<EventItem[]>(INITIAL_EVENTS);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState<EventFormState>(emptyForm);
  const [deleteTarget, setDeleteTarget] = useState<EventItem | null>(null);
  const { isProjectFeatured, toggleFeaturedProject } = useProgress();

  const isEditing = !!form.id;

  const addResource = () =>
    setForm((f) => ({ ...f, resources: [...(f.resources ?? []), { name: "", type: "PDF" }] }));
  const addLinkResource = () =>
    setForm((f) => ({
      ...f,
      resources: [...(f.resources ?? []), { name: "", type: "Link", url: "" }],
    }));
  const updateResource = (i: number, patch: Partial<LessonResource>) =>
    setForm((f) => ({
      ...f,
      resources: (f.resources ?? []).map((r, ri) => (ri === i ? { ...r, ...patch } : r)),
    }));
  const removeResource = (i: number) =>
    setForm((f) => ({ ...f, resources: (f.resources ?? []).filter((_, ri) => ri !== i) }));

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    const newResources: LessonResource[] = files.map((file) => {
      const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
      const type: LessonResource["type"] =
        ext === "xlsx" || ext === "csv"
          ? "Spreadsheet"
          : ext === "pptx"
            ? "Slides"
            : ext === "mp4"
              ? "Video"
              : "PDF";
      return { name: file.name, type, url: URL.createObjectURL(file) };
    });
    setForm((f) => ({ ...f, resources: [...(f.resources ?? []), ...newResources] }));
    toast.success(`${files.length} file(s) added`, {
      description: "Available for download this session.",
    });
    e.target.value = "";
  };

  const openCreate = () => {
    setForm(emptyForm);
    setDialogOpen(true);
  };

  const openEdit = (event: EventItem) => {
    setForm(toForm(event));
    setDialogOpen(true);
  };

  const handleSave = () => {
    if (!form.name.trim() || !form.date.trim()) {
      toast.error("Event name and display date are required.");
      return;
    }
    if (isEditing) {
      const existing = events.find((e) => e.id === form.id)!;
      const updated = fromForm(form, existing.id, existing.registered);
      setEvents((es) => es.map((e) => (e.id === form.id ? updated : e)));
      toast.success("Event updated", { description: form.name });
    } else {
      const newEvent = fromForm(form, `e${Date.now()}`, 0);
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
      subtitle="Manage bootcamps, summits and exhibitions. Admins and mentors can both manage content here."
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
        {events.map((e) => {
          const facilitator = MENTORS.find((m) => m.id === e.facilitatorId);
          return (
            <div key={e.id} className="card-soft p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <Pill tone="gold">{e.type}</Pill>
                  <h3 className="mt-2 font-display text-lg font-semibold text-navy">{e.name}</h3>
                  <div className="mt-2 flex flex-wrap gap-4 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <CalendarLucide className="size-3.5" /> {e.date}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="size-3.5" /> {e.location}
                    </span>
                  </div>
                  {facilitator && (
                    <div className="mt-2 text-xs text-navy">
                      Facilitated by <b>{facilitator.name}</b> <Pill tone="gold">Mentor</Pill>
                    </div>
                  )}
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
              <Link to={`/admin/events/${e.id}/attendance`}>
                <Button size="sm" variant="outline" className="mt-4 w-full">
                  <ClipboardList className="size-4" /> Manage attendance
                </Button>
              </Link>
            </div>
          );
        })}
      </div>

      <section className="mt-10">
        <SectionTitle
          title="Summits & Exhibitions — Showcase"
          subtitle="Feature participant ventures in the public Events showcase."
        />
        <div className="grid gap-3 md:grid-cols-2">
          {PROJECTS.map((p) => {
            const featured = p.featured || isProjectFeatured(p.id);
            return (
              <div key={p.id} className="card-soft flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  <div className="grid size-9 place-items-center rounded-md bg-gold/15 text-gold-foreground">
                    <Trophy className="size-4" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-navy">{p.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {p.stage} · {p.team[0]}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {p.featured && <Pill tone="gold">Default featured</Pill>}
                  <Switch
                    checked={featured}
                    disabled={p.featured}
                    onCheckedChange={() => toggleFeaturedProject(p.id)}
                    aria-label={`Feature ${p.name}`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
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
                <Label>Start date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="w-full justify-start font-normal">
                      <CalendarIcon className="size-4" />{" "}
                      {form.startDate ? format(new Date(form.startDate), "PPP") : "Pick a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={form.startDate ? new Date(form.startDate) : undefined}
                      onSelect={(d) => setForm((f) => ({ ...f, startDate: d?.toISOString() }))}
                    />
                  </PopoverContent>
                </Popover>
              </div>
              <div>
                <Label>End date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="w-full justify-start font-normal">
                      <CalendarIcon className="size-4" />{" "}
                      {form.endDate ? format(new Date(form.endDate), "PPP") : "Pick a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={form.endDate ? new Date(form.endDate) : undefined}
                      onSelect={(d) => setForm((f) => ({ ...f, endDate: d?.toISOString() }))}
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="startTime">
                  <Clock className="mr-1 inline size-3.5" /> Start time
                </Label>
                <Input
                  id="startTime"
                  type="time"
                  value={form.startTime ?? ""}
                  onChange={(e) => setForm((f) => ({ ...f, startTime: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="endTime">
                  <Clock className="mr-1 inline size-3.5" /> End time
                </Label>
                <Input
                  id="endTime"
                  type="time"
                  value={form.endTime ?? ""}
                  onChange={(e) => setForm((f) => ({ ...f, endTime: e.target.value }))}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="date">Display date (shown to learners)</Label>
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

            <div className="rounded-md border border-border p-4">
              <div className="text-xs font-semibold uppercase tracking-widest text-gold">
                Facilitation
              </div>
              <div className="mt-3">
                <Label>Facilitator (Mentor)</Label>
                <Select
                  value={form.facilitatorId ?? "none"}
                  onValueChange={(v) =>
                    setForm((f) => ({ ...f, facilitatorId: v === "none" ? undefined : v }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a mentor" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No mentor assigned</SelectItem>
                    {MENTORS.map((m) => (
                      <SelectItem key={m.id} value={m.id}>
                        {m.name} · {m.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="mt-3">
                <Label htmlFor="meetingLink">Meeting link (Zoom, Google Meet, Teams…)</Label>
                <Input
                  id="meetingLink"
                  value={form.meetingLink ?? ""}
                  onChange={(e) => setForm((f) => ({ ...f, meetingLink: e.target.value }))}
                  placeholder="https://zoom.us/j/…"
                />
              </div>
            </div>

            <SurveyBuilder
              label="Pre-Survey"
              questions={form.preSurvey ?? []}
              onChange={(q: SurveyQuestion[]) => setForm((f) => ({ ...f, preSurvey: q }))}
            />
            <SurveyBuilder
              label="Post-Survey"
              questions={form.postSurvey ?? []}
              onChange={(q: SurveyQuestion[]) => setForm((f) => ({ ...f, postSurvey: q }))}
            />

            <div className="rounded-md border border-border p-4">
              <div className="flex items-center justify-between">
                <div className="text-xs font-semibold uppercase tracking-widest text-gold">
                  Learning resources
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" type="button" onClick={addLinkResource}>
                    <Link2 className="size-3.5" /> Add link
                  </Button>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-input bg-background px-3 py-1.5 text-sm font-medium shadow-xs hover:bg-accent">
                    <Upload className="size-3.5" /> Upload files
                    <input type="file" multiple className="hidden" onChange={handleFilePick} />
                  </label>
                </div>
              </div>
              <div className="mt-3 space-y-2">
                {(form.resources ?? []).map((r, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <Input
                      value={r.name}
                      onChange={(e) => updateResource(i, { name: e.target.value })}
                      placeholder="e.g. Slide deck: MVP Fundamentals.pptx"
                      className="flex-1"
                    />
                    {r.type === "Link" ? (
                      <Input
                        value={r.url ?? ""}
                        onChange={(e) => updateResource(i, { url: e.target.value })}
                        placeholder="https://…"
                        className="w-56"
                      />
                    ) : (
                      <Select
                        value={r.type}
                        onValueChange={(v) =>
                          updateResource(i, { type: v as LessonResource["type"] })
                        }
                      >
                        <SelectTrigger className="w-36">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {RESOURCE_TYPES.map((t) => (
                            <SelectItem key={t} value={t}>
                              {t}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                    <Button size="sm" variant="ghost" onClick={() => removeResource(i)}>
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                ))}
                {(form.resources ?? []).length === 0 && (
                  <p className="text-xs text-muted-foreground">No resources added yet.</p>
                )}
              </div>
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
              This removes the event from the schedule for this prototype session.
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
