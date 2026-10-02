import { useState } from "react";
import { useGroups } from "@/hooks/useGroups";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckCircle, Search } from "lucide-react";

export function AdminApprovalsTab() {
  const { getPendingApprovals, approveMember } = useGroups();
  const { data: pending, isLoading } = getPendingApprovals;
  const [searchQuery, setSearchQuery] = useState("");

  const filteredPending = pending?.filter((p: any) => 
    !searchQuery || 
    p.profiles?.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
    p.profiles?.email?.toLowerCase().includes(searchQuery.toLowerCase()) || 
    p.groups?.name?.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  const handleApprove = (id: string) => {
    approveMember.mutate(id);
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
                  <tr key={p.id} className="hover:bg-muted/30 transition-colors border-b border-border/50">
                    <td className="px-4 py-4">
                      <div className="font-medium text-navy">{p.profiles?.full_name || "Unknown User"}</div>
                      <div className="text-xs text-muted-foreground">{p.profiles?.email}</div>
                    </td>
                    <td className="px-4 py-4">
                      <span className="inline-flex items-center rounded-full border border-border px-2.5 py-0.5 text-xs font-semibold text-foreground transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2">
                        {p.groups?.name}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      {new Date(p.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-4 text-right">
                      <Button
                        size="sm"
                        className="bg-emerald-600 hover:bg-emerald-700 text-white"
                        onClick={() => handleApprove(p.id)}
                        disabled={approveMember.isPending}
                      >
                        <CheckCircle className="size-4 mr-1" />
                        Approve
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
