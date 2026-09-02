import { useState } from "react";
import { Pill } from "@/components/shared";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useEmailRequests, useDecideEmailChange, type EmailChangeRequest } from "@/hooks/useAdmin";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckCircle2, XCircle } from "lucide-react";

export function EmailRequestsView() {
  const { data: requests = [], isLoading } = useEmailRequests();
  const decide = useDecideEmailChange();
  const [selectedReq, setSelectedReq] = useState<EmailChangeRequest | null>(null);
  const [decision, setDecision] = useState<"approve" | "reject" | null>(null);
  const [reason, setReason] = useState("");

  const pending = requests.filter((r) => r.status === "pending");
  const processed = requests.filter((r) => r.status !== "pending");

  const submitDecision = async () => {
    if (!selectedReq || !decision) return;
    if (!reason.trim()) {
      toast.error("Please provide a reason for this decision.");
      return;
    }

    try {
      await decide.mutateAsync({
        id: selectedReq.id,
        approved: decision === "approve",
        reason: reason.trim(),
      });
      toast.success(`Request ${decision === "approve" ? "approved" : "rejected"} successfully.`);
      setSelectedReq(null);
      setDecision(null);
      setReason("");
    } catch (err) {
      toast.error("Failed to process request", { description: (err as Error).message });
    }
  };

  if (isLoading) {
    return (
      <div className="p-4 space-y-4">
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-16 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-8 p-4">
      <div>
        <h3 className="font-display font-semibold text-navy text-lg mb-4">Pending Requests</h3>
        {pending.length === 0 ? (
          <div className="text-muted-foreground text-sm py-4">
            No pending email change requests.
          </div>
        ) : (
          <div className="grid gap-3">
            {pending.map((r) => (
              <div
                key={r.id}
                className="card-soft p-4 flex flex-col md:flex-row gap-4 items-start md:items-center justify-between border-l-4 border-gold"
              >
                <div>
                  <div className="font-semibold text-navy">{r.user.full_name}</div>
                  <div className="text-sm text-muted-foreground mt-1">
                    Current: <span className="text-navy">{r.user.current_email}</span>
                  </div>
                  <div className="text-sm font-medium mt-1">
                    Requested: <span className="text-blue-600">{r.requested_email}</span>
                  </div>
                  <div className="text-xs text-muted-foreground mt-2 uppercase tracking-wide">
                    {formatDistanceToNow(new Date(r.created_at), { addSuffix: true })}
                  </div>
                </div>
                <div className="flex gap-2 w-full md:w-auto">
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1 md:flex-none border-red-200 text-red-600 hover:bg-red-50"
                    onClick={() => {
                      setSelectedReq(r);
                      setDecision("reject");
                    }}
                  >
                    <XCircle className="w-4 h-4 mr-2" /> Reject
                  </Button>
                  <Button
                    size="sm"
                    className="flex-1 md:flex-none bg-emerald-600 text-white hover:bg-emerald-700"
                    onClick={() => {
                      setSelectedReq(r);
                      setDecision("approve");
                    }}
                  >
                    <CheckCircle2 className="w-4 h-4 mr-2" /> Approve
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div>
        <h3 className="font-display font-semibold text-navy text-lg mb-4">Processed History</h3>
        {processed.length === 0 ? (
          <div className="text-muted-foreground text-sm py-4">No processed requests yet.</div>
        ) : (
          <div className="grid gap-3 opacity-70">
            {processed.map((r) => (
              <div
                key={r.id}
                className="card-soft p-4 flex flex-col md:flex-row gap-4 items-start md:items-center justify-between"
              >
                <div>
                  <div className="font-semibold text-navy">{r.user.full_name}</div>
                  <div className="text-sm mt-1">
                    Requested: <span className="font-medium">{r.requested_email}</span>
                  </div>
                  {r.admin_reason && (
                    <div className="text-xs text-muted-foreground mt-2 italic border-l-2 pl-2">
                      "{r.admin_reason}"
                    </div>
                  )}
                </div>
                <div>
                  <Pill tone={r.status === "approved" ? "success" : "danger"}>{r.status}</Pill>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Dialog open={!!selectedReq} onOpenChange={(open) => !open && setSelectedReq(null)}>
        <DialogContent className="rounded-none border-2 border-navy">
          <DialogHeader>
            <DialogTitle className="text-navy font-display uppercase tracking-wider font-bold">
              {decision === "approve" ? "Approve Email Change" : "Reject Email Change"}
            </DialogTitle>
            <DialogDescription>
              {decision === "approve"
                ? `You are about to change ${selectedReq?.user.full_name}'s email to ${selectedReq?.requested_email}.`
                : `You are rejecting the email change request for ${selectedReq?.user.full_name}.`}
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Textarea
              placeholder="Provide a required reason (visible to the user)..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="rounded-none focus:ring-navy focus:border-navy min-h-24"
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              className="rounded-none"
              onClick={() => setSelectedReq(null)}
              disabled={decide.isPending}
            >
              Cancel
            </Button>
            <Button
              className={`rounded-none font-bold uppercase tracking-wide ${decision === "approve" ? "bg-emerald-600 hover:bg-emerald-700" : "bg-red-600 hover:bg-red-700"} text-white`}
              onClick={submitDecision}
              disabled={decide.isPending}
            >
              {decide.isPending ? "Processing..." : `Confirm ${decision}`}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
