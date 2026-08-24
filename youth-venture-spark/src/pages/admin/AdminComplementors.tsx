import { useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Pill, EmptyHint, SectionTitle } from "@/components/shared";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/client";
import { useOpportunityApplications, useToggleOpportunityFeatured } from "@/hooks/useComplementors";
import type { ComplementorProfile, Opportunity } from "@/lib/rows";
import { Star } from "lucide-react";
import { toast } from "sonner";

function useAllComplementors() {
  return useQuery({
    queryKey: ["admin", "complementor_profiles"],
    queryFn: async (): Promise<ComplementorProfile[]> => {
      const { data, error } = await supabase
        .from("complementor_profiles")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });
}

function useAllOpportunities() {
  return useQuery({
    queryKey: ["admin", "opportunities"],
    queryFn: async (): Promise<
      (Opportunity & { complementor_profiles: ComplementorProfile })[]
    > => {
      const { data, error } = await supabase
        .from("opportunities")
        .select("*, complementor_profiles(*)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as unknown as (Opportunity & { complementor_profiles: ComplementorProfile })[];
    },
  });
}

export default function AdminComplementors() {
  const { data: complementors = [], isLoading: complementorsLoading } = useAllComplementors();
  const { data: opportunities = [], isLoading: opportunitiesLoading } = useAllOpportunities();
  const [expanded, setExpanded] = useState<string | null>(null);
  const { data: applications = [] } = useOpportunityApplications(expanded ?? undefined);
  const toggleFeatured = useToggleOpportunityFeatured();

  const handleToggleFeatured = (o: Opportunity) => {
    toggleFeatured.mutate(
      { id: o.id, featured: !o.is_featured },
      {
        onSuccess: () =>
          toast.success(o.is_featured ? "Removed from featured." : "Marked as featured."),
        onError: (err) =>
          toast.error(err instanceof Error ? err.message : "Could not update this."),
      },
    );
  };

  return (
    <AppShell
      title="Admin · Complementors"
      subtitle="Investors, funders and support organizations, and the opportunities they publish. Approve from the Approvals queue."
    >
      <section>
        <SectionTitle title="Complementor organizations" />
        {complementorsLoading ? (
          <Skeleton className="h-40 rounded-xl" />
        ) : complementors.length === 0 ? (
          <EmptyHint>No complementor profiles submitted yet.</EmptyHint>
        ) : (
          <div className="card-soft overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 text-left">Organization</th>
                  <th className="px-4 py-3 text-left">Investor / Partner</th>
                  <th className="px-4 py-3 text-left">Type</th>
                  <th className="px-4 py-3 text-left">Sector focus</th>
                  <th className="px-4 py-3 text-left">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {complementors.map((c) => (
                  <tr key={c.id} className="hover:bg-muted/30">
                    <td className="px-4 py-3 font-medium text-navy">{c.organization_name}</td>
                    <td className="px-4 py-3">
                      {c.complementor_type ? (
                        <Pill tone="gold">
                          {c.complementor_type === "investor" ? "Investor" : "Partner"}
                        </Pill>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{c.org_type}</td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {(c.sector_focus ?? []).join(", ")}
                    </td>
                    <td className="px-4 py-3">
                      <Pill
                        tone={
                          c.approval_status === "approved"
                            ? "success"
                            : c.approval_status === "rejected"
                              ? "danger"
                              : "warning"
                        }
                      >
                        {c.approval_status}
                      </Pill>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="mt-10">
        <SectionTitle
          title="Opportunities & outcomes"
          subtitle="Expand a row to see who applied."
        />
        {opportunitiesLoading ? (
          <Skeleton className="h-40 rounded-xl" />
        ) : opportunities.length === 0 ? (
          <EmptyHint>No opportunities published yet.</EmptyHint>
        ) : (
          <div className="space-y-2">
            {opportunities.map((o) => (
              <div key={o.id} className="card-soft p-4">
                <div className="flex w-full items-center justify-between gap-2">
                  <button
                    className="flex flex-1 items-center justify-between text-left"
                    onClick={() => setExpanded(expanded === o.id ? null : o.id)}
                  >
                    <div>
                      <div className="font-medium text-navy">{o.title}</div>
                      <div className="text-xs text-muted-foreground">
                        {o.complementor_profiles.organization_name} ·{" "}
                        {o.opportunity_type.replace(/_/g, " ")} · deadline{" "}
                        {new Date(o.deadline).toLocaleDateString()}
                      </div>
                    </div>
                    <Pill
                      tone={
                        o.approval_status === "approved"
                          ? "success"
                          : o.approval_status === "rejected"
                            ? "danger"
                            : "warning"
                      }
                    >
                      {o.approval_status}
                    </Pill>
                  </button>
                  <button
                    onClick={() => handleToggleFeatured(o)}
                    disabled={toggleFeatured.isPending}
                    title={o.is_featured ? "Remove from featured" : "Mark as featured"}
                    className={`shrink-0 rounded-lg p-2 transition-colors hover:bg-gold/10 ${o.is_featured ? "text-gold" : "text-muted-foreground"}`}
                  >
                    <Star className={`size-4 ${o.is_featured ? "fill-gold" : ""}`} />
                  </button>
                </div>
                {expanded === o.id && (
                  <div className="mt-3 border-t border-border pt-3">
                    {applications.length === 0 ? (
                      <p className="text-xs text-muted-foreground">No applications yet.</p>
                    ) : (
                      <ul className="space-y-1.5 text-sm">
                        {applications.map((a) => (
                          <li key={a.id} className="flex items-center justify-between">
                            <span className="text-navy">{a.ventures?.business_name ?? "—"}</span>
                            <div className="flex items-center gap-2">
                              {a.contact_shared_at && (
                                <Pill tone="navy" title="Contact details shared by the applicant">
                                  contact shared
                                </Pill>
                              )}
                              <Pill
                                tone={
                                  a.status === "awarded"
                                    ? "success"
                                    : a.status === "rejected"
                                      ? "danger"
                                      : "gold"
                                }
                              >
                                {a.status.replace(/_/g, " ")}
                              </Pill>
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </AppShell>
  );
}
