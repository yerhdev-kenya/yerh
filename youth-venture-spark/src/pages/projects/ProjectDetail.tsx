import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "sonner";
import { AppShell } from "@/components/layout/AppShell";
import { SectionTitle, Pill, EmptyHint, DocumentUploadField } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useMyVentures } from "@/hooks/useMarketplace";
import { useMyMentorshipMatches } from "@/hooks/useMentorship";
import {
  useIncubationPrograms,
  useIncubationMilestones,
  useIncubationSubmissions,
  useSubmitMilestone,
  useIssueIncubationCertificate,
} from "@/hooks/useIncubation";
import type { IncubationMilestone, IncubationSubmission } from "@/lib/rows";
import { ArrowLeft, CheckCircle2, Circle, AlertCircle, Award } from "lucide-react";

export default function ProjectDetail() {
  const { id } = useParams();
  const { data: ventures, isLoading: venturesLoading } = useMyVentures();
  const venture = ventures?.find((v) => v.id === id);

  const { data: matches } = useMyMentorshipMatches();
  const match = matches?.find((m) => m.venture_id === id && m.pathway === "virtual_incubation");
  // Mirrors is_venture_admitted_to_incubation() in the database: the
  // milestone checklist is only real once a mentor match for this venture
  // is active or completed. Before that, submitting would previously still
  // insert a row — the RLS now blocks it, but showing the form at all here
  // just teaches a founder to distrust the "not enrolled" message.
  const isAdmitted = match?.status === "active" || match?.status === "completed";

  const { data: programs } = useIncubationPrograms();
  const program = programs?.[0];
  const { data: milestones } = useIncubationMilestones(program?.id);
  const { data: submissions } = useIncubationSubmissions(id);

  const issueCertificate = useIssueIncubationCertificate();
  const [issuedNumber, setIssuedNumber] = useState<string | null>(null);

  if (venturesLoading) {
    return (
      <AppShell title="Loading…">
        <div className="text-sm text-muted-foreground">Loading your venture…</div>
      </AppShell>
    );
  }

  if (!venture) {
    return (
      <AppShell
        title="Venture"
        actions={
          <Link to="/projects">
            <Button size="sm" variant="outline">
              <ArrowLeft className="size-4" /> Back
            </Button>
          </Link>
        }
      >
        <EmptyHint>We couldn't find that venture, or it isn't yours.</EmptyHint>
      </AppShell>
    );
  }

  const submissionFor = (milestoneId: string) =>
    submissions?.find((s) => s.milestone_id === milestoneId);
  const allComplete =
    !!milestones &&
    milestones.length > 0 &&
    milestones.every((m) => submissionFor(m.id)?.status === "complete");
  const completeCount =
    milestones?.filter((m) => submissionFor(m.id)?.status === "complete").length ?? 0;

  function handleClaimCertificate() {
    if (!program) return;
    issueCertificate.mutate(
      { ventureId: venture!.id, programId: program.id },
      {
        onSuccess: (cert) => {
          setIssuedNumber(cert.certificate_number);
          toast.success("Certificate issued!", {
            description: `Certificate ${cert.certificate_number}`,
          });
        },
        onError: (err: Error) => toast.error(err.message || "Could not issue the certificate."),
      },
    );
  }

  return (
    <AppShell
      title={venture.business_name}
      subtitle={venture.description ?? venture.sector}
      actions={
        <Link to="/projects">
          <Button size="sm" variant="outline">
            <ArrowLeft className="size-4" /> Back
          </Button>
        </Link>
      }
    >
      <div className="card-soft mb-6 grid gap-4 p-5 md:grid-cols-4">
        <div>
          <div className="text-xs uppercase tracking-wider text-muted-foreground">Stage</div>
          <Pill tone="gold" className="mt-1 capitalize">
            {venture.stage}
          </Pill>
        </div>
        <div>
          <div className="text-xs uppercase tracking-wider text-muted-foreground">Sector</div>
          <div className="mt-1 text-sm font-medium text-navy">{venture.sector}</div>
        </div>
        <div>
          <div className="text-xs uppercase tracking-wider text-muted-foreground">
            Incubation status
          </div>
          <div className="mt-1 text-sm font-medium text-navy">
            {match ? (
              <Pill
                tone={
                  match.status === "active"
                    ? "success"
                    : match.status === "pending"
                      ? "warning"
                      : "default"
                }
              >
                {match.status}
              </Pill>
            ) : (
              <span className="text-muted-foreground">Not enrolled</span>
            )}
          </div>
        </div>
        <div>
          <div className="text-xs uppercase tracking-wider text-muted-foreground">
            Milestones complete
          </div>
          <div className="mt-1 text-sm font-semibold text-navy">
            {completeCount} of {milestones?.length ?? 0}
          </div>
        </div>
      </div>

      {!isAdmitted && (
        <div className="mb-6">
          <EmptyHint>
            {match?.status === "pending" ? (
              <>
                Your request to join the virtual incubation pathway is still waiting on a mentor
                match. The milestone checklist unlocks the moment that's confirmed — nothing to do
                here in the meantime.
              </>
            ) : match?.status === "waitlisted" ? (
              <>
                This venture is on the waitlist for the incubation programme. You'll be notified
                the moment a spot opens up — the milestone checklist unlocks then.
              </>
            ) : match?.status === "needs_more_info" ? (
              <>
                The incubation team needs more information before admitting this venture. Check
                your{" "}
                <Link to="/mentorship" className="font-medium text-navy underline">
                  mentorship page
                </Link>{" "}
                for what's missing.
              </>
            ) : (
              <>
                This venture isn't in the virtual incubation pathway yet.{" "}
                <Link to="/mentorship" className="font-medium text-navy underline">
                  Request a mentor
                </Link>{" "}
                and choose the incubation pathway to unlock the milestone checklist.
              </>
            )}
          </EmptyHint>
        </div>
      )}

      {isAdmitted && (
        <>
          <SectionTitle
            title={program ? program.title : "Incubation milestones"}
            subtitle={program?.description ?? undefined}
          />

          <div className="space-y-3">
            {(milestones ?? []).map((m) => (
              <MilestoneRow
                key={m.id}
                milestone={m}
                ventureId={venture.id}
                submission={submissionFor(m.id)}
              />
            ))}
            {(!milestones || milestones.length === 0) && (
              <EmptyHint>No incubation milestones have been set up yet.</EmptyHint>
            )}
          </div>
        </>
      )}

      {isAdmitted && allComplete && (
        <div className="card-soft mt-6 flex flex-wrap items-center justify-between gap-4 p-5">
          <div className="flex items-center gap-3">
            <div className="grid size-10 place-items-center rounded-full bg-gold/15 text-gold-foreground">
              <Award className="size-5 text-gold" />
            </div>
            <div>
              <div className="font-display font-semibold text-navy">All milestones complete</div>
              <div className="text-xs text-muted-foreground">
                {issuedNumber
                  ? `Certificate issued: ${issuedNumber}`
                  : "You're eligible for your incubation certificate."}
              </div>
            </div>
          </div>
          <Button
            className="bg-gold text-navy hover:bg-gold/90"
            onClick={handleClaimCertificate}
            disabled={issueCertificate.isPending}
          >
            {issueCertificate.isPending
              ? "Claiming…"
              : issuedNumber
                ? "Certificate issued"
                : "Claim your certificate"}
          </Button>
        </div>
      )}
    </AppShell>
  );
}

function MilestoneRow({
  milestone,
  ventureId,
  submission,
}: {
  milestone: IncubationMilestone;
  ventureId: string;
  submission: IncubationSubmission | undefined;
}) {
  const [url, setUrl] = useState(submission?.submission_file_url ?? "");
  const submitMilestone = useSubmitMilestone();

  function handleSubmit() {
    if (!url.trim()) {
      toast.error("Add a link to your submission first.");
      return;
    }
    submitMilestone.mutate(
      { venture_id: ventureId, milestone_id: milestone.id, submission_file_url: url.trim() },
      {
        onSuccess: () => toast.success(`Submitted "${milestone.stage_name}" for review.`),
        onError: (err: Error) => toast.error(err.message || "Could not submit this milestone."),
      },
    );
  }

  const status = submission?.status ?? "not_started";

  return (
    <div className="card-soft p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="grid size-6 place-items-center rounded-full bg-accent text-xs font-semibold text-navy">
              {milestone.stage_number}
            </span>
            <h3 className="font-display font-semibold text-navy">{milestone.stage_name}</h3>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            {milestone.required_output_description}
          </p>
        </div>
        <StatusPill status={status} />
      </div>

      {submission?.status === "needs_revision" && submission.mentor_notes && (
        <div className="mt-3 rounded-md bg-amber-50 p-3 text-sm text-amber-800">
          <b>Mentor feedback:</b> {submission.mentor_notes}
        </div>
      )}

      {status !== "complete" && (
        <div className="mt-4 space-y-3">
          <DocumentUploadField
            label="Upload your submission"
            value={url && !/^https?:\/\//i.test(url) ? url : null}
            onChange={(path) => setUrl(path ?? "")}
            hint="Upload the document, deck or evidence for this stage — or paste a link below instead."
          />
          <div className="flex flex-wrap items-end gap-2">
            <div className="min-w-60 flex-1">
              <Input
                value={/^https?:\/\//i.test(url) ? url : ""}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="…or paste a link (Google Doc, Figma, repo…)"
              />
            </div>
            <Button
              size="sm"
              className="bg-navy text-navy-foreground hover:bg-navy/90"
              onClick={handleSubmit}
              disabled={submitMilestone.isPending}
            >
              {submitMilestone.isPending ? "Submitting…" : submission ? "Resubmit" : "Submit"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function StatusPill({ status }: { status: string }) {
  if (status === "complete") {
    return (
      <Pill tone="success">
        <CheckCircle2 className="mr-1 size-3.5" /> Complete
      </Pill>
    );
  }
  if (status === "pending") {
    return (
      <Pill tone="warning">
        <Circle className="mr-1 size-3.5" /> Under review
      </Pill>
    );
  }
  if (status === "needs_revision") {
    return (
      <Pill tone="danger">
        <AlertCircle className="mr-1 size-3.5" /> Needs revision
      </Pill>
    );
  }
  return <Pill>Not started</Pill>;
}
