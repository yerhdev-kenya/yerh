import { useState } from "react";
import { useGroups } from "@/hooks/useGroups";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckCircle, Search } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";

export function AdminApprovalsTab() {
  const { getPendingApprovals, approveMember, rejectMember } = useGroups();
  const { data: pending, isLoading, error } = getPendingApprovals;
  const [searchQuery, setSearchQuery] = useState("");
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectingMember, setRejectingMember] = useState<any>(null);
  const [rejectReason, setRejectReason] = useState("Does not meet group requirements at this time");
  const [customMessage, setCustomMessage] = useState("");

  console.log(
    "AdminApprovalsTab rendered. Pending Data:",
    pending,
    "Loading:",
    isLoading,
    "Error:",
    error,
  );

  const filteredPending =
    pending?.filter(
      (p: any) =>
        !searchQuery ||
        p.profiles?.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.profiles?.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.groups?.name?.toLowerCase().includes(searchQuery.toLowerCase()),
    ) || [];

    const handleApprove = (p: any) => {
    approveMember.mutate({
      id: p.id,
      userId: p.user_id,
      email: p.profiles?.email || p.applicant_email,
      applicantName: p.profiles?.full_name || p.applicant_name || 'Applicant',
      groupName: p.groups?.name || p.group_name || 'Group'
    });
  };

  const handleRejectClick = (p: any) => {
    setRejectingMember(p);
    setRejectModalOpen(true);
  };

  const confirmReject = async () => {
    if (!rejectingMember) return;
    await rejectMember.mutateAsync({
      id: rejectingMember.id,
      userId: rejectingMember.user_id,
      email: rejectingMember.profiles?.email || rejectingMember.applicant_email,
      applicantName:
        rejectingMember.profiles?.full_name || rejectingMember.applicant_name || "Applicant",
      groupName: rejectingMember.groups?.name || rejectingMember.group_name || "Group",
      reason: rejectReason,
      customMessage: customMessage,
    });
    setRejectModalOpen(false);
    setRejectingMember(null);
    setCustomMessage("");
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-navy">Pending Approvals</h2>
        <div className="relative w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            placeholder="Search approvals..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      {isLoading ? (
        <Skeleton className="h-64 w-full" />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-4 py-3 text-left">User</th>
                <th className="px-4 py-3 text-left">Group</th>
                <th className="px-4 py-3 text-left">Applied Date</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredPending.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">
                    No pending applications.
                  </td>
                </tr>
              ) : (
                filteredPending.map((p: any) => (
                  <tr
                    key={p.id}
                    className="hover:bg-muted/30 transition-colors border-b border-border/50"
                  >
                    <td className="px-4 py-4">
                      <div className="font-medium text-navy">
                        {p.profiles?.full_name || "Unknown User"}
                      </div>
                      <div className="text-xs text-muted-foreground">{p.profiles?.email}</div>
                    </td>
                    <td className="px-4 py-4">
                      <span className="inline-flex items-center rounded-full border border-border px-2.5 py-0.5 text-xs font-semibold text-foreground transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2">
                        {p.groups?.name}
                      </span>
                    </td>
                    <td className="px-4 py-4">{new Date(p.created_at).toLocaleDateString()}</td>
                    <td className="px-4 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-rose-600 hover:text-rose-700 hover:bg-rose-50"
                          onClick={() => handleRejectClick(p)}
                          disabled={rejectMember.isPending || approveMember.isPending}
                        >
                          Reject
                        </Button>
                        <Button
                          size="sm"
                          className="bg-emerald-600 hover:bg-emerald-700 text-white"
                          onClick={() => handleApprove(p)}
                          disabled={approveMember.isPending || rejectMember.isPending}
                        >
                          <CheckCircle className="size-4 mr-1" />
                          Approve
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      <Dialog open={rejectModalOpen} onOpenChange={setRejectModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Application</DialogTitle>
            <DialogDescription>
              An automated email will be sent to the applicant explaining why their application was
              rejected.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Reason for Rejection</label>
              <select
                className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
              >
                <option value="Does not meet group requirements at this time">
                  Does not meet group requirements
                </option>
                <option value="Group capacity has been reached">Group capacity reached</option>
                <option value="Incomplete profile or missing information">
                  Incomplete profile
                </option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Personalized Message (Optional)</label>
              <Textarea
                placeholder="Add any additional details or feedback for the applicant..."
                value={customMessage}
                onChange={(e) => setCustomMessage(e.target.value)}
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmReject} disabled={rejectMember.isPending}>
              {rejectMember.isPending ? "Rejecting..." : "Reject & Notify Applicant"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
