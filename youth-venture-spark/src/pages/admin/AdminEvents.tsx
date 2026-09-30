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
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { DateTimePicker } from "@/components/ui/date-time-picker";
import {
  useAdminEvents,
  useCreateEvent,
  useUpdateEvent,
  useDeleteEvent,
  useUploadEventResource,
  useEventCapacities,
  useEventCheckinCounts,
} from "@/hooks/useEvents";
import { useSaveEventStakeholders, type StakeholderType } from "@/hooks/useEventStakeholders";
import { supabase } from "@/lib/client";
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
import {
  EVENT_TYPES,
  requiresVenue,
  type EventWithMeta,
  type EventStatus,
  getEffectiveEventStatus,
  generateCheckinCode,
} from "@/lib/types/events";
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
  BarChart3,
  Sparkles,
  MoveUp,
  MoveDown,
  Building2,
  Search,
  CheckCircle2,
  TrendingUp,
} from "lucide-react";
import { toast } from "sonner";

const DELIVERY_MODES: { value: EventRow["delivery_mode"]; label: string }[] = [
  { value: "virtual", label: "Virtual" },
  { value: "hybrid", label: "Hybrid" },
  { value: "in_person", label: "In-person" },
];

export interface FormStakeholder {
  name: string;
  logo_url: string | null;
  website_url: string | null;
  type: StakeholderType;
}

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
  // Lifecycle & Check-in & Stakeholders
  status: EventStatus;
  check_in_code: string;
  rescheduled_date: string;
  stakeholders: FormStakeholder[];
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
  is_published: true,
  cover_image_url: null,
  event_type: "workshop",
  summary: "",
  venue_name: "",
  venue_address: "",
  facilitator_name: "",
  facilitator_title: "",
  registration_deadline: "",
  status: "upcoming",
  check_in_code: "",
  rescheduled_date: "",
  stakeholders: [],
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
    status: event.status ?? "upcoming",
    check_in_code: event.check_in_code ?? "",
    rescheduled_date: event.rescheduled_date ? toDatetimeLocal(event.rescheduled_date) : "",
    stakeholders: [],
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
    status: form.status,
    rescheduled_date: iso(form.rescheduled_date) || null,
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
  const { data: checkinCounts = {} } = useEventCheckinCounts();
  const createEvent = useCreateEvent();
  const updateEvent = useUpdateEvent();
  const deleteEvent = useDeleteEvent();
  const uploadResource = useUploadEventResource();
  const saveStakeholders = useSaveEventStakeholders();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState<EventFormState>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | EventStatus | "draft">("all");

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
    setForm({
      ...emptyForm,
      is_published: true,
      check_in_code: generateCheckinCode(),
    });
    setDialogOpen(true);
  };

  const openEdit = async (event: EventWithMeta) => {
    setEditingId(event.id);
    setForm(toForm(event));
    setDialogOpen(true);

    try {
      const { data: stData } = await supabase
        .from("event_stakeholders")
        .select("name, logo_url, website_url, type, sort_order")
        .eq("event_id", event.id)
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: true });
      if (stData) {
        setForm((f) => ({
          ...f,
          stakeholders: stData.map((s) => ({
            name: s.name,
            logo_url: s.logo_url,
            website_url: s.website_url,
            type: s.type as StakeholderType,
          })),
        }));
      }
    } catch (err) {
      console.warn("Could not pre-load stakeholders:", err);
    }
  };

  const handleSave = async () => {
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

    const code = form.check_in_code.trim().toUpperCase();
    if (code && !/^[A-Z0-9]{4,12}$/.test(code)) {
      toast.error("Check-in code must be 4–12 alphanumeric characters.");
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
      is_published: isEditing ? form.is_published : true,
      event_type: (form.event_type || null) as EventWithMeta["event_type"],
      summary: form.summary.trim() || null,
      venue_name: form.venue_name.trim() || null,
      venue_address: form.venue_address.trim() || null,
      facilitator_name: form.facilitator_name.trim() || null,
      facilitator_title: form.facilitator_title.trim() || null,
      registration_deadline: form.registration_deadline
        ? new Date(form.registration_deadline).toISOString()
        : null,
      status: form.status,
      check_in_code: code || null,
      rescheduled_date:
        form.status === "postponed" && form.rescheduled_date
          ? new Date(form.rescheduled_date).toISOString()
          : null,
      pricing_type: "free",
      price_amount: null,
      payment_methods: [],
      free_for_institution_status: [],
    };

    setIsSaving(true);
    try {
      let savedEventId = editingId;
      if (isEditing && editingId) {
        try {
          await updateEvent.mutateAsync({ id: editingId, ...payload });
        } catch (updateErr: unknown) {
          const msg = updateErr instanceof Error ? updateErr.message : String(updateErr);
          if (
            msg.includes("status") ||
            msg.includes("check_in_code") ||
            msg.includes("rescheduled_date") ||
            msg.includes("schema cache")
          ) {
            const { status, check_in_code, rescheduled_date, ...fallbackPayload } = payload;
            await updateEvent.mutateAsync({ id: editingId, ...fallbackPayload });
          } else {
            throw updateErr;
          }
        }
        toast.success("Event updated", { description: form.title });
      } else {
        let created: EventWithMeta;
        try {
          created = await createEvent.mutateAsync(payload);
        } catch (createErr: unknown) {
          const msg = createErr instanceof Error ? createErr.message : String(createErr);
          if (
            msg.includes("status") ||
            msg.includes("check_in_code") ||
            msg.includes("rescheduled_date") ||
            msg.includes("schema cache")
          ) {
            const { status, check_in_code, rescheduled_date, ...fallbackPayload } = payload;
            created = await createEvent.mutateAsync(fallbackPayload);
          } else {
            throw createErr;
          }
        }
        savedEventId = created.id;
        toast.success("Event created", { description: "It's now available to manage." });
      }

      if (savedEventId && form.stakeholders.length > 0) {
        try {
          await saveStakeholders.mutateAsync({
            eventId: savedEventId,
            stakeholders: form.stakeholders
              .filter((s) => s.name.trim())
              .map((s, idx) => ({
                name: s.name.trim(),
                logo_url: s.logo_url,
                website_url: s.website_url?.trim() || null,
                type: s.type,
                sort_order: idx,
              })),
          });
        } catch (stErr) {
          console.warn("Stakeholders table not available yet (migration pending):", stErr);
        }
      }
      setDialogOpen(false);
    } catch (err: unknown) {
      console.error("Could not save event:", err);
      const message = err instanceof Error ? err.message : "Failed to save event";
      if (message.includes("check_in_code") || message.includes("unique")) {
        toast.error("Check-in code is already taken. Please choose or generate another.");
      } else {
        toast.error("Could not save event", { description: message });
      }
    } finally {
      setIsSaving(false);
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

  const saving =
    isSaving || createEvent.isPending || updateEvent.isPending || saveStakeholders.isPending;

  // KPI Calculations
  const totalEvents = events?.length ?? 0;
  const upcomingCount =
    events?.filter((e) => getEffectiveEventStatus(e) === "upcoming").length ?? 0;
  const completedCount =
    events?.filter((e) => getEffectiveEventStatus(e) === "completed").length ?? 0;
  const postponedCount =
    events?.filter((e) => getEffectiveEventStatus(e) === "postponed").length ?? 0;

  const totalRegistrations = events
    ? events.reduce((sum, e) => sum + (capacities[e.id] ?? 0), 0)
    : 0;
  const totalCheckins = events ? events.reduce((sum, e) => sum + (checkinCounts[e.id] ?? 0), 0) : 0;
  const avgTurnout =
    totalRegistrations > 0 ? Math.round((totalCheckins / totalRegistrations) * 100) : 0;

  // Search & Status filtering
  const filteredEvents = (events ?? []).filter((e) => {
    const effStatus = getEffectiveEventStatus(e);
    if (statusFilter === "draft") {
      if (e.is_published) return false;
    } else if (statusFilter !== "all") {
      if (effStatus !== statusFilter) return false;
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = e.title.toLowerCase().includes(q);
      const matchVenue = (e.venue_name ?? "").toLowerCase().includes(q);
      const matchAddr = (e.venue_address ?? "").toLowerCase().includes(q);
      const matchFacilitator = (e.facilitator_name ?? "").toLowerCase().includes(q);
      const matchCode = (e.check_in_code ?? "").toLowerCase().includes(q);
      if (!matchTitle && !matchVenue && !matchAddr && !matchFacilitator && !matchCode) {
        return false;
      }
    }
    return true;
  });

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
      {/* Overview KPIs */}
      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <div className="rounded-2xl border border-border/70 bg-card p-4 shadow-sm">
          <div className="text-xs font-medium text-muted-foreground">Total Events</div>
          <div className="mt-1 font-display text-2xl font-bold text-navy">{totalEvents}</div>
        </div>
        <div className="rounded-2xl border border-border/70 bg-card p-4 shadow-sm">
          <div className="text-xs font-medium text-muted-foreground">Upcoming</div>
          <div className="mt-1 font-display text-2xl font-bold text-emerald-600">
            {upcomingCount}
          </div>
        </div>
        <div className="rounded-2xl border border-border/70 bg-card p-4 shadow-sm">
          <div className="text-xs font-medium text-muted-foreground">Completed</div>
          <div className="mt-1 font-display text-2xl font-bold text-slate-600">
            {completedCount}
          </div>
        </div>
        <div className="rounded-2xl border border-border/70 bg-card p-4 shadow-sm">
          <div className="text-xs font-medium text-muted-foreground">Postponed</div>
          <div className="mt-1 font-display text-2xl font-bold text-amber-600">
            {postponedCount}
          </div>
        </div>
        <div className="rounded-2xl border border-border/70 bg-card p-4 shadow-sm">
          <div className="text-xs font-medium text-muted-foreground">Registrations</div>
          <div className="mt-1 font-display text-2xl font-bold text-navy">{totalRegistrations}</div>
        </div>
        <div className="rounded-2xl border border-border/70 bg-card p-4 shadow-sm">
          <div className="text-xs font-medium text-muted-foreground">Avg Turnout</div>
          <div className="mt-1 font-display text-2xl font-bold text-gold">{avgTurnout}%</div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search events, venues, codes..."
            className="pl-9"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { value: "all", label: "All Events" },
              { value: "upcoming", label: "Upcoming" },
              { value: "completed", label: "Completed" },
              { value: "postponed", label: "Postponed" },
              { value: "draft", label: "Drafts" },
            ] as const
          ).map((tab) => (
            <Button
              key={tab.value}
              size="sm"
              variant={statusFilter === tab.value ? "default" : "outline"}
              className={
                statusFilter === tab.value
                  ? "bg-navy text-white hover:bg-navy/90"
                  : "text-muted-foreground"
              }
              onClick={() => setStatusFilter(tab.value)}
            >
              {tab.label}
            </Button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <EventCardsSkeleton />
      ) : filteredEvents.length === 0 ? (
        <EmptyHint>
          {searchQuery || statusFilter !== "all"
            ? "No events match your current search or filters."
            : "No events yet. Create one to get started."}
        </EmptyHint>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredEvents.map((e) => {
            const effStatus = getEffectiveEventStatus(e);
            const regCount = capacities[e.id] ?? 0;
            const checkedCount = checkinCounts[e.id] ?? 0;
            const turnoutPct = regCount > 0 ? Math.round((checkedCount / regCount) * 100) : 0;

            return (
              <div key={e.id} className="card-soft p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Pill tone="gold">
                        {DELIVERY_MODES.find((m) => m.value === e.delivery_mode)?.label ??
                          e.delivery_mode}
                      </Pill>
                      <Pill tone={e.is_published ? "success" : "default"}>
                        {e.is_published ? "Published" : "Draft"}
                      </Pill>
                      {effStatus === "upcoming" && (
                        <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 border border-emerald-200">
                          Upcoming
                        </span>
                      )}
                      {effStatus === "completed" && (
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 border border-slate-200">
                          Completed
                        </span>
                      )}
                      {effStatus === "postponed" && (
                        <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700 border border-amber-200">
                          Postponed
                        </span>
                      )}
                      {e.check_in_code && (
                        <span className="rounded-md bg-purple-50 px-2 py-0.5 font-mono text-[11px] font-bold text-purple-700 border border-purple-200">
                          Code: {e.check_in_code}
                        </span>
                      )}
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
                          ? `${regCount} / ${e.capacity} registered`
                          : `${regCount} registered · unlimited`}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <CheckCircle2 className="size-3.5 text-emerald-600" />
                        {checkedCount} attended ({turnoutPct}%)
                      </span>
                    </div>
                    {e.capacity != null && regCount >= e.capacity && (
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
                  <Link to={`/admin/events/${e.id}/analytics`}>
                    <Button size="sm" variant="outline" className="text-navy hover:text-navy/90">
                      <BarChart3 className="size-4 text-gold" /> Analytics
                    </Button>
                  </Link>
                  <Button size="sm" variant="outline" onClick={() => openAddResource(e)}>
                    <Link2 className="size-4" /> Add resource
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-5xl">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl text-navy">
              {isEditing ? "Edit event" : "New event"}
            </DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">
              Everything here shapes the card participants see on the events listing — the preview
              on the right is that card.
            </DialogDescription>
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

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Event Status</Label>
                  <Select
                    value={form.status}
                    onValueChange={(v) => setForm((f) => ({ ...f, status: v as EventStatus }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="upcoming">Upcoming</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                      <SelectItem value="postponed">Postponed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {form.status === "postponed" ? (
                  <div>
                    <Label htmlFor="rescheduled_date">New Date & Time (if known)</Label>
                    <DateTimePicker
                      id="rescheduled_date"
                      value={form.rescheduled_date}
                      onChange={(val) => setForm((f) => ({ ...f, rescheduled_date: val }))}
                      placeholder="Select new date, day & time..."
                    />
                  </div>
                ) : (
                  <div className="flex items-center pt-5 text-xs text-muted-foreground">
                    Active status controls registration availability and participant badge display.
                  </div>
                )}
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
                <DateTimePicker
                  id="registration_deadline"
                  value={form.registration_deadline}
                  onChange={(val) => setForm((f) => ({ ...f, registration_deadline: val }))}
                  placeholder="Select deadline date, day & time..."
                />
                <p className="mt-1 text-xs text-muted-foreground">
                  Leave blank to keep registration open until the event starts.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="start_time">
                    <Clock className="mr-1 inline size-3.5" /> Start Date & Time{" "}
                    <span className="text-rose-500">*</span>
                  </Label>
                  <DateTimePicker
                    id="start_time"
                    value={form.start_time}
                    onChange={(val) => setForm((f) => ({ ...f, start_time: val }))}
                    placeholder="Pick start date, day & time"
                  />
                </div>
                <div>
                  <Label htmlFor="end_time">
                    <Clock className="mr-1 inline size-3.5" /> End Date & Time{" "}
                    <span className="text-rose-500">*</span>
                  </Label>
                  <DateTimePicker
                    id="end_time"
                    value={form.end_time}
                    onChange={(val) => setForm((f) => ({ ...f, end_time: val }))}
                    placeholder="Pick end date, day & time"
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

              {/* Check-in Code */}
              <div className="rounded-3xl border border-border/60 bg-white p-5 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-widest text-gold">
                      Check-in Code
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      4–12 alphanumeric code attendees enter to confirm attendance.
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setForm((f) => ({ ...f, check_in_code: generateCheckinCode() }))}
                  >
                    <Sparkles className="mr-1 size-3.5 text-gold" /> Generate
                  </Button>
                </div>
                <div className="max-w-xs">
                  <Input
                    id="check_in_code"
                    value={form.check_in_code}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        check_in_code: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""),
                      }))
                    }
                    placeholder="e.g. YERH24"
                    maxLength={12}
                    className="font-mono text-base tracking-wider uppercase font-semibold"
                  />
                </div>
              </div>

              {/* Repeatable Stakeholders / Partners */}
              <div className="rounded-3xl border border-border/60 bg-white p-5 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-widest text-gold">
                      Partners & Stakeholders
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Co-organizers, sponsors, and community partners shown on the event details.
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      setForm((f) => ({
                        ...f,
                        stakeholders: [
                          ...f.stakeholders,
                          {
                            name: "",
                            logo_url: null,
                            website_url: null,
                            type: "partner",
                          },
                        ],
                      }))
                    }
                  >
                    <Plus className="mr-1 size-3.5" /> Add Partner
                  </Button>
                </div>

                {form.stakeholders.length === 0 ? (
                  <p className="text-xs text-muted-foreground italic">
                    No partners or stakeholders added yet.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {form.stakeholders.map((s, index) => (
                      <div
                        key={index}
                        className="rounded-2xl border border-border/80 bg-slate-50/50 p-4 space-y-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-navy">Partner #{index + 1}</span>
                          <div className="flex items-center gap-1">
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              disabled={index === 0}
                              onClick={() => {
                                const list = [...form.stakeholders];
                                const temp = list[index];
                                list[index] = list[index - 1];
                                list[index - 1] = temp;
                                setForm((f) => ({ ...f, stakeholders: list }));
                              }}
                              className="size-7 p-0"
                            >
                              <MoveUp className="size-3.5" />
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              disabled={index === form.stakeholders.length - 1}
                              onClick={() => {
                                const list = [...form.stakeholders];
                                const temp = list[index];
                                list[index] = list[index + 1];
                                list[index + 1] = temp;
                                setForm((f) => ({ ...f, stakeholders: list }));
                              }}
                              className="size-7 p-0"
                            >
                              <MoveDown className="size-3.5" />
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              onClick={() =>
                                setForm((f) => ({
                                  ...f,
                                  stakeholders: f.stakeholders.filter((_, i) => i !== index),
                                }))
                              }
                              className="size-7 p-0 text-rose-500 hover:text-rose-700"
                            >
                              <Trash2 className="size-3.5" />
                            </Button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <Label className="text-xs">Partner / Org Name *</Label>
                            <Input
                              value={s.name}
                              onChange={(e) => {
                                const list = [...form.stakeholders];
                                list[index] = { ...list[index], name: e.target.value };
                                setForm((f) => ({ ...f, stakeholders: list }));
                              }}
                              placeholder="e.g. Kenya Private Sector Alliance"
                              className="mt-1"
                            />
                          </div>
                          <div>
                            <Label className="text-xs">Relationship Type</Label>
                            <Select
                              value={s.type}
                              onValueChange={(val: StakeholderType) => {
                                const list = [...form.stakeholders];
                                list[index] = { ...list[index], type: val };
                                setForm((f) => ({ ...f, stakeholders: list }));
                              }}
                            >
                              <SelectTrigger className="mt-1">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="partner">Partner</SelectItem>
                                <SelectItem value="sponsor">Sponsor</SelectItem>
                                <SelectItem value="stakeholder">Stakeholder</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        <div>
                          <Label className="text-xs">Website URL (optional)</Label>
                          <Input
                            value={s.website_url ?? ""}
                            onChange={(e) => {
                              const list = [...form.stakeholders];
                              list[index] = {
                                ...list[index],
                                website_url: e.target.value || null,
                              };
                              setForm((f) => ({ ...f, stakeholders: list }));
                            }}
                            placeholder="https://example.org"
                            className="mt-1"
                          />
                        </div>

                        <ImageUploadField
                          label="Partner Logo"
                          scope="cms"
                          value={s.logo_url}
                          onChange={(url) => {
                            const list = [...form.stakeholders];
                            list[index] = { ...list[index], logo_url: url };
                            setForm((f) => ({ ...f, stakeholders: list }));
                          }}
                          hint="Clean transparent SVG or PNG logo recommended."
                        />
                      </div>
                    ))}
                  </div>
                )}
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
              <div className="transform scale-75 origin-top-left w-[133.33%] -mb-[25%] rounded-[1.75rem] bg-surface/60 p-3">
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
            <DialogDescription className="text-sm text-muted-foreground">
              Attach a document, slides, or link to this event.
            </DialogDescription>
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
