import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import { Pill, SectionTitle, EmptyHint } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { supabase } from "@/lib/client";
import type { Venture, MarketplaceListing, ApprovalStatus } from "@/lib/rows";
import { ClipboardCheck } from "lucide-react";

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

  const pendingVentures = ventures?.filter((v) => v.approval_status === "pending").length ?? 0;
  const pendingListings = listings?.filter((l) => l.approval_status === "pending").length ?? 0;

  return (
    <AppShell
      title="Admin · Marketplace"
      subtitle="Read-only browser of all ventures and listings, regardless of status."
      actions={
        <Link to="/admin/approvals">
          <Button size="sm" className="bg-navy text-navy-foreground hover:bg-navy/90">
            <ClipboardCheck className="size-4" /> Go to Approvals
          </Button>
        </Link>
      }
    >
      <SectionTitle
        title={`Ventures (${ventures?.length ?? 0})`}
        subtitle={pendingVentures > 0 ? `${pendingVentures} awaiting review` : undefined}
      />
      <div className="card-soft overflow-x-auto">
        {venturesLoading ? (
          <div className="p-6 space-y-3">
            <Skeleton className="h-6 w-full" />
            <Skeleton className="h-6 w-full" />
            <Skeleton className="h-6 w-full" />
          </div>
        ) : ventures && ventures.length > 0 ? (
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-4 py-3 text-left">Venture</th>
                <th className="px-4 py-3 text-left">Sector</th>
                <th className="px-4 py-3 text-left">Stage</th>
                <th className="px-4 py-3 text-left">Submitted</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {ventures.map((v) => (
                <tr key={v.id} className="hover:bg-muted/30">
                  <td className="px-4 py-3 font-medium text-navy">{v.business_name}</td>
                  <td className="px-4 py-3 text-navy">{v.sector}</td>
                  <td className="px-4 py-3 text-navy">{v.stage}</td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {new Date(v.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={v.approval_status} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    {v.approval_status === "pending" && (
                      <Link to={`/admin/approvals?type=venture&id=${v.id}`}>
                        <Button size="sm" variant="ghost">
                          Review
                        </Button>
                      </Link>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="p-6">
            <EmptyHint>No ventures have been submitted yet.</EmptyHint>
          </div>
        )}
      </div>

      <div className="mt-10">
        <SectionTitle
          title={`Listings (${listings?.length ?? 0})`}
          subtitle={pendingListings > 0 ? `${pendingListings} awaiting review` : undefined}
        />
        <div className="card-soft overflow-x-auto">
          {listingsLoading ? (
            <div className="p-6 space-y-3">
              <Skeleton className="h-6 w-full" />
              <Skeleton className="h-6 w-full" />
              <Skeleton className="h-6 w-full" />
            </div>
          ) : listings && listings.length > 0 ? (
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 text-left">Listing</th>
                  <th className="px-4 py-3 text-left">Venture</th>
                  <th className="px-4 py-3 text-left">Category</th>
                  <th className="px-4 py-3 text-left">Views / Clicks</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {listings.map((l) => (
                  <tr key={l.id} className="hover:bg-muted/30">
                    <td className="px-4 py-3 font-medium text-navy">{l.title}</td>
                    <td className="px-4 py-3 text-navy">{l.ventures?.business_name ?? "—"}</td>
                    <td className="px-4 py-3">
                      <Pill>{l.category}</Pill>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {l.views_count} / {l.clicks_count}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={l.approval_status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      {l.approval_status === "pending" && (
                        <Link to={`/admin/approvals?type=listing&id=${l.id}`}>
                          <Button size="sm" variant="ghost">
                            Review
                          </Button>
                        </Link>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="p-6">
              <EmptyHint>No marketplace listings have been submitted yet.</EmptyHint>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
