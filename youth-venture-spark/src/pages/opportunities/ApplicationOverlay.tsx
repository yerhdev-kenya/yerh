import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
import { Label } from "@/components/ui/label";
import { DynamicActionButton } from "@/components/shared";
import { CheckCircle2, FileText, Building2 } from "lucide-react";
import { toast } from "sonner";
import { useMyVentures } from "@/hooks/useMarketplace";
import { useApplyToOpportunity } from "@/hooks/useComplementors";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import type { ComplementorProfile, Opportunity } from "@/lib/rows";

type OpportunityWithComplementor = Opportunity & { complementor_profiles: ComplementorProfile };

export function ApplicationOverlay({
  opportunity,
  open,
  onOpenChange,
}: {
  opportunity: OpportunityWithComplementor | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [status, setStatus] = useState<"idle" | "success">("idle");
  const [ventureId, setVentureId] = useState<string>("");

  const { data: ventures, isLoading: venturesLoading } = useMyVentures();
  const applyToOpportunity = useApplyToOpportunity();
  const requireAuth = useRequireAuth();

  useEffect(() => {
    if (open && ventures && ventures.length > 0 && !ventureId) {
      setVentureId(ventures[0].id);
    }
  }, [open, ventures, ventureId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!opportunity || !ventureId) return;
    if (!requireAuth(`/opportunities?apply=${opportunity.id}`)) return;
    applyToOpportunity.mutate(
      { opportunityId: opportunity.id, ventureId },
      {
        onSuccess: () => {
          toast.success("Application submitted.");
          setStatus("success");
        },
        onError: (err) => {
          const message = err instanceof Error ? err.message : "Could not submit your application.";
          toast.error(
            message.toLowerCase().includes("duplicate")
              ? "You've already applied to this opportunity with this venture."
              : message,
          );
        },
      },
    );
  };

  const handleClose = (newOpen: boolean) => {
    if (!newOpen) {
      setTimeout(() => {
        setStatus("idle");
        setVentureId("");
      }, 300); // Reset state after close animation
    }
    onOpenChange(newOpen);
  };

  if (!opportunity) return null;

  const hasVentures = !venturesLoading && (ventures?.length ?? 0) > 0;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-137.5 p-0 overflow-hidden bg-surface border-border">
        {status === "success" ? (
          <div className="p-10 text-center flex flex-col items-center">
            <div className="grid size-16 place-items-center rounded-full bg-emerald-100 text-emerald-600 mb-6">
              <CheckCircle2 className="size-8" />
            </div>
            <DialogTitle className="font-display text-2xl font-bold text-navy">
              Application Submitted
            </DialogTitle>
            <DialogDescription className="mt-2 text-muted-foreground text-base">
              Your application for{" "}
              <span className="font-semibold text-navy">{opportunity.title}</span> has been sent to{" "}
              {opportunity.complementor_profiles?.organization_name ?? "the provider"}.
            </DialogDescription>
            <DynamicActionButton className="mt-8 w-full" onClick={() => handleClose(false)}>
              Back to Opportunities
            </DynamicActionButton>
          </div>
        ) : (
          <>
            <div className="px-6 py-5 border-b border-border bg-background">
              <DialogHeader>
                <div className="flex items-center gap-2 mb-2">
                  <span className="bg-gold/15 text-gold text-xs font-semibold px-2 py-0.5 rounded-full uppercase tracking-wider">
                    {opportunity.opportunity_type.replace(/_/g, " ")}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    Deadline: {new Date(opportunity.deadline).toLocaleDateString()}
                  </span>
                </div>
                <DialogTitle className="font-display text-xl text-navy">
                  Apply for {opportunity.title}
                </DialogTitle>
                <DialogDescription>
                  Submitting to{" "}
                  {opportunity.complementor_profiles?.organization_name ?? "this provider"}.
                </DialogDescription>
              </DialogHeader>
            </div>

            <form onSubmit={handleSubmit} className="px-6 py-6 space-y-6">
              {venturesLoading && (
                <p className="text-sm text-muted-foreground">Loading your ventures...</p>
              )}

              {!venturesLoading && !hasVentures && (
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex gap-3 items-start">
                  <Building2 className="size-5 text-amber-600 shrink-0 mt-0.5" />
                  <div className="text-sm text-amber-900/90 leading-relaxed">
                    You need a venture on YERH before you can apply.{" "}
                    <Link
                      to="/dashboard/marketplace"
                      className="font-semibold underline hover:text-amber-950"
                    >
                      Create your venture first
                    </Link>
                    , then come back to apply.
                  </div>
                </div>
              )}

              {hasVentures && (
                <div className="grid gap-2">
                  <Label htmlFor="ventureId">Applying with venture</Label>
                  <Select value={ventureId} onValueChange={setVentureId}>
                    <SelectTrigger id="ventureId">
                      <SelectValue placeholder="Select a venture" />
                    </SelectTrigger>
                    <SelectContent>
                      {ventures!.map((v) => (
                        <SelectItem key={v.id} value={v.id}>
                          {v.business_name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="bg-blue-50/50 p-4 rounded-lg flex gap-3 items-start border border-blue-100">
                <FileText className="size-5 text-blue-600 shrink-0 mt-0.5" />
                <p className="text-xs text-blue-900/80 leading-relaxed">
                  By submitting this application, your selected venture's public profile will be
                  shared with the opportunity provider.
                </p>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <DynamicActionButton
                  type="button"
                  variant="outline"
                  onClick={() => handleClose(false)}
                  disabled={applyToOpportunity.isPending}
                >
                  Cancel
                </DynamicActionButton>
                <DynamicActionButton
                  type="submit"
                  loading={applyToOpportunity.isPending}
                  disabled={applyToOpportunity.isPending || !hasVentures || !ventureId}
                >
                  Submit Application
                </DynamicActionButton>
              </div>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
