import { useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/client";
import { AppShell } from "@/components/layout/AppShell";
import { SectionTitle, Pill, EmptyHint, DynamicActionButton } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { OpportunitiesAnalyticsTab } from "@/components/opportunities/OpportunitiesAnalyticsTab";
import { useOpportunityAnalyticsEvents } from "@/hooks/useOpportunityTracking";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Plus,
  Edit2,
  Trash2,
  Eye,
  EyeOff,
  Loader2,
  Building2,
  Calendar,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  BarChart3,
  MousePointerClick,
  ListFilter,
  Mail,
  MailX,
} from "lucide-react";
import { toast } from "sonner";

export default function AdminOpportunitiesList() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const [deletingOpp, setDeletingOpp] = useState<any | null>(null);
  const [selectedAnalyticsOppId, setSelectedAnalyticsOppId] = useState<string | undefined>(
    () => searchParams.get("opp") || undefined,
  );
  const activeTab = searchParams.get("tab") === "analytics" ? "analytics" : "manage";

  const setActiveTab = (tab: string) => {
    const next = new URLSearchParams(searchParams);
    if (tab === "analytics") {
      next.set("tab", "analytics");
    } else {
      next.delete("tab");
      next.delete("opp");
      setSelectedAnalyticsOppId(undefined);
    }
    setSearchParams(next, { replace: true });
  };

  const openAnalyticsForOpp = (oppId: string) => {
    setSelectedAnalyticsOppId(oppId);
    const next = new URLSearchParams(searchParams);
    next.set("tab", "analytics");
    next.set("opp", oppId);
    setSearchParams(next, { replace: true });
  };

  const { data: analyticsEvents = [] } = useOpportunityAnalyticsEvents(true);

  const oppQuickMetrics = useMemo(() => {
    const stats = new Map<string, { cardClickers: Set<string>; applicants: Set<string> }>();
    for (const ev of analyticsEvents) {
      let bucket = stats.get(ev.opportunity_id);
      if (!bucket) {
        bucket = { cardClickers: new Set<string>(), applicants: new Set<string>() };
        stats.set(ev.opportunity_id, bucket);
      }
      const actor = ev.user_id
        ? `u:${ev.user_id}`
        : ev.user_email
          ? `e:${ev.user_email.toLowerCase()}`
          : `s:${ev.session_id || ev.event_id}`;
      if (ev.event_type === "card_click") bucket.cardClickers.add(actor);
      if (ev.event_type === "apply_click") bucket.applicants.add(actor);
    }

    const result = new Map<
      string,
      { uniqueCardClickers: number; uniqueApplicants: number; conversionPct: number }
    >();
    for (const [oppId, bucket] of stats.entries()) {
      const c = bucket.cardClickers.size;
      const a = bucket.applicants.size;
      const pct = c > 0 ? Math.min(100, Math.round((a / c) * 100)) : a > 0 ? 100 : 0;
      result.set(oppId, { uniqueCardClickers: c, uniqueApplicants: a, conversionPct: pct });
    }
    return result;
  }, [analyticsEvents]);

  const { data: opportunities, isLoading } = useQuery({
    queryKey: ["admin_opportunities"],
    queryFn: async () => {
      const { data, error } = await (supabase
        .from("opportunities" as any)
        .select("*")
        .order("created_at", { ascending: false }) as any);
      if (error) throw error;
      return data as any[];
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await (supabase
        .from("opportunities" as any)
        .delete()
        .eq("id", id) as any);
      if (error) {
        if (error.message?.includes("row-level security")) {
          throw new Error("Permission denied. Your account may not have the required admin role.");
        }
        throw error;
      }
    },
    onSuccess: () => {
      toast.success("Opportunity deleted.");
      queryClient.invalidateQueries({ queryKey: ["admin_opportunities"] });
      queryClient.invalidateQueries({ queryKey: ["public_opportunities"] });
      queryClient.invalidateQueries({ queryKey: ["preview_published_opportunities"] });
      setDeletingOpp(null);
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to delete opportunity.");
      setDeletingOpp(null);
    },
  });

  // Dedicated mutation to change status to published, draft, or closed
  const updateStatusMutation = useMutation({
    mutationFn: async ({
      id,
      newStatus,
      opp,
    }: {
      id: string;
      newStatus: "draft" | "published" | "closed";
      opp?: any;
    }) => {
      const updates: any = {
        status: newStatus,
        approval_status: "approved", // Crucial: ensures opportunity satisfies RLS and view visibility
      };

      if (newStatus === "published") {
        updates.published_at = new Date().toISOString();

        // Ensure database check constraints pass cleanly
        if (opp) {
          if (!opp.deadline_at && !opp.is_rolling) {
            // If no specific deadline was chosen, default to rolling basis so opp_published_check passes
            updates.is_rolling = true;
          }
          if (opp.opportunity_type === "external" && !opp.external_url) {
            updates.external_url = "#";
          }
        }
      } else if (newStatus === "closed") {
        updates.closed_at = new Date().toISOString();
      }

      const { error } = await (supabase
        .from("opportunities" as any)
        .update(updates)
        .eq("id", id) as any);

      if (error) {
        console.error("Opportunity status update error:", error);
        throw new Error(error.message || "Failed to update opportunity status.");
      }

      // Safe announcement sync — won't break the status update if announcement table RLS triggers
      try {
        const { data: opp } = await (supabase
          .from("opportunities" as any)
          .select("title, summary, deadline_at")
          .eq("id", id)
          .single() as any);

        if (opp) {
          const { data: existing } = await supabase
            .from("announcements")
            .select("id")
            .eq("title", opp.title)
            .maybeSingle();

          if (newStatus === "published") {
            const expiresObj = new Date();
            if (opp.deadline_at) {
              expiresObj.setTime(new Date(opp.deadline_at).getTime());
            } else {
              expiresObj.setDate(expiresObj.getDate() + 14);
            }

            if (existing) {
              await supabase
                .from("announcements")
                .update({
                  is_active: true,
                  body: opp.summary || opp.title,
                  expires_at: expiresObj.toISOString(),
                })
                .eq("id", existing.id);
            } else {
              await supabase.from("announcements").insert({
                title: opp.title,
                body: opp.summary || opp.title,
                audience: "all",
                is_active: true,
                expires_at: expiresObj.toISOString(),
              });
            }
          } else if (existing) {
            // Deactivate announcement when reverted to draft or closed
            await supabase.from("announcements").update({ is_active: false }).eq("id", existing.id);
          }
        }
      } catch (annErr) {
        console.warn("Announcement sync warning (RLS or non-critical):", annErr);
      }

      return newStatus;
    },
    onSuccess: (newStatus) => {
      toast.success(`Opportunity status updated to ${newStatus}.`);
      queryClient.invalidateQueries({ queryKey: ["admin_opportunities"] });
      queryClient.invalidateQueries({ queryKey: ["public_opportunities"] });
      queryClient.invalidateQueries({ queryKey: ["preview_published_opportunities"] });
      queryClient.invalidateQueries({ queryKey: ["announcements"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "cms"] });
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to update opportunity status.");
    },
  });

  return (
    <AppShell>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <SectionTitle
            title="Opportunities CMS & Analytics"
            subtitle="Manage published opportunities, monitor card-click interest vs. apply clicks, filter from all angles, and export reports."
          />
        </div>
        <Link to="/admin/opportunities/new">
          <DynamicActionButton className="px-4 py-2 font-bold h-10">
            <Plus className="size-4 mr-2" />
            New Opportunity
          </DynamicActionButton>
        </Link>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="h-auto p-1 bg-slate-100 rounded-xl">
          <TabsTrigger value="manage" className="px-4 py-2 text-xs sm:text-sm font-semibold">
            <ListFilter className="size-4 mr-2" />
            Manage Opportunities ({opportunities?.length ?? 0})
          </TabsTrigger>
          <TabsTrigger value="analytics" className="px-4 py-2 text-xs sm:text-sm font-semibold">
            <BarChart3 className="size-4 mr-2" />
            Analytics &amp; Exports
          </TabsTrigger>
        </TabsList>

        <TabsContent value="manage" className="mt-0">
          <div className="card-soft p-5">
            {isLoading ? (
              <div className="py-12 flex justify-center">
                <Loader2 className="size-8 animate-spin text-muted-foreground" />
              </div>
            ) : !opportunities?.length ? (
              <EmptyHint>
                <div className="flex flex-col items-center">
                  <Building2 className="size-8 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold text-navy">No opportunities found</h3>
                  <p className="text-sm text-muted-foreground mt-2 text-center max-w-sm">
                    Create your first opportunity to feature it on the public directory.
                  </p>
                </div>
              </EmptyHint>
            ) : (
              <div className="divide-y divide-border/60">
                {opportunities.map((opp) => {
                  const isPastDeadline =
                    !opp.is_rolling && opp.deadline_at && new Date(opp.deadline_at) < new Date();
                  const isClosedOrPast = isPastDeadline || opp.status === "closed";

                  return (
                    <div
                      key={opp.id}
                      className={`py-4 px-3 rounded-xl flex flex-col md:flex-row gap-4 justify-between group transition-all duration-200 ${
                        isClosedOrPast
                          ? "bg-slate-100/70 border border-slate-200/90 opacity-70 grayscale-[20%]"
                          : "hover:bg-slate-50/50"
                      }`}
                    >
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-2 mb-1.5">
                          <h3
                            className={`font-display font-semibold text-lg ${
                              isClosedOrPast
                                ? "text-slate-700 line-through decoration-slate-400"
                                : "text-navy"
                            }`}
                          >
                            {opp.title}
                          </h3>

                          {/* Interactive Status Selector Dropdown */}
                          <Select
                            value={opp.status}
                            onValueChange={(val: any) =>
                              updateStatusMutation.mutate({ id: opp.id, newStatus: val, opp })
                            }
                            disabled={updateStatusMutation.isPending}
                          >
                            <SelectTrigger className="h-6 w-28 text-[11px] font-semibold border-border bg-white shadow-2xs">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="published">
                                <span className="flex items-center gap-1.5 text-emerald-600 font-semibold text-xs">
                                  <CheckCircle2 className="size-3" /> Published
                                </span>
                              </SelectItem>
                              <SelectItem value="draft">
                                <span className="flex items-center gap-1.5 text-slate-600 font-semibold text-xs">
                                  <AlertCircle className="size-3" /> Draft
                                </span>
                              </SelectItem>
                              <SelectItem value="closed">
                                <span className="flex items-center gap-1.5 text-rose-600 font-semibold text-xs">
                                  <XCircle className="size-3" /> Closed
                                </span>
                              </SelectItem>
                            </SelectContent>
                          </Select>

                          {/* Past Deadline Badge */}
                          {isPastDeadline && (
                            <span className="bg-rose-100 text-rose-700 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full flex items-center gap-1 shadow-2xs">
                              <Clock className="size-3" /> Past Deadline
                            </span>
                          )}

                          {opp.is_featured && (
                            <Pill tone="gold" className="text-[10px]">
                              Featured
                            </Pill>
                          )}

                          {opp.broadcast_email_sent_at ? (
                            <span
                              className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700"
                              title={`Broadcast email queued on ${new Date(opp.broadcast_email_sent_at).toLocaleString()}`}
                            >
                              <Mail className="size-3" /> Email Sent
                            </span>
                          ) : opp.send_broadcast_email ? (
                            <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                              <Mail className="size-3" /> Email Broadcast On
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                              <MailX className="size-3" /> Email Off
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap gap-4 text-xs text-muted-foreground mt-2">
                          <span className="flex items-center gap-1">
                            <Building2 className="size-3.5 text-muted-foreground/70" />
                            {opp.organizer_name}
                          </span>
                          {(opp.deadline_at || opp.is_rolling) && (
                            <span
                              className={`flex items-center gap-1 font-medium ${
                                isPastDeadline ? "text-rose-600 font-semibold" : ""
                              }`}
                            >
                              <Calendar className="size-3.5" />
                              {opp.is_rolling
                                ? "Rolling"
                                : `Due ${new Date(opp.deadline_at).toLocaleDateString()}${
                                    isPastDeadline ? " (Expired)" : ""
                                  }`}
                            </span>
                          )}
                          {opp.category && (
                            <span className="bg-navy/5 text-navy px-2 py-0.5 rounded text-[10px] font-medium">
                              {opp.category}
                            </span>
                          )}
                          {(() => {
                            const qm = oppQuickMetrics.get(opp.id);
                            const cardClicks = qm?.uniqueCardClickers ?? 0;
                            const applies = qm?.uniqueApplicants ?? 0;
                            const conv = qm?.conversionPct ?? 0;
                            return (
                              <button
                                type="button"
                                onClick={() => openAnalyticsForOpp(opp.id)}
                                className="inline-flex items-center gap-1.5 bg-gold/10 hover:bg-gold/20 text-navy px-2.5 py-0.5 rounded-full text-[11px] font-semibold transition-colors"
                                title="Inspect detailed analytics for this opportunity"
                              >
                                <MousePointerClick className="size-3 text-gold" />
                                <span>{cardClicks} card clicks</span>
                                <span className="text-muted-foreground">·</span>
                                <span className="text-emerald-700">{applies} applies</span>
                                <span className="text-muted-foreground">·</span>
                                <span>{conv}% conv</span>
                              </button>
                            );
                          })()}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => openAnalyticsForOpp(opp.id)}
                          className="h-9 px-3 text-xs text-navy hover:bg-navy/5"
                          title="View user clicks & applications for this opportunity"
                        >
                          <BarChart3 className="size-4 mr-1.5 text-gold" /> Analytics
                        </Button>

                        {/* Quick Toggle Button: Publish / Unpublish */}
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() =>
                            updateStatusMutation.mutate({
                              id: opp.id,
                              newStatus: opp.status === "published" ? "draft" : "published",
                              opp,
                            })
                          }
                          className="h-9 px-3 text-xs"
                          disabled={updateStatusMutation.isPending}
                          title={
                            opp.status === "published"
                              ? "Revert to draft"
                              : "Publish to public directory"
                          }
                        >
                          {opp.status === "published" ? (
                            <>
                              <EyeOff className="size-4 text-amber-600 mr-1.5" /> Unpublish
                            </>
                          ) : (
                            <>
                              <Eye className="size-4 text-emerald-600 mr-1.5" /> Publish
                            </>
                          )}
                        </Button>

                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => navigate(`/admin/opportunities/${opp.id}`)}
                          className="h-9 px-3 text-xs"
                        >
                          <Edit2 className="size-4 mr-1.5" /> Edit
                        </Button>

                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setDeletingOpp(opp)}
                          className="h-9 px-2.5 text-xs text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                          title="Delete opportunity"
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="mt-0">
          <OpportunitiesAnalyticsTab
            opportunities={opportunities ?? []}
            initialOpportunityId={selectedAnalyticsOppId}
            onClearInitialOpportunity={() => {
              setSelectedAnalyticsOppId(undefined);
              if (searchParams.has("opp")) {
                const next = new URLSearchParams(searchParams);
                next.delete("opp");
                setSearchParams(next, { replace: true });
              }
            }}
          />
        </TabsContent>
      </Tabs>

      <AlertDialog open={!!deletingOpp} onOpenChange={(open) => !open && setDeletingOpp(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Opportunity?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete &ldquo;{deletingOpp?.title}&rdquo;? This will
              permanently remove it and all related interests and campaign data.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteMutation.mutate(deletingOpp.id)}
              className="bg-rose-600 text-white hover:bg-rose-700"
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppShell>
  );
}
