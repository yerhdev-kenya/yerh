import { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { AppShell } from "@/components/layout/AppShell";
import { EmptyHint, Pill } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/app/auth-context";
import {
  useMentors,
  useMentorActiveLoad,
  useMyMentorshipMatches,
  useRequestMentor,
  useResubmitIncubationApplication,
  type MentorshipMatchWithProfiles,
} from "@/hooks/useMentorship";
import { MentorshipWorkspace } from "@/components/mentorship/MentorshipWorkspace";
import { useMyVentures } from "@/hooks/useMarketplace";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import type { MentorProfile, Profile } from "@/lib/rows";
import {
  Search,
  Clock,
  Briefcase,
  UserCheck,
  MessageSquare,
  AlertCircle,
  XCircle,
  Sparkles,
  RefreshCw,
} from "lucide-react";

type MentorRow = MentorProfile & { profiles: Profile };
type Pathway = "career_growth" | "virtual_incubation";

export default function Mentorship() {
  const { user } = useAuth();
  const requireAuth = useRequireAuth();
  const [q, setQ] = useState("");
  const [sector, setSector] = useState<string>("All");
  const [requesting, setRequesting] = useState<MentorRow | null>(null);
  const [workspaceMatch, setWorkspaceMatch] = useState<MentorshipMatchWithProfiles | null>(null);

  const { data: mentors, isLoading } = useMentors();
  const { data: activeLoad = {} } = useMentorActiveLoad();
  const { data: myMatches } = useMyMentorshipMatches();

  const sectors = [
    "All",
    ...Array.from(new Set((mentors ?? []).flatMap((m) => m.industry_sectors))),
  ];

  const filtered = (mentors ?? []).filter((m) => {
    const name = m.profiles?.full_name ?? "";
    const haystack =
      `${name} ${m.expertise.join(" ")} ${m.industry_sectors.join(" ")}`.toLowerCase();
    return (
      (sector === "All" || m.industry_sectors.includes(sector)) &&
      haystack.includes(q.toLowerCase())
    );
  });

  function existingMatch(mentor: MentorRow) {
    return myMatches?.find(
      (mm) =>
        mm.mentor_id === mentor.user_id &&
        mm.mentee_id === user?.id &&
        ["pending", "active", "waitlisted", "needs_more_info"].includes(mm.status),
    );
  }

  return (
    <AppShell title="Mentorship" subtitle="Find an experienced operator to guide your next step.">
      <div className="card-soft mb-6 flex flex-wrap items-center gap-3 p-3">
        <div className="relative flex-1 min-w-60">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by name or expertise…"
            className="pl-9"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {sectors.map((s) => (
            <button
              key={s}
              onClick={() => setSector(s)}
              className={`rounded-full border px-3 py-1 text-xs transition ${
                sector === s
                  ? "border-gold bg-gold/15 text-navy"
                  : "border-border text-muted-foreground hover:border-navy/30"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {isLoading && <div className="text-sm text-muted-foreground">Loading mentors…</div>}

      {!isLoading && filtered.length === 0 && (
        <EmptyHint>No mentors match your search yet. Try a different filter.</EmptyHint>
      )}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((m) => {
          const match = existingMatch(m);
          return (
            <div key={m.id} className="card-soft p-5">
              <div className="flex items-start gap-3">
                <div className="grid size-12 shrink-0 place-items-center rounded-full bg-navy font-display text-lg font-bold text-navy-foreground">
                  {(m.profiles?.full_name ?? "?").charAt(0)}
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate font-display text-lg font-semibold text-navy">
                    {m.profiles?.full_name ?? "Mentor"}
                  </h3>
                  <div className="mt-1 inline-flex items-center gap-1 text-xs text-muted-foreground">
                    <Briefcase className="size-3.5" /> {m.years_experience} yrs experience
                  </div>
                  <div className="mt-1 inline-flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="size-3.5" />
                    <span
                      className={
                        (activeLoad[m.user_id] ?? 0) >= m.mentorship_capacity
                          ? "font-medium text-amber-700"
                          : undefined
                      }
                    >
                      {activeLoad[m.user_id] ?? 0}/{m.mentorship_capacity} spots filled
                    </span>
                  </div>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {m.industry_sectors.map((s) => (
                  <Pill key={s} tone="navy">
                    {s}
                  </Pill>
                ))}
                {m.expertise.map((s) => (
                  <Pill key={s}>{s}</Pill>
                ))}
              </div>
              <div className="mt-4">
                {match ? (
                  <MatchStatusAction
                    match={match}
                    onOpenWorkspace={() => setWorkspaceMatch(match)}
                  />
                ) : (
                  <Button
                    size="sm"
                    className="w-full bg-navy text-navy-foreground hover:bg-navy/90"
                    onClick={() =>
                      requireAuth(`/mentorship?mentor=${m.user_id}`) && setRequesting(m)
                    }
                  >
                    Request mentor
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <RequestMentorDialog mentor={requesting} onClose={() => setRequesting(null)} />
      <MentorshipWorkspace
        match={workspaceMatch}
        viewerId={user?.id ?? ""}
        onClose={() => setWorkspaceMatch(null)}
      />
    </AppShell>
  );
}

/** INC-003: reflects the admission decision on an incubation application (or a plain pending mentor request). */
function MatchStatusAction({
  match,
  onOpenWorkspace,
}: {
  match: MentorshipMatchWithProfiles;
  onOpenWorkspace: () => void;
}) {
  const resubmit = useResubmitIncubationApplication();

  if (match.status === "active" || match.status === "completed") {
    return (
      <div className="space-y-2">
        {match.selected_for_demo_day && (
          <Pill tone="gold" className="w-full justify-center py-1.5">
            <Sparkles className="mr-1 size-3.5" /> Selected for demo day
          </Pill>
        )}
        <Button size="sm" variant="outline" className="w-full" onClick={onOpenWorkspace}>
          <MessageSquare className="size-4" /> Open workspace
        </Button>
      </div>
    );
  }

  if (match.status === "waitlisted") {
    return (
      <Pill
        tone="gold"
        className="w-full justify-center py-1.5 text-center"
        title={match.admin_notes ?? undefined}
      >
        <Clock className="mr-1 size-3.5" /> Waitlisted
      </Pill>
    );
  }

  if (match.status === "needs_more_info") {
    return (
      <div className="space-y-2">
        <Pill
          tone="warning"
          className="w-full justify-center py-1.5 text-center"
          title={match.admin_notes ?? undefined}
        >
          <AlertCircle className="mr-1 size-3.5" /> More info requested
        </Pill>
        {match.admin_notes && <p className="text-xs text-muted-foreground">{match.admin_notes}</p>}
        <Button
          size="sm"
          variant="outline"
          className="w-full"
          disabled={resubmit.isPending}
          onClick={() =>
            resubmit.mutate(match.id, {
              onSuccess: () =>
                toast.success("Resubmitted — the incubation team will review again."),
              onError: (err: Error) => toast.error(err.message || "Could not resubmit."),
            })
          }
        >
          <RefreshCw className="size-4" /> {resubmit.isPending ? "Resubmitting…" : "Resubmit"}
        </Button>
      </div>
    );
  }

  if (match.status === "terminated") {
    return (
      <Pill
        tone="danger"
        className="w-full justify-center py-1.5"
        title={match.admin_notes ?? undefined}
      >
        <XCircle className="mr-1 size-3.5" /> Not approved
      </Pill>
    );
  }

  return (
    <Pill tone="warning" className="w-full justify-center py-1.5">
      <UserCheck className="mr-1 size-3.5" />
      Request pending
    </Pill>
  );
}

function RequestMentorDialog({
  mentor,
  onClose,
}: {
  mentor: MentorRow | null;
  onClose: () => void;
}) {
  const [pathway, setPathway] = useState<Pathway>("career_growth");
  const [ventureId, setVentureId] = useState<string>("");
  const { data: myVentures } = useMyVentures();
  const { data: activeLoad = {} } = useMentorActiveLoad();
  const requestMentor = useRequestMentor();
  const atCapacity = !!mentor && (activeLoad[mentor.user_id] ?? 0) >= mentor.mentorship_capacity;

  function handleOpenChange(open: boolean) {
    if (!open) {
      onClose();
      setPathway("career_growth");
      setVentureId("");
    }
  }

  function handleSubmit() {
    if (!mentor) return;
    if (pathway === "virtual_incubation" && !ventureId) {
      toast.error("Pick a venture for the incubation pathway.");
      return;
    }
    requestMentor.mutate(
      {
        mentorId: mentor.user_id,
        pathway,
        ventureId: pathway === "virtual_incubation" ? ventureId : undefined,
      },
      {
        onSuccess: () => {
          toast.success(`Request sent to ${mentor.profiles?.full_name ?? "the mentor"}.`);
          handleOpenChange(false);
        },
        onError: (err: Error) => {
          toast.error(err.message || "Could not send the request. Please try again.");
        },
      },
    );
  }

  return (
    <Dialog open={!!mentor} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Request {mentor?.profiles?.full_name ?? "mentor"}</DialogTitle>
          <DialogDescription>Choose the track you'd like to work on together.</DialogDescription>
        </DialogHeader>

        {atCapacity && (
          <EmptyHint>
            This mentor is already at their stated capacity. You can still send a request — they may
            choose to take you on anyway — but expect it to take longer to hear back.
          </EmptyHint>
        )}

        <div className="space-y-4">
          <div>
            <Label>Pathway</Label>
            <Select value={pathway} onValueChange={(v) => setPathway(v as Pathway)}>
              <SelectTrigger className="mt-1.5">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="career_growth">Career growth</SelectItem>
                <SelectItem value="virtual_incubation">Virtual business incubation</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {pathway === "virtual_incubation" && (
            <div>
              <Label>Venture</Label>
              {myVentures && myVentures.length > 0 ? (
                <Select value={ventureId} onValueChange={setVentureId}>
                  <SelectTrigger className="mt-1.5">
                    <SelectValue placeholder="Select a venture…" />
                  </SelectTrigger>
                  <SelectContent>
                    {myVentures.map((v) => (
                      <SelectItem key={v.id} value={v.id}>
                        {v.business_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : (
                <div className="mt-1.5">
                  <EmptyHint>
                    You need a venture profile before applying for incubation.{" "}
                    <Link to="/dashboard/marketplace" className="font-medium text-navy underline">
                      Create one first
                    </Link>
                    .
                  </EmptyHint>
                </div>
              )}
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => handleOpenChange(false)}>
            Cancel
          </Button>
          <Button
            className="bg-navy text-navy-foreground hover:bg-navy/90"
            onClick={handleSubmit}
            disabled={
              requestMentor.isPending ||
              (pathway === "virtual_incubation" && (!myVentures || myVentures.length === 0))
            }
          >
            {requestMentor.isPending ? "Sending…" : "Send request"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
