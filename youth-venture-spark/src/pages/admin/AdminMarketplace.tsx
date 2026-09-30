import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import { Pill, EmptyHint, ReloadButton } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { supabase } from "@/lib/client";
import type { Venture, MarketplaceListing, ApprovalStatus } from "@/lib/rows";
import { ClipboardCheck } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useSetApproval } from "@/hooks/useAdmin";
import { toast } from "sonner";

const STATUS_TONE: Record<ApprovalStatus, "success" | "warning" | "danger" | "default"> = {
  approved: "success",
  pending: "warning",
  rejected: "danger",
  revision_requested: "default",
};

function StatusBadge({ status }: { status: string }) {
  const tone = STATUS_TONE[status as ApprovalStatus] ?? "default";
  return <Pill tone={tone}>{status.replace(/_/g, " ")}</Pill>;
}

function useAllVentures() {
  return useQuery({
    queryKey: ["admin", "ventures", "all"],
    queryFn: async (): Promise<Venture[]> => {
      const { data, error } = await supabase
        .from("ventures")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });
}

function useAllListings() {
  return useQuery({
    queryKey: ["admin", "marketplace_listings", "all"],
    queryFn: async (): Promise<
      (MarketplaceListing & { ventures: { business_name: string } | null })[]
    > => {
      const { data, error } = await supabase
        .from("marketplace_listings")
        .select("*, ventures(business_name)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as unknown as (MarketplaceListing & {
        ventures: { business_name: string } | null;
      })[];
    },
  });
}

export default function AdminMarketplace() {
  const { data: ventures, isLoading: venturesLoading } = useAllVentures();
  const { data: listings, isLoading: listingsLoading } = useAllListings();
  const setApproval = useSetApproval();

  const [activeTab, setActiveTab] = useState("ventures");
  const [selectedItem, setSelectedItem] = useState<any | null>(null);
  const [feedbackState, setFeedbackState] = useState<{
    action: "rejected" | "revision_requested";
    notes: string;
  } | null>(null);

  const pendingVentures = ventures?.filter((v) => v.approval_status === "pending").length ?? 0;
  const pendingListings = listings?.filter((l) => l.approval_status === "pending").length ?? 0;

  const handleDecide = async (
    status: "approved" | "rejected" | "revision_requested",
    notes?: string,
  ) => {
    if (!selectedItem) return;
    try {
      const type = selectedItem.business_name ? "venture" : "marketplace_listing";
      await setApproval.mutateAsync({ entityType: type, id: selectedItem.id, status });
      toast.success(`Marked as ${status}${notes ? " (feedback recorded)" : ""}`);
      setSelectedItem(null);
      setFeedbackState(null);
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const renderTable = (items: any[], type: "venture" | "listing", loading: boolean) => {
    if (loading) {
      return (
        <div className="p-6 space-y-3">
          <Skeleton className="h-6 w-full" />
          <Skeleton className="h-6 w-full" />
          <Skeleton className="h-6 w-full" />
        </div>
      );
    }
    if (!items || items.length === 0) {
      return <EmptyHint>No {type}s found.</EmptyHint>;
    }
    return (
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-4 py-3 text-left">{type === "venture" ? "Venture" : "Title"}</th>
              <th className="px-4 py-3 text-left">{type === "venture" ? "Sector" : "Venture"}</th>
              <th className="px-4 py-3 text-left">Submitted</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {items.map((item) => (
              <tr key={item.id} className="hover:bg-muted/30">
                <td className="px-4 py-3 font-medium text-navy">
                  {type === "venture" ? item.business_name : item.title}
                </td>
                <td className="px-4 py-3 text-navy">
                  {type === "venture" ? item.sector : item.ventures?.business_name}
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {new Date(item.created_at).toLocaleDateString()}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={item.approval_status} />
                </td>
                <td className="px-4 py-3 text-right">
                  <Button
                    size="sm"
                    variant="outline"
                    className="border-navy/20 text-navy font-bold tracking-wide hover:bg-navy hover:text-white transition-colors uppercase text-[10px]"
                    onClick={() => setSelectedItem(item)}
                  >
                    {item.approval_status === "pending" ? "Review" : "View"}
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <AppShell
      title="Admin · Marketplace"
      subtitle="Organize and review all ventures and listings directly."
      actions={
        <div className="flex items-center gap-2">
          <ReloadButton
            queryKeys={[
              ["admin", "ventures", "all"],
              ["admin", "marketplace_listings", "all"],
            ]}
            showLabel
          />
          <Link to="/admin/approvals">
            <Button
              size="sm"
              className="bg-navy text-navy-foreground hover:bg-navy/90 rounded-none uppercase font-bold text-xs tracking-wide"
            >
              <ClipboardCheck className="size-4 mr-2" /> Go to Approvals
            </Button>
          </Link>
        </div>
      }
    >
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="bg-surface/50 border border-border/50 p-1 rounded-none h-auto flex flex-wrap justify-start mb-6">
          <TabsTrigger
            value="ventures"
            className="rounded-none px-6 py-2.5 text-sm font-bold uppercase tracking-wider data-[state=active]:bg-navy data-[state=active]:text-white data-[state=active]:shadow-md transition-all"
          >
            Ventures{" "}
            {pendingVentures > 0 && (
              <span className="ml-2 bg-rose-500 text-white text-[10px] px-2 py-0.5 rounded-full">
                {pendingVentures}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger
            value="listings"
            className="rounded-none px-6 py-2.5 text-sm font-bold uppercase tracking-wider data-[state=active]:bg-navy data-[state=active]:text-white data-[state=active]:shadow-md transition-all"
          >
            Listings{" "}
            {pendingListings > 0 && (
              <span className="ml-2 bg-rose-500 text-white text-[10px] px-2 py-0.5 rounded-full">
                {pendingListings}
              </span>
            )}
          </TabsTrigger>
        </TabsList>

        <div className="card-soft overflow-x-auto">
          <TabsContent value="ventures" className="mt-0">
            {renderTable(ventures || [], "venture", venturesLoading)}
          </TabsContent>
          <TabsContent value="listings" className="mt-0">
            {renderTable(listings || [], "listing", listingsLoading)}
          </TabsContent>
        </div>
      </Tabs>

      {/* Review Dialog */}
      <Dialog
        open={!!selectedItem && !feedbackState}
        onOpenChange={(open) => !open && setSelectedItem(null)}
      >
        <DialogContent className="max-h-[85vh] overflow-y-auto max-w-3xl flex flex-col rounded-none">
          <DialogHeader className="shrink-0">
            <div className="flex items-center justify-between gap-4">
              <DialogTitle className="text-xl">
                Preview: {selectedItem?.business_name || selectedItem?.title}
              </DialogTitle>
              {selectedItem && (
                <Pill
                  tone={
                    selectedItem.approval_status === "approved"
                      ? "success"
                      : selectedItem.approval_status === "rejected"
                        ? "danger"
                        : "warning"
                  }
                >
                  {selectedItem.approval_status.replace(/_/g, " ")}
                </Pill>
              )}
            </div>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto min-h-[200px]">
            {selectedItem && (
              <dl className="mt-2 grid gap-5 border-t border-border pt-6 sm:grid-cols-2">
                {Object.entries(selectedItem)
                  .filter(
                    ([k]) =>
                      ![
                        "id",
                        "owner_id",
                        "created_at",
                        "updated_at",
                        "approval_status",
                        "venture_id",
                        "ventures",
                      ].includes(k),
                  )
                  .map(([key, value]) => {
                    if (value === null || value === "") return null;

                    if (
                      typeof value === "string" &&
                      (key.includes("logo") || key.includes("image")) &&
                      value.startsWith("http")
                    ) {
                      return (
                        <div key={key} className="sm:col-span-2">
                          <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">
                            {key.replace(/_/g, " ")}
                          </dt>
                          <dd>
                            <img
                              src={value}
                              alt={key}
                              className="h-24 w-auto object-contain rounded-md border border-border"
                            />
                          </dd>
                        </div>
                      );
                    }

                    const strVal =
                      typeof value === "object" ? JSON.stringify(value, null, 2) : String(value);
                    return (
                      <div
                        key={key}
                        className={
                          strVal.length > 100 || typeof value === "object" ? "sm:col-span-2" : ""
                        }
                      >
                        <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1">
                          {key.replace(/_/g, " ")}
                        </dt>
                        <dd className="whitespace-pre-wrap text-sm text-navy bg-muted/20 p-3 rounded-md border border-border/40">
                          {strVal}
                        </dd>
                      </div>
                    );
                  })}
              </dl>
            )}
          </div>

          <DialogFooter className="shrink-0 border-t border-border pt-4 sm:justify-between">
            <Button
              variant="outline"
              className="rounded-none uppercase font-bold text-xs"
              onClick={() => setSelectedItem(null)}
            >
              Close
            </Button>
            {selectedItem?.approval_status === "pending" && (
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="rounded-none uppercase font-bold text-xs border-red-600 text-red-600 hover:bg-red-50"
                  onClick={() => setFeedbackState({ action: "rejected", notes: "" })}
                >
                  Reject
                </Button>
                <Button
                  variant="outline"
                  className="rounded-none uppercase font-bold text-xs border-amber-600 text-amber-600 hover:bg-amber-50"
                  onClick={() => setFeedbackState({ action: "revision_requested", notes: "" })}
                >
                  Request Revision
                </Button>
                <Button
                  className="rounded-none uppercase font-bold text-xs bg-emerald-600 text-white hover:bg-emerald-700"
                  onClick={() => handleDecide("approved")}
                >
                  Approve
                </Button>
              </div>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Feedback Dialog for Reject/Revision */}
      <Dialog open={!!feedbackState} onOpenChange={(open) => !open && setFeedbackState(null)}>
        <DialogContent className="sm:max-w-md rounded-none">
          <DialogHeader>
            <DialogTitle>
              {feedbackState?.action === "rejected" ? "Reject Submission" : "Request Revision"}
            </DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <label className="text-sm font-medium text-navy">Provide feedback (optional)</label>
            <p className="text-xs text-muted-foreground mb-3">
              This will be included in the notification sent to the user.
            </p>
            <Textarea
              value={feedbackState?.notes || ""}
              onChange={(e) => setFeedbackState({ ...feedbackState!, notes: e.target.value })}
              placeholder="Explain what needs to be changed..."
              rows={4}
              className="w-full rounded-none"
            />
          </div>
          <DialogFooter>
            <Button
              variant="ghost"
              onClick={() => setFeedbackState(null)}
              className="rounded-none uppercase font-bold text-xs"
            >
              Cancel
            </Button>
            <Button
              variant={feedbackState?.action === "rejected" ? "destructive" : "default"}
              onClick={() => handleDecide(feedbackState!.action, feedbackState!.notes)}
              className="rounded-none uppercase font-bold text-xs"
            >
              {feedbackState?.action === "rejected" ? "Confirm Rejection" : "Send Feedback"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
