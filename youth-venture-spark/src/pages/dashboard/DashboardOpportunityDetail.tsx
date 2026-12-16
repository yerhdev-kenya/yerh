import { useState, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/client";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { DynamicActionButton } from "@/components/shared";
import { OpportunityRichContent } from "@/components/opportunities/OpportunityRichContent";
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  Calendar,
  MapPin,
  ArrowRight,
  ExternalLink,
  Tag,
  Clock,
  Globe,
  CheckCircle2,
  XCircle,
  Bookmark,
  BookmarkCheck,
} from "lucide-react";
import type { PublicOpportunity } from "@/pages/opportunities/PublicOpportunitiesList";
import { useAuth } from "@/app/auth-context";
import {
  executeOpportunityApplication,
  useMyOpportunityInteractions,
  useTrackOpportunityDetailView,
} from "@/hooks/useOpportunityTracking";

function StatusBadge({ opp }: { opp: PublicOpportunity }) {
  const isClosed =
    opp.status === "closed" ||
    opp.status === "archived" ||
    (!opp.is_rolling && opp.deadline_at && new Date(opp.deadline_at) <= new Date());

  if (isClosed) {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-100 text-rose-700 text-xs font-bold">
        <XCircle className="size-3.5" />
        Closed
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold">
      <CheckCircle2 className="size-3.5" />
      Open
    </span>
  );
}

export default function DashboardOpportunityDetail() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [isSaved, setIsSaved] = useState(false);
  const { appliedIds, byOpportunityId } = useMyOpportunityInteractions();

  const {
    data: opp,
    isLoading,
    isError,
  } = useQuery<PublicOpportunity>({
    queryKey: ["opportunity_detail", slug],
    enabled: !!slug,
    queryFn: async () => {
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        slug || "",
      );
      const query = supabase.from("public_opportunities" as any).select("*");
      const { data, error } = (await (
        isUuid ? query.or(`id.eq.${slug},slug.eq.${slug}`) : query.eq("slug", slug)
      ).maybeSingle()) as any;
      if (error) throw error;
      return data as PublicOpportunity;
    },
  });

  useTrackOpportunityDetailView(opp?.id, user?.id, "dashboard_detail");

  useEffect(() => {
    if (!opp?.id) return;
    try {
      const saved = localStorage.getItem(`yerh_saved_opportunities_${user?.id ?? "anon"}`);
      if (saved) {
        const ids = new Set(JSON.parse(saved));
        setIsSaved(ids.has(opp.id));
      }
    } catch {
      // ignore
    }
  }, [opp?.id, user?.id]);

  const toggleSave = () => {
    if (!opp?.id) return;
    try {
      const key = `yerh_saved_opportunities_${user?.id ?? "anon"}`;
      const saved = localStorage.getItem(key);
      const ids: string[] = saved ? JSON.parse(saved) : [];
      const set = new Set(ids);
      if (set.has(opp.id)) {
        set.delete(opp.id);
        setIsSaved(false);
      } else {
        set.add(opp.id);
        setIsSaved(true);
      }
      localStorage.setItem(key, JSON.stringify(Array.from(set)));
    } catch {
      // ignore
    }
  };

  if (isLoading) {
    return (
      <AppShell title="Opportunity">
        <div className="max-w-4xl mx-auto space-y-6">
          <Skeleton className="h-10 w-2/3 rounded-lg" />
          <Skeleton className="h-4 w-1/3 rounded-lg" />
          <Skeleton className="h-64 rounded-xl" />
          <Skeleton className="h-48 rounded-xl" />
        </div>
      </AppShell>
    );
  }

  if (isError || !opp) {
    return (
      <AppShell title="Opportunity">
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <AlertCircle className="size-14 text-rose-500 mb-4" />
          <h2 className="font-display text-2xl font-bold text-navy">Opportunity not found</h2>
          <p className="text-muted-foreground mt-2 max-w-sm">
            This opportunity may have been removed or the link is incorrect.
          </p>
          <Button
            variant="outline"
            className="mt-6"
            onClick={() => navigate("/dashboard/opportunities")}
          >
            <ArrowLeft className="mr-2 size-4" />
            Back to Opportunities
          </Button>
        </div>
      </AppShell>
    );
  }

  const isClosed =
    opp.status === "closed" ||
    opp.status === "archived" ||
    (!opp.is_rolling && opp.deadline_at && new Date(opp.deadline_at) <= new Date());

  const hasApplied = appliedIds.has(opp.id);
  const myInteraction = byOpportunityId.get(opp.id);
  const hasExternalDestination = !!opp.external_url?.trim() && opp.external_url.trim() !== "#";

  const handleApply = () => {
    executeOpportunityApplication({
      opp,
      user,
      source: "dashboard_detail",
      currentPath: `${location.pathname}${location.search}`,
      navigate,
      queryClient,
    });
  };

  const handleDescriptionLinkClick = (href: string) => {
    executeOpportunityApplication({
      opp,
      user,
      source: "dashboard_detail",
      currentPath: `${location.pathname}${location.search}`,
      navigate,
      queryClient,
      overrideUrl: href,
    });
  };

  return (
    <AppShell title={opp.title}>
      <div className="max-w-5xl mx-auto">
        {/* Back link */}
        <button
          type="button"
          onClick={() => navigate("/dashboard/opportunities")}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-navy mb-6 transition-colors"
        >
          <ArrowLeft className="size-3.5" />
          Back to Opportunities
        </button>

        {/* Cover image */}
        {opp.cover_image_url && (
          <div className="w-full h-56 md:h-72 rounded-2xl overflow-hidden mb-8 relative">
            <img src={opp.cover_image_url} alt={opp.title} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-navy/60 to-transparent" />
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Main content */}
          <div className="flex-1 min-w-0 space-y-8">
            {/* Title + meta */}
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <StatusBadge opp={opp} />
                {opp.is_featured && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-gold/20 text-gold-foreground text-xs font-bold text-navy">
                    ⭐ Featured
                  </span>
                )}
                {opp.category && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-navy/5 text-navy text-xs font-semibold">
                    <Tag className="size-3" />
                    {opp.category}
                  </span>
                )}
              </div>
              <h1 className="font-display text-3xl md:text-4xl font-bold text-navy leading-tight mb-3">
                {opp.title}
              </h1>
              {opp.summary && (
                <p className="text-lg text-muted-foreground leading-relaxed">{opp.summary}</p>
              )}

              <div className="flex flex-wrap gap-5 mt-5 text-sm font-medium text-navy/70">
                <div className="flex items-center gap-1.5">
                  <Building2 className="size-4 text-gold" />
                  {opp.organizer_name}
                </div>
                {(opp.deadline_at || opp.is_rolling) && (
                  <div className="flex items-center gap-1.5">
                    <Calendar className="size-4 text-gold" />
                    {opp.is_rolling
                      ? "Rolling Basis"
                      : `Due ${new Date(opp.deadline_at!).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}`}
                  </div>
                )}
                {opp.location_mode && (
                  <div className="flex items-center gap-1.5">
                    <MapPin className="size-4 text-gold" />
                    {opp.location_mode === "online"
                      ? "Online"
                      : opp.location_text || opp.location_mode}
                  </div>
                )}
              </div>
            </div>

            {/* About */}
            {opp.description_md && (
              <section className="bg-white border border-border rounded-2xl p-6">
                <h2 className="font-display text-xl font-bold text-navy mb-4">
                  About this Opportunity
                </h2>
                <OpportunityRichContent
                  content={opp.description_md}
                  size="base"
                  onLinkClick={handleDescriptionLinkClick}
                />
              </section>
            )}

            {/* Eligibility */}
            {opp.eligibility_md && (
              <section className="bg-white border border-border rounded-2xl p-6">
                <h2 className="font-display text-xl font-bold text-navy mb-4">
                  Eligibility Criteria
                </h2>
                <OpportunityRichContent
                  content={opp.eligibility_md}
                  size="base"
                  onLinkClick={handleDescriptionLinkClick}
                />
              </section>
            )}

            {/* Benefits */}
            {opp.benefits_md && (
              <section className="bg-white border border-border rounded-2xl p-6">
                <h2 className="font-display text-xl font-bold text-navy mb-4">Benefits & Value</h2>
                <OpportunityRichContent
                  content={opp.benefits_md}
                  size="base"
                  onLinkClick={handleDescriptionLinkClick}
                />
              </section>
            )}

            {/* How to apply */}
            {opp.how_to_apply_md && (
              <section className="bg-white border border-border rounded-2xl p-6">
                <h2 className="font-display text-xl font-bold text-navy mb-4">How to Apply</h2>
                <OpportunityRichContent
                  content={opp.how_to_apply_md}
                  size="base"
                  onLinkClick={handleDescriptionLinkClick}
                />
              </section>
            )}

            {/* Selection process */}
            {opp.selection_process_md && (
              <section className="bg-white border border-border rounded-2xl p-6">
                <h2 className="font-display text-xl font-bold text-navy mb-4">Selection Process</h2>
                <OpportunityRichContent
                  content={opp.selection_process_md}
                  size="base"
                  onLinkClick={handleDescriptionLinkClick}
                />
              </section>
            )}
          </div>

          {/* Sidebar */}
          <aside className="w-full lg:w-80 shrink-0">
            <div className="sticky top-24 space-y-5">
              {/* Action card */}
              <div className="bg-white border border-border rounded-2xl p-5 shadow-sm">
                <h3 className="font-display text-lg font-bold text-navy mb-3">
                  {hasApplied ? "Application Status" : "Ready to Apply?"}
                </h3>

                {hasApplied && (
                  <div className="mb-3 rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 flex items-start gap-2 text-xs text-emerald-800">
                    <CheckCircle2 className="size-4 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold">You applied to this opportunity</p>
                      {myInteraction?.last_applied_at && (
                        <p className="text-emerald-700/80 mt-0.5">
                          {new Date(myInteraction.last_applied_at).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {isClosed ? (
                  <Button
                    disabled
                    className="w-full h-11 text-sm font-bold bg-muted text-muted-foreground"
                  >
                    Application Closed
                  </Button>
                ) : (
                  <DynamicActionButton
                    onClick={handleApply}
                    className="w-full h-12 text-base font-bold"
                  >
                    {hasApplied
                      ? hasExternalDestination
                        ? "Open Application Again"
                        : "Apply Again"
                      : "Apply Now"}
                    {hasExternalDestination ? (
                      <ExternalLink className="ml-2 size-4" />
                    ) : (
                      <ArrowRight className="ml-2 size-4" />
                    )}
                  </DynamicActionButton>
                )}

                {user && !isClosed && (
                  <p className="mt-2.5 text-center text-[11px] text-muted-foreground">
                    One-click apply as{" "}
                    <span className="font-semibold text-navy">
                      {user.profile?.full_name || user.email}
                    </span>
                  </p>
                )}

                <Button
                  variant="outline"
                  type="button"
                  onClick={toggleSave}
                  className={`w-full mt-3 h-10 text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                    isSaved
                      ? "border-gold text-navy bg-gold/15 hover:bg-gold/25"
                      : "text-navy hover:bg-navy/5"
                  }`}
                >
                  {isSaved ? (
                    <>
                      <BookmarkCheck className="size-4 text-gold fill-current" />
                      Saved in My Opportunities
                    </>
                  ) : (
                    <>
                      <Bookmark className="size-4" />
                      Save for Later
                    </>
                  )}
                </Button>

                <div className="mt-5 pt-5 border-t border-border text-sm space-y-3">
                  {opp.value_amount && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Value</span>
                      <span className="font-bold text-navy">
                        {opp.value_currency} {opp.value_amount.toLocaleString()}
                      </span>
                    </div>
                  )}
                  {opp.opens_at && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Opens</span>
                      <span className="font-bold text-navy">
                        {new Date(opp.opens_at).toLocaleDateString()}
                      </span>
                    </div>
                  )}
                  {opp.deadline_at && !opp.is_rolling && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Deadline</span>
                      <span className={`font-bold ${isClosed ? "text-rose-600" : "text-navy"}`}>
                        {new Date(opp.deadline_at).toLocaleDateString()}
                      </span>
                    </div>
                  )}
                  {opp.capacity && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Capacity</span>
                      <span className="font-bold text-navy">{opp.capacity} spots</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Tags */}
              {((opp.target_audience?.length ?? 0) > 0 ||
                (opp.sector_tags?.length ?? 0) > 0 ||
                (opp.stage_tags?.length ?? 0) > 0) && (
                <div className="bg-white border border-border rounded-2xl p-5">
                  <h3 className="font-display text-base font-bold text-navy mb-3">Tags</h3>
                  <div className="flex flex-wrap gap-2">
                    {[
                      ...(opp.target_audience ?? []),
                      ...(opp.sector_tags ?? []),
                      ...(opp.stage_tags ?? []),
                    ].map((tag) => (
                      <span
                        key={tag}
                        className="bg-navy/5 text-navy px-2.5 py-1 rounded-full text-xs font-semibold"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Contact */}
              {(opp.contact_name || opp.contact_email) && (
                <div className="bg-white border border-border rounded-2xl p-5">
                  <h3 className="font-display text-base font-bold text-navy mb-3">Contact</h3>
                  {opp.contact_name && (
                    <p className="text-sm font-semibold text-navy">{opp.contact_name}</p>
                  )}
                  {opp.contact_email && (
                    <a
                      href={`mailto:${opp.contact_email}`}
                      className="text-sm text-gold hover:underline"
                    >
                      {opp.contact_email}
                    </a>
                  )}
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>
    </AppShell>
  );
}
