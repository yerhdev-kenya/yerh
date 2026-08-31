import { useState } from "react";
import { Link } from "react-router-dom";
import { format, parseISO } from "date-fns";
import { AppShell } from "@/components/layout/AppShell";
import {
  EmptyHint,
  Pill,
  SectionTitle,
  ImageUploadField,
  DocumentUploadField,
} from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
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
  useAdminEvents,
  useCreateEvent,
  useUpdateEvent,
  useDeleteEvent,
  useUploadEventResource,
  useEventCapacities,
} from "@/hooks/useEvents";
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
import type { EventRow, EventInsert } from "@/lib/rows";
import { EVENT_TYPES, requiresVenue, type EventWithMeta } from "@/lib/types/events";
import { EventListingCard, type EventCardData } from "@/components/events/EventListingCard";
import {
  Plus,
  Pencil,
  Calendar as CalendarLucide,
  Clock,
  ClipboardList,
  Link2,
  Eye,
  EyeOff,
  Users,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

const DELIVERY_MODES: { value: EventRow["delivery_mode"]; label: string }[] = [
  { value: "virtual", label: "Virtual" },
  { value: "hybrid", label: "Hybrid" },
  { value: "in_person", label: "In-person" },
];

type EventFormState = {
  title: string;
  description: string;
  delivery_mode: string;
  meeting_link: string;
  start_time: string; // datetime-local value
  end_time: string; // datetime-local value
  capacity: string;
  cohort_name: string;
  certificate_eligible: boolean;
  is_published: boolean;
  cover_image_url: string | null;
  // J5 metadata (20260824180000)
  event_type: string;
  summary: string;
  venue_name: string;
  venue_address: string;
  facilitator_name: string;
  facilitator_title: string;
  registration_deadline: string; // datetime-local value
};

const emptyForm: EventFormState = {
  title: "",
  description: "",
  delivery_mode: "virtual",
  meeting_link: "",
  start_time: "",
  end_time: "",
  capacity: "",
  cohort_name: "",
  certificate_eligible: true,
  is_published: false,
  cover_image_url: null,
  event_type: "workshop",
  summary: "",
  venue_name: "",
  venue_address: "",
  facilitator_name: "",
  facilitator_title: "",
  registration_deadline: "",
};

function toDatetimeLocal(iso: string): string {
  try {
    return format(parseISO(iso), "yyyy-MM-dd'T'HH:mm");
  } catch {
    return "";
  }
}

function toForm(event: EventWithMeta): EventFormState {
  return {
    title: event.title,
    description: event.description ?? "",
    delivery_mode: event.delivery_mode,
    meeting_link: event.meeting_link ?? "",
    start_time: toDatetimeLocal(event.start_time),
    end_time: toDatetimeLocal(event.end_time),
    capacity: event.capacity != null ? String(event.capacity) : "",
    cohort_name: event.cohort_name ?? "",
    certificate_eligible: event.certificate_eligible,
    is_published: event.is_published,
    cover_image_url: event.cover_image_url ?? null,
    event_type: event.event_type ?? "workshop",
    summary: event.summary ?? "",
    venue_name: event.venue_name ?? "",
    venue_address: event.venue_address ?? "",
    facilitator_name: event.facilitator_name ?? "",
    facilitator_title: event.facilitator_title ?? "",
    registration_deadline: event.registration_deadline
      ? toDatetimeLocal(event.registration_deadline)
      : "",
  };
}

/**
 * The form, shaped like an event row, so the dialog can render the exact card
 * participants will see on the events listing.
 */
function toPreview(form: EventFormState): EventCardData {
  const iso = (value: string) => {
    if (!value) return "";
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? "" : parsed.toISOString();
  };
  return {
    id: "preview",
    title: form.title.trim() || "Untitled event",
    description: form.description.trim() || null,
    summary: form.summary.trim() || null,
    delivery_mode: form.delivery_mode,
    event_type: (form.event_type || null) as EventWithMeta["event_type"],
    start_time: iso(form.start_time),
    end_time: iso(form.end_time),
    capacity: form.capacity.trim() ? Number(form.capacity) : null,
    cover_image_url: form.cover_image_url,
    venue_name: form.venue_name.trim() || null,
    venue_address: form.venue_address.trim() || null,
    facilitator_name: form.facilitator_name.trim() || null,
    facilitator_title: form.facilitator_title.trim() || null,
    registration_deadline: iso(form.registration_deadline) || null,
  };
}

/** One titled group inside the event form, matching the listing's soft cards. */
function FormSection({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-3xl border border-border/60 bg-white p-5 shadow-sm space-y-3">
      <div>
        <div className="text-xs font-semibold uppercase tracking-widest text-gold">{title}</div>
        {hint && <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>}
      </div>
      {children}
    </section>
  );
}

function EventCardsSkeleton() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="card-soft p-5 space-y-3">
          <Skeleton className="h-5 w-20 rounded-full" />
          <Skeleton className="h-5 w-2/3" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-8 w-full" />
        </div>
      ))}
    </div>
  );
}

export default function AdminEvents() {
  const { data: events, isLoading } = useAdminEvents();
  const { data: capacities = {} } = useEventCapacities();
  const createEvent = useCreateEvent();
  const updateEvent = useUpdateEvent();
  const deleteEvent = useDeleteEvent();
  const uploadResource = useUploadEventResource();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState<EventFormState>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [resourceTarget, setResourceTarget] = useState<EventRow | null>(null);
  const [resourceTitle, setResourceTitle] = useState("");
  const [resourceUrl, setResourceUrl] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<EventWithMeta | null>(null);

  const confirmDelete = () => {
    if (!deleteTarget) return;
    const title = deleteTarget.title;
    deleteEvent.mutate(deleteTarget.id, {
      onSuccess: (notified) => {
        toast.success("Event deleted", {
          description:
            notified > 0
              ? `${notified} registered ${notified === 1 ? "person was" : "people were"} notified.`
              : `"${title}" had no registrations.`,
        });
        setDeleteTarget(null);
      },
      // The RPC refuses when certificates or M&E records reference the event;
      // its message explains which, and points at unpublishing instead.
      onError: (err: Error) =>
        toast.error("Could not delete this event", { description: err.message }),
    });
  };

  const isEditing = !!editingId;

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setDialogOpen(true);
  };

  const openEdit = (event: EventWithMeta) => {
    setEditingId(event.id);
    setForm(toForm(event));
    setDialogOpen(true);
  };

  const handleSave = () => {
    if (!form.title.trim()) {
      toast.error("Event title is required.");
      return;
    }
    if (!form.start_time || !form.end_time) {
      toast.error("Start and end time are required.");
      return;
    }
    // Enforced here rather than as a DB constraint: the existing rows predate
    // the column, and a check would block edits to them.
    if (requiresVenue(form.delivery_mode) && !form.venue_name.trim()) {
      toast.error("This event needs a venue", {
        description: "In-person and hybrid events show a location to participants.",
      });
      return;
    }

    const payload: Omit<EventInsert, "created_by"> & Partial<EventWithMeta> = {
      title: form.title.trim(),
      description: form.description.trim() || null,
      delivery_mode: form.delivery_mode,
      meeting_link: form.meeting_link.trim() || null,
      start_time: new Date(form.start_time).toISOString(),
      end_time: new Date(form.end_time).toISOString(),
      capacity: form.capacity.trim() ? Number(form.capacity) : null,
      cohort_name: form.cohort_name.trim() || null,
      certificate_eligible: form.certificate_eligible,
      cover_image_url: form.cover_image_url,
      is_published: form.is_published,
      event_type: (form.event_type || null) as EventWithMeta["event_type"],
      summary: form.summary.trim() || null,
      venue_name: form.venue_name.trim() || null,
      venue_address: form.venue_address.trim() || null,
      facilitator_name: form.facilitator_name.trim() || null,
      facilitator_title: form.facilitator_title.trim() || null,
      registration_deadline: form.registration_deadline
        ? new Date(form.registration_deadline).toISOString()
        : null,
    };

    if (isEditing && editingId) {
      updateEvent.mutate(
        { id: editingId, ...payload },
        {
          onSuccess: () => {
            toast.success("Event updated", { description: form.title });
            setDialogOpen(false);
          },
          onError: (err) => toast.error("Could not update event", { description: err.message }),
        },
      );
    } else {
      createEvent.mutate(payload, {
        onSuccess: () => {
          toast.success("Event created", { description: "It's now available to manage." });
          setDialogOpen(false);
        },
        onError: (err) => toast.error("Could not create event", { description: err.message }),
      });
    }
  };

  const togglePublish = (event: EventRow) => {
    updateEvent.mutate(
      { id: event.id, is_published: !event.is_published },
      {
        onSuccess: () =>
          toast.success(event.is_published ? "Event unpublished" : "Event published", {
            description: event.title,
          }),
        onError: (err) => toast.error("Could not update event", { description: err.message }),
      },
    );
  };

  const openAddResource = (event: EventRow) => {
    setResourceTarget(event);
    setResourceTitle("");
    setResourceUrl("");
  };

  const handleAddResource = () => {
    if (!resourceTarget) return;
    if (!resourceTitle.trim() || !resourceUrl.trim()) {
      toast.error("Resource title and link are required.");
      return;
    }
    uploadResource.mutate(
      { event_id: resourceTarget.id, title: resourceTitle.trim(), file_url: resourceUrl.trim() },
      {
        onSuccess: () => {
          toast.success("Resource added", { description: resourceTitle });
          setResourceTarget(null);
        },
        onError: (err) => toast.error("Could not add resource", { description: err.message }),
      },
    );
  };

  const saving = createEvent.isPending || updateEvent.isPending;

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
      {isLoading ? (
        <EventCardsSkeleton />
      ) : !events || events.length === 0 ? (
        <EmptyHint>No events yet. Create one to get started.</EmptyHint>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {events.map((e) => (
            <div key={e.id} className="card-soft p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <Pill tone="gold">
                      {DELIVERY_MODES.find((m) => m.value === e.delivery_mode)?.label ??
                        e.delivery_mode}
                    </Pill>
                    <Pill tone={e.is_published ? "success" : "default"}>
                      {e.is_published ? "Published" : "Draft"}
                    </Pill>
                  </div>
                  <h3 className="mt-2 font-display text-lg font-semibold text-navy">{e.title}</h3>
                  <div className="mt-2 flex flex-wrap gap-4 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <CalendarLucide className="size-3.5" />{" "}
                      {format(new Date(e.start_time), "PP p")}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="size-3.5" />
                      {e.capacity != null
                        ? `${capacities[e.id] ?? 0} / ${e.capacity} registered`
                        : `${capacities[e.id] ?? 0} registered · unlimited`}
                    </span>
                  </div>
                  {e.capacity != null && (capacities[e.id] ?? 0) >= e.capacity && (
                    <div className="mt-2">
                      <Pill tone="danger">Sold out</Pill>
                    </div>
                  )}
                  {e.cohort_name && (
                    <div className="mt-2 text-xs text-navy">
                      Cohort: <b>{e.cohort_name}</b>
                    </div>
                  )}
                </div>
                <div className="flex gap-1">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => openEdit(e)}
                    aria-label={`Edit ${e.title}`}
                  >
                    <Pencil className="size-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => togglePublish(e)}
                    disabled={updateEvent.isPending}
                    aria-label={e.is_published ? `Unpublish ${e.title}` : `Publish ${e.title}`}
                  >
                    {e.is_published ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setDeleteTarget(e)}
                    aria-label={`Delete ${e.title}`}
                  >
                    <Trash2 className="size-4 text-rose-500" />
                  </Button>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <Link to={`/admin/events/${e.id}/attendance`}>
                  <Button size="sm" variant="outline">
                    <ClipboardList className="size-4" /> Manage attendance
                  </Button>
                </Link>
                <Button size="sm" variant="outline" onClick={() => openAddResource(e)}>
                  <Link2 className="size-4" /> Add resource
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-5xl">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl text-navy">
              {isEditing ? "Edit event" : "New event"}
            </DialogTitle>
            <p className="text-sm text-muted-foreground">
              Everything here shapes the card participants see on the events listing — the preview
              on the right is that card.
            </p>
          </DialogHeader>
          <div className="grid gap-6 py-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)]">
            <div className="space-y-5">
              <div>
                <Label htmlFor="title">Event title</Label>
                <Input
                  id="title"
                  value={form.title}
                  onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                  placeholder="e.g. Investor Readiness Workshop"
                />
              </div>

              <div>
                <Label htmlFor="summary">Summary</Label>
                <Input
                  id="summary"
                  value={form.summary}
                  onChange={(e) => setForm((f) => ({ ...f, summary: e.target.value }))}
                  placeholder="One line for the event card"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <Label>Event type</Label>
                  <Select
                    value={form.event_type}
                    onValueChange={(v) => setForm((f) => ({ ...f, event_type: v }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {EVENT_TYPES.map((t) => (
                        <SelectItem key={t.value} value={t.value}>
                          {t.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Delivery mode</Label>
                  <Select
                    value={form.delivery_mode}
                    onValueChange={(v) => setForm((f) => ({ ...f, delivery_mode: v }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {DELIVERY_MODES.map((m) => (
                        <SelectItem key={m.value} value={m.value}>
                          {m.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="capacity">Capacity</Label>
                  <Input
                    id="capacity"
                    type="number"
                    min={1}
                    value={form.capacity}
                    onChange={(e) => setForm((f) => ({ ...f, capacity: e.target.value }))}
                    placeholder="e.g. 50"
                  />
                </div>
              </div>

              {/* Venue only matters when people physically turn up somewhere. */}
              {requiresVenue(form.delivery_mode) && (
                <div className="grid grid-cols-2 gap-3 rounded-md border border-border p-3">
                  <div>
                    <Label htmlFor="venue_name">
                      Venue <span className="text-rose-500">*</span>
                    </Label>
                    <Input
                      id="venue_name"
                      value={form.venue_name}
                      onChange={(e) => setForm((f) => ({ ...f, venue_name: e.target.value }))}
                      placeholder="e.g. KCA University, Main Hall"
                    />
                  </div>
                  <div>
                    <Label htmlFor="venue_address">Address</Label>
                    <Input
                      id="venue_address"
                      value={form.venue_address}
                      onChange={(e) => setForm((f) => ({ ...f, venue_address: e.target.value }))}
                      placeholder="e.g. Thika Road, Ruaraka, Nairobi"
                    />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="facilitator_name">Facilitator</Label>
                  <Input
                    id="facilitator_name"
                    value={form.facilitator_name}
                    onChange={(e) => setForm((f) => ({ ...f, facilitator_name: e.target.value }))}
                    placeholder="e.g. Aisha Mwangi"
                  />
                </div>
                <div>
                  <Label htmlFor="facilitator_title">Facilitator title</Label>
                  <Input
                    id="facilitator_title"
                    value={form.facilitator_title}
                    onChange={(e) => setForm((f) => ({ ...f, facilitator_title: e.target.value }))}
                    placeholder="e.g. Lecturer, KCA University"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="registration_deadline">Registration closes (optional)</Label>
                <Input
                  id="registration_deadline"
                  type="datetime-local"
                  value={form.registration_deadline}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, registration_deadline: e.target.value }))
                  }
                />
                <p className="mt-1 text-xs text-muted-foreground">
                  Leave blank to keep registration open until the event starts.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="start_time">
                    <Clock className="mr-1 inline size-3.5" /> Start
                  </Label>
                  <Input
                    id="start_time"
                    type="datetime-local"
                    value={form.start_time}
                    onChange={(e) => setForm((f) => ({ ...f, start_time: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="end_time">
                    <Clock className="mr-1 inline size-3.5" /> End
                  </Label>
                  <Input
                    id="end_time"
                    type="datetime-local"
                    value={form.end_time}
                    onChange={(e) => setForm((f) => ({ ...f, end_time: e.target.value }))}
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

              <div className="rounded-3xl border border-border/60 bg-white p-5 shadow-sm space-y-3">
                <div className="text-xs font-semibold uppercase tracking-widest text-gold">
                  Facilitation
                </div>
                <div>
                  <Label htmlFor="meetingLink">Meeting link (Zoom, Google Meet, Teams…)</Label>
                  <Input
                    id="meetingLink"
                    value={form.meeting_link}
                    onChange={(e) => setForm((f) => ({ ...f, meeting_link: e.target.value }))}
                    placeholder="https://zoom.us/j/…"
                  />
                </div>
                <div>
                  <Label htmlFor="cohortName">Cohort name (optional)</Label>
                  <Input
                    id="cohortName"
                    value={form.cohort_name}
                    onChange={(e) => setForm((f) => ({ ...f, cohort_name: e.target.value }))}
                    placeholder="e.g. Cohort 4"
                  />
                </div>
              </div>

              <ImageUploadField
                label="Event cover image"
                scope="cms"
                value={form.cover_image_url}
                onChange={(url) => setForm((f) => ({ ...f, cover_image_url: url }))}
                hint="Shown on the events listing. Without one, the YERH logo is used."
              />

              <div className="rounded-3xl border border-border/60 bg-white p-5 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="certEligible">Certificate eligible</Label>
                    <p className="text-xs text-muted-foreground">
                      Attendees can request a certificate after attending.
                    </p>
                  </div>
                  <Switch
                    id="certEligible"
                    checked={form.certificate_eligible}
                    onCheckedChange={(v) => setForm((f) => ({ ...f, certificate_eligible: v }))}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="isPublished">Published</Label>
                    <p className="text-xs text-muted-foreground">
                      Published events are visible on the public events page and open for
                      registration.
                    </p>
                  </div>
                  <Switch
                    id="isPublished"
                    checked={form.is_published}
                    onCheckedChange={(v) => setForm((f) => ({ ...f, is_published: v }))}
                  />
                </div>
              </div>
            </div>

            {/* Live preview — the same card component the listing renders. */}
            <div className="lg:sticky lg:top-2 lg:self-start">
              <div className="mb-3 flex items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-widest text-gold">
                  Participant preview
                </span>
                <Pill tone={form.is_published ? "success" : "default"}>
                  {form.is_published ? "Published" : "Draft"}
                </Pill>
              </div>
              <div className="rounded-[1.75rem] bg-surface/60 p-3">
                <EventListingCard
                  event={toPreview(form)}
                  registeredCount={0}
                  showCapacity={!!form.capacity.trim()}
                />
              </div>
              <p className="mt-3 text-xs text-muted-foreground">
                Cover, summary, type, venue and facilitator all appear exactly as shown once the
                event is published.
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              className="bg-navy text-navy-foreground hover:bg-navy/90"
              onClick={handleSave}
              disabled={saving}
            >
              {saving ? "Saving…" : isEditing ? "Save changes" : "Create event"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add resource dialog */}
      <Dialog open={!!resourceTarget} onOpenChange={(open) => !open && setResourceTarget(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              Add resource{resourceTarget ? ` — ${resourceTarget.title}` : ""}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div>
              <Label htmlFor="resourceTitle">Resource title</Label>
              <Input
                id="resourceTitle"
                value={resourceTitle}
                onChange={(e) => setResourceTitle(e.target.value)}
                placeholder="e.g. Slide deck: MVP Fundamentals"
              />
            </div>
            <DocumentUploadField
              label="Resource file"
              scope="cms"
              value={resourceUrl && !/^https?:\/\//i.test(resourceUrl) ? resourceUrl : null}
              onChange={(path) => setResourceUrl(path ?? "")}
              hint="Upload the deck, recording or template — or paste an external link below."
            />
            <div>
              <Label htmlFor="resourceUrl">…or paste a link</Label>
              <Input
                id="resourceUrl"
                value={/^https?:\/\//i.test(resourceUrl) ? resourceUrl : ""}
                onChange={(e) => setResourceUrl(e.target.value)}
                placeholder="https://…"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setResourceTarget(null)}>
              Cancel
            </Button>
            <Button
              className="bg-navy text-navy-foreground hover:bg-navy/90"
              onClick={handleAddResource}
              disabled={uploadResource.isPending}
            >
              {uploadResource.isPending ? "Adding…" : "Add resource"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete "{deleteTarget?.title}"?</AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="space-y-2">
                <p>
                  Everyone registered is notified that the event is cancelled, and the event is then
                  removed along with its attendance records, feedback and resources. This cannot be
                  undone.
                </p>
                <p>
                  If you only want to take it off the site, <b>unpublish</b> it instead — that hides
                  it everywhere while keeping the record.
                </p>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                // Keep the dialog up if the RPC refuses, so the reason is readable.
                e.preventDefault();
                confirmDelete();
              }}
              disabled={deleteEvent.isPending}
              className="bg-rose-600 hover:bg-rose-700"
            >
              {deleteEvent.isPending ? "Deleting…" : "Delete event"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppShell>
  );
}
