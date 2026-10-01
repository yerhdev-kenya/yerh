// @ts-nocheck
import { useState, type FormEvent, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "sonner";
import { AppShell } from "@/components/layout/AppShell";
import {
  SectionTitle,
  Pill,
  EmptyHint,
  DocumentUploadField,
  ImageUploadField,
  MultiImageUploadField,
  DynamicActionButton,
} from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  useMyVentures,
  useUpdateVenture,
  useVentureListings,
  useCreateListing,
  useUpdateListing,
  useDeleteListing,
} from "@/hooks/useMarketplace";
import { useMyMentorshipMatches } from "@/hooks/useMentorship";
import {
  useIncubationPrograms,
  useIncubationMilestones,
  useIncubationSubmissions,
  useSubmitMilestone,
  useIssueIncubationCertificate,
} from "@/hooks/useIncubation";
import type {
  IncubationMilestone,
  IncubationSubmission,
  Venture,
  MarketplaceListing,
} from "@/lib/rows";
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  AlertCircle,
  Award,
  Edit3,
  Plus,
  PackageCheck,
  Tag,
  Pencil,
  Clock,
} from "lucide-react";

const SECTOR_OPTIONS = [
  "Technology",
  "Agriculture",
  "Creative Industry",
  "Manufacturing",
  "Services",
];
const STAGE_OPTIONS = [
  { value: "idea", label: "Idea" },
  { value: "validation", label: "Validation" },
  { value: "mvp", label: "MVP" },
  { value: "early_growth", label: "Early Growth" },
  { value: "scaling", label: "Scaling" },
];

function EditVentureDialog({ venture }: { venture: Venture }) {
  const [open, setOpen] = useState(false);
  const updateVenture = useUpdateVenture();
  const [form, setForm] = useState({
    business_name: venture.business_name,
    sector: venture.sector,
    stage: venture.stage,
    location: venture.location ?? "",
    description: venture.description ?? "",
    website_url: venture.website_url ?? "",
    logo_url: venture.logo_url ?? "",
  });

  useEffect(() => {
    if (open) {
      setForm({
        business_name: venture.business_name,
        sector: venture.sector,
        stage: venture.stage,
        location: venture.location ?? "",
        description: venture.description ?? "",
        website_url: venture.website_url ?? "",
        logo_url: venture.logo_url ?? "",
      });
    }
  }, [open, venture]);

  const update = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await updateVenture.mutateAsync({
        id: venture.id,
        business_name: form.business_name.trim(),
        sector: form.sector,
        stage: form.stage,
        location: form.location.trim() || null,
        description: form.description.trim() || null,
        website_url: form.website_url.trim() || null,
        logo_url: form.logo_url || null,
      });
      toast.success("Venture updated successfully!");
      setOpen(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update venture.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2 rounded-sm">
          <Edit3 className="size-3.5" /> Edit Venture
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl rounded-sm">
        <DialogHeader>
          <DialogTitle>Edit Venture Details</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="space-y-1">
            <Label>Business Name</Label>
            <Input
              required
              value={form.business_name}
              onChange={(e) => update({ business_name: e.target.value })}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <Label>Sector</Label>
              <Select value={form.sector} onValueChange={(val) => update({ sector: val })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SECTOR_OPTIONS.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Stage</Label>
              <Select value={form.stage} onValueChange={(val) => update({ stage: val })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STAGE_OPTIONS.map((s) => (
                    <SelectItem key={s.value} value={s.value}>
                      {s.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1">
            <Label>Description</Label>
            <Textarea
              value={form.description}
              onChange={(e) => update({ description: e.target.value })}
              rows={3}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <Label>Location</Label>
              <Input value={form.location} onChange={(e) => update({ location: e.target.value })} />
            </div>
            <div className="space-y-1">
              <Label>Website URL</Label>
              <Input
                value={form.website_url}
                onChange={(e) => update({ website_url: e.target.value })}
              />
            </div>
          </div>
          <div className="space-y-1">
            <ImageUploadField
              label="Logo"
              scope="own"
              value={form.logo_url ?? ""}
              onChange={(url) => update({ logo_url: url })}
            />
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              className="rounded-sm"
            >
              Cancel
            </Button>
            <DynamicActionButton
              type="submit"
              disabled={updateVenture.isPending}
              className="rounded-sm"
            >
              {updateVenture.isPending ? "Saving..." : "Save Changes"}
            </DynamicActionButton>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function ProductListingDialog({
  ventureId,
  listing,
}: {
  ventureId: string;
  listing?: MarketplaceListing;
}) {
  const [open, setOpen] = useState(false);
  const createListing = useCreateListing();
  const updateListing = useUpdateListing();
  const deleteListing = useDeleteListing();
  const isEditing = !!listing;
  const isPending = createListing.isPending || updateListing.isPending || deleteListing.isPending;

  const [form, setForm] = useState({
    title: listing?.title ?? "",
    category: listing?.category ?? SECTOR_OPTIONS[0],
    description: listing?.description ?? "",
    price_indicator: listing?.price_indicator ?? "",
    image_urls: listing?.image_urls ?? [],
  });

  useEffect(() => {
    if (open) {
      setForm({
        title: listing?.title ?? "",
        category: listing?.category ?? SECTOR_OPTIONS[0],
        description: listing?.description ?? "",
        price_indicator: listing?.price_indicator ?? "",
        image_urls: listing?.image_urls ?? [],
      });
    }
  }, [open, listing]);

  const update = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return toast.error("Title is required.");

    try {
      if (isEditing) {
        await updateListing.mutateAsync({
          id: listing.id,
          title: form.title.trim(),
          category: form.category,
          description: form.description.trim() || null,
          price_indicator: form.price_indicator.trim() || null,
          image_urls: form.image_urls.length > 0 ? form.image_urls : null,
        });
        toast.success("Product updated successfully!");
      } else {
        await createListing.mutateAsync({
          venture_id: ventureId,
          title: form.title.trim(),
          category: form.category,
          description: form.description.trim() || null,
          price_indicator: form.price_indicator.trim() || null,
          image_urls: form.image_urls.length > 0 ? form.image_urls : null,
        });
        toast.success("Product listed successfully! Pending approval.");
      }
      setOpen(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save product.");
    }
  };

  const handleDelete = async () => {
    if (!isEditing || !window.confirm("Are you sure you want to delete this product?")) return;
    try {
      await deleteListing.mutateAsync(listing.id);
      toast.success("Product deleted successfully.");
      setOpen(false);
    } catch (err) {
      toast.error("Failed to delete product.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {isEditing ? (
          <Button
            variant="outline"
            size="sm"
            className="rounded-sm absolute top-2 right-2 bg-white/90 backdrop-blur-sm shadow-sm hover:bg-gold hover:text-navy hover:border-gold opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <Pencil className="size-3.5 mr-1.5" /> Edit
          </Button>
        ) : (
          <Button className="rounded-sm gap-2">
            <Plus className="size-4" /> Add Product
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl rounded-sm">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Product" : "List New Product"}</DialogTitle>
          <DialogDescription>
            Products are displayed in the marketplace frontend once approved.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="space-y-1">
            <Label>Listing Title</Label>
            <Input
              required
              value={form.title}
              onChange={(e) => update({ title: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <Label>Category</Label>
            <Select value={form.category} onValueChange={(val) => update({ category: val })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SECTOR_OPTIONS.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label>Description</Label>
            <Textarea
              value={form.description}
              onChange={(e) => update({ description: e.target.value })}
              rows={3}
            />
          </div>
          <div className="space-y-1">
            <Label>Price Indication</Label>
            <Input
              value={form.price_indicator}
              onChange={(e) => update({ price_indicator: e.target.value })}
              placeholder="$50 or Negotiable"
            />
          </div>
          <div className="space-y-1">
            <MultiImageUploadField
              label="Product Images"
              scope="marketplace"
              urls={form.image_urls}
              onChange={(urls) => update({ image_urls: urls })}
            />
          </div>
          <DialogFooter className="flex items-center justify-between">
            {isEditing ? (
              <Button
                type="button"
                variant="ghost"
                className="text-red-500 hover:bg-red-50 hover:text-red-600 rounded-sm"
                onClick={handleDelete}
                disabled={isPending}
              >
                Delete
              </Button>
            ) : (
              <div />
            )}
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                className="rounded-sm"
              >
                Cancel
              </Button>
              <DynamicActionButton type="submit" disabled={isPending} className="rounded-sm">
                {isPending ? "Saving..." : "Save Product"}
              </DynamicActionButton>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function ProjectDetail() {
  const { id } = useParams();
  const { data: ventures, isLoading: venturesLoading } = useMyVentures();
  const venture = ventures?.find((v) => v.id === id);

  const { data: matches } = useMyMentorshipMatches();
  const match = matches?.find((m) => m.venture_id === id && m.pathway === "virtual_incubation");
  const isAdmitted = match?.status === "active" || match?.status === "completed";

  const { data: programs } = useIncubationPrograms();
  const program = programs?.[0];
  const { data: milestones } = useIncubationMilestones(program?.id);
  const { data: submissions } = useIncubationSubmissions(id);

  const { data: listings } = useVentureListings(id);

  const issueCertificate = useIssueIncubationCertificate();
  const [issuedNumber, setIssuedNumber] = useState<string | null>(null);

  if (venturesLoading) {
    return (
      <AppShell title="Loading...">
        <div className="text-sm text-muted-foreground">Loading your venture...</div>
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
        <div className="flex items-center gap-3">
          <EditVentureDialog venture={venture} />
          <Link to="/projects">
            <Button size="sm" variant="outline" className="rounded-sm">
              <ArrowLeft className="size-4" /> Back
            </Button>
          </Link>
        </div>
      }
    >
      <div className="card-soft mb-8 grid gap-4 p-5 md:grid-cols-4 rounded-sm">
        <div>
          <div className="text-xs uppercase tracking-wider text-muted-foreground">Stage</div>
          <Pill tone="gold" className="mt-1 capitalize rounded-sm">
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
                className="rounded-sm"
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

      {/* Product Listings Section */}
      <div className="mb-12">
        <div className="flex items-center justify-between mb-6">
          <SectionTitle
            title="Marketplace Products"
            subtitle="Manage products listed under this venture."
          />
          <ProductListingDialog ventureId={venture.id} />
        </div>

        {listings && listings.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {listings.map((listing) => (
              <div
                key={listing.id}
                className="relative flex flex-col bg-white border border-border rounded-sm hover:shadow-lg transition-shadow duration-300 p-4 group"
              >
                <Link to={`/marketplace/product/${listing.id}`} className="absolute inset-0 z-0" />
                <div className="relative z-10 pointer-events-none">
                  {/* The edit button needs pointer-events-auto */}
                  <div className="pointer-events-auto absolute top-0 right-0 z-20">
                    <ProductListingDialog ventureId={venture.id} listing={listing} />
                  </div>
                </div>

                <div className="aspect-[4/3] bg-muted mb-4 overflow-hidden relative pointer-events-none">
                  {listing.image_urls && listing.image_urls.length > 0 ? (
                    <img
                      src={listing.image_urls[0]}
                      alt={listing.title}
                      className="w-full h-full object-cover absolute inset-0 group-hover:scale-105 transition-transform duration-500 rounded-sm"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-navy/5 text-navy/20 rounded-sm">
                      <Tag className="size-12" />
                    </div>
                  )}
                  <div className="absolute top-2 left-2">
                    <Pill
                      tone={
                        listing.approval_status === "approved"
                          ? "success"
                          : listing.approval_status === "rejected"
                            ? "danger"
                            : "warning"
                      }
                      className="rounded-sm shadow-sm backdrop-blur-sm bg-white/90"
                    >
                      {listing.approval_status}
                    </Pill>
                  </div>
                </div>

                <div className="flex flex-col mb-4">
                  <h3 className="font-display text-lg font-bold text-navy line-clamp-1">
                    {listing.title}
                  </h3>
                  {listing.price_indicator && (
                    <div className="text-xs font-semibold text-gold mt-1">
                      {listing.price_indicator}
                    </div>
                  )}
                </div>

                <p className="text-sm text-muted-foreground line-clamp-3 mb-6 flex-1">
                  {listing.description}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-border mt-auto">
                  <span className="text-[10px] font-bold text-navy/50 uppercase tracking-widest">
                    {listing.category.replace(/_/g, " ")}
                  </span>
                  <Link
                    to={`/marketplace/product/${listing.id}`}
                    className="text-xs font-semibold text-navy hover:text-gold transition-colors"
                  >
                    View <ArrowLeft className="inline size-3 ml-1 rotate-180" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyHint>You haven't listed any products for this venture yet.</EmptyHint>
        )}
      </div>

      {!isAdmitted && (
        <div className="mb-6">
          <EmptyHint>
            {match?.status === "pending" ? (
              <>
                Your request to join the virtual incubation pathway is still waiting on a mentor
                match.
              </>
            ) : match?.status === "waitlisted" ? (
              <>This venture is on the waitlist for the incubation programme.</>
            ) : match?.status === "needs_more_info" ? (
              <>The incubation team needs more information before admitting this venture.</>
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
                mentorName={match?.mentor?.full_name}
              />
            ))}
            {(!milestones || milestones.length === 0) && (
              <EmptyHint>No incubation milestones have been set up yet.</EmptyHint>
            )}
          </div>
        </>
      )}

      {isAdmitted && allComplete && (
        <div className="card-soft mt-6 flex flex-wrap items-center justify-between gap-4 p-5 rounded-sm">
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
            className="bg-gold text-navy hover:bg-gold/90 rounded-sm"
            onClick={handleClaimCertificate}
            disabled={issueCertificate.isPending}
          >
            {issueCertificate.isPending
              ? "Claiming..."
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
  mentorName,
}: {
  milestone: IncubationMilestone;
  ventureId: string;
  submission: IncubationSubmission | undefined;
  mentorName?: string | null;
}) {
  const [url, setUrl] = useState(submission?.submission_file_url ?? "");
  const submitMilestone = useSubmitMilestone();

  useEffect(() => {
    if (submission?.submission_file_url) {
      setUrl(submission.submission_file_url);
    }
  }, [submission?.submission_file_url]);

  function handleSubmit() {
    if (!url.trim()) return toast.error("Add a link or upload a file first.");
    submitMilestone.mutate(
      {
        venture_id: ventureId,
        milestone_id: milestone.id,
        stage_number: milestone.stage_number,
        submission_file_url: url.trim(),
      },
      {
        onSuccess: () => toast.success(`Submitted "${milestone.stage_name}" for review.`),
        onError: (err: Error) => {
          console.error("Milestone submission error:", err);
          toast.error(err.message || "Could not submit this milestone.");
          alert("Submission failed: " + (err.message || "Unknown error"));
        },
      },
    );
  }

  const status = submission?.status ?? "not_started";
  const isLink = /^https?:\/\//i.test(url);

  return (
    <div className="card-soft p-5 rounded-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="grid size-6 place-items-center rounded-full bg-accent text-xs font-semibold text-navy">
              {milestone.stage_number}
            </span>
            <h3 className="font-display font-semibold text-navy">{milestone.stage_name}</h3>
          </div>
          {milestone.required_output_description && (
            <p className="mt-2 text-sm text-muted-foreground whitespace-pre-line">
              {milestone.required_output_description.split("|||").pop()}
            </p>
          )}
        </div>
        <StatusPill status={status} />
      </div>

      {submission?.status === "needs_revision" && submission.mentor_notes && (
        <div className="mt-3 rounded-md bg-amber-50 p-3 text-sm text-amber-800">
          <b>Mentor feedback:</b> {submission.mentor_notes}
        </div>
      )}

      {status === "pending" ? (
        <div className="mt-4 rounded-md bg-blue-50/50 p-4 border border-blue-100 text-sm">
          <p className="text-blue-800 flex items-center gap-2 font-medium">
            <Clock className="size-4" /> Submitted and waiting for review
          </p>
          <p className="text-blue-700/80 mt-1">
            {mentorName
              ? `Your mentor, ${mentorName}, will review this submission and approve it so you can proceed to the next stage.`
              : "Your mentor will review this submission and approve it so you can proceed to the next stage."}
          </p>
        </div>
      ) : status !== "complete" ? (
        <div className="mt-4 space-y-3">
          {!isLink && (
            <DocumentUploadField
              label="Upload your submission"
              value={url || null}
              onChange={(path) => setUrl(path ?? "")}
              hint="Upload the document, deck or evidence for this stage - or paste a link below instead."
            />
          )}
          {(!url || isLink) && (
            <div className="flex flex-wrap items-end gap-2">
              <div className="min-w-60 flex-1">
                <Input
                  value={isLink ? url : ""}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="...or paste a link (Google Doc, Figma, repo...)"
                  className="rounded-sm"
                />
              </div>
            </div>
          )}
          <div className="flex justify-end pt-2">
            <Button
              size="sm"
              className="bg-navy text-navy-foreground hover:bg-navy/90 rounded-sm"
              onClick={handleSubmit}
              disabled={submitMilestone.isPending}
            >
              {submitMilestone.isPending ? "Submitting..." : submission ? "Resubmit" : "Submit"}
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function StatusPill({ status }: { status: string }) {
  if (status === "complete")
    return (
      <Pill tone="success" className="rounded-sm">
        <CheckCircle2 className="mr-1 size-3.5" /> Complete
      </Pill>
    );
  if (status === "pending")
    return (
      <Pill tone="warning" className="rounded-sm">
        <Circle className="mr-1 size-3.5" /> Under review
      </Pill>
    );
  if (status === "needs_revision")
    return (
      <Pill tone="danger" className="rounded-sm">
        <AlertCircle className="mr-1 size-3.5" /> Needs revision
      </Pill>
    );
  return <Pill className="rounded-sm">Not started</Pill>;
}
