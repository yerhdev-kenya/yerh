import { useParams, Link, useNavigate, useLocation } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/client";
import { Navbar as PublicNav, Footer as PublicFooter } from "@/components/layout";
import { ScrollReveal } from "@/components/yerh/ScrollReveal";
import { Button } from "@/components/ui/button";
import { DynamicActionButton, ShareButton } from "@/components/shared";
import {
  Building2,
  Calendar,
  MapPin,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  LogIn,
  ExternalLink,
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import { useAuth } from "@/app/auth-context";
import {
  executeOpportunityApplication,
  useMyOpportunityInteractions,
  useTrackOpportunityDetailView,
} from "@/hooks/useOpportunityTracking";
import type { PublicOpportunity } from "./PublicOpportunitiesList";

export default function PublicOpportunityDetail() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { appliedIds, byOpportunityId } = useMyOpportunityInteractions();

  const { data: opp, isLoading, isError } = useQuery<PublicOpportunity>({
    queryKey: ["opportunity_detail", slug],
    enabled: !!slug,
    queryFn: async () => {
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        slug || "",
      );
      const query = supabase.from("public_opportunities" as any).select("*");
      const { data, error } = await ((isUuid
        ? query.or(`id.eq.${slug},slug.eq.${slug}`)
        : query.eq("slug", slug)
      ).maybeSingle() as any);

      if (error) throw error;
      return data as PublicOpportunity;
    },
  });

  useTrackOpportunityDetailView(opp?.id, user?.id, "public_detail");

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <PublicNav />
        <div className="flex-1 flex items-center justify-center">
          <div className="size-8 border-4 border-gold border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  if (isError || !opp) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <PublicNav />
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
          <AlertCircle className="size-16 text-rose-500 mb-4" />
          <h1 className="font-display text-3xl font-bold text-navy">Opportunity Not Found</h1>
          <p className="text-muted-foreground mt-2 max-w-md">
            The opportunity you are looking for does not exist or has been removed.
          </p>
          <Link to="/opportunities" className="mt-8">
            <Button variant="outline">Browse Opportunities</Button>
          </Link>
        </div>
      </div>
    );
  }

  const isPastDeadline =
    !opp.is_rolling && !!opp.deadline_at && new Date(opp.deadline_at) <= new Date();
  const isOpportunityClosed =
    opp.status === "closed" || opp.status === "archived" || isPastDeadline;

  const hasApplied = appliedIds.has(opp.id);
  const myInteraction = byOpportunityId.get(opp.id);
  const hasExternalDestination = !!opp.external_url?.trim() && opp.external_url.trim() !== "#";
  const currentPath = `${location.pathname}${location.search}`;

  const handleApplyClick = () => {
    executeOpportunityApplication({
      opp,
      user,
      source: "public_detail",
      currentPath,
      navigate,
      queryClient,
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <PublicNav />

      {/* Spotlight Header */}
      <section className="relative pt-32 pb-16 bg-navy text-white overflow-hidden">
        {opp.cover_image_url && (
          <>
            <div
              className="absolute inset-0 bg-cover bg-center opacity-30 mix-blend-overlay"
              style={{ backgroundImage: `url(${opp.cover_image_url})` }}
            />
            <div className="absolute inset-0 bg-linear-to-b from-navy/80 to-navy" />
          </>
        )}
        <div className="relative mx-auto max-w-4xl px-4 lg:px-8">
          <ScrollReveal>
            <div className="flex flex-wrap items-center gap-3 mb-6 text-sm font-semibold text-gold uppercase tracking-wider">
              {opp.is_featured && <span>Featured</span>}
              {opp.category && (
                <span className="bg-white/10 text-white px-3 py-1 rounded-full text-xs">
                  {opp.category}
                </span>
              )}
              {hasApplied && (
                <span className="bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 px-3 py-1 rounded-full text-xs inline-flex items-center gap-1.5 normal-case">
                  <CheckCircle2 className="size-3.5" /> Applied
                </span>
              )}
            </div>
            <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6">
              {opp.title}
            </h1>
            {opp.summary && (
              <p className="text-xl text-white/80 leading-relaxed mb-8">{opp.summary}</p>
            )}

            <div className="flex flex-wrap items-center gap-6 text-sm font-medium">
              <div className="flex items-center gap-2">
                <Building2 className="size-5 text-gold" />
                {opp.organizer_name}
              </div>
              {(opp.deadline_at || opp.is_rolling) && (
                <div className="flex items-center gap-2">
                  <Calendar className="size-5 text-gold" />
                  {opp.is_rolling
                    ? "Rolling Basis"
                    : `Due ${new Date(opp.deadline_at!).toLocaleDateString()}`}
                </div>
              )}
              {(opp.location_mode !== "online" || opp.location_text) && (
                <div className="flex items-center gap-2">
                  <MapPin className="size-5 text-gold" />
                  {opp.location_mode === "online" ? "Online" : opp.location_text || opp.location_mode}
                </div>
              )}
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Content */}
      <main className="flex-1 py-16 px-4 md:px-8 max-w-7xl mx-auto w-full flex flex-col lg:flex-row gap-12">
        {/* Left Column: Details */}
        <div className="flex-1 space-y-12">
          <section>
            <h2 className="font-display text-2xl font-bold text-navy mb-6">
              About the Opportunity
            </h2>
            <div className="prose prose-lg max-w-none text-muted-foreground prose-headings:font-display prose-headings:text-navy prose-a:text-gold hover:prose-a:text-gold/80">
              <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]}>
                {opp.description_md || ""}
              </ReactMarkdown>
            </div>
          </section>

          {opp.benefits_md && (
            <section>
              <h2 className="font-display text-2xl font-bold text-navy mb-6">Benefits & Value</h2>
              <div className="prose prose-lg max-w-none text-muted-foreground">
                <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]}>
                  {opp.benefits_md}
                </ReactMarkdown>
              </div>
            </section>
          )}

          {opp.eligibility_md && (
            <section>
              <h2 className="font-display text-2xl font-bold text-navy mb-6">Eligibility</h2>
              <div className="prose prose-lg max-w-none text-muted-foreground">
                <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]}>
                  {opp.eligibility_md}
                </ReactMarkdown>
              </div>
            </section>
          )}

          {opp.how_to_apply_md && (
            <section>
              <h2 className="font-display text-2xl font-bold text-navy mb-6">How to Apply</h2>
              <div className="prose prose-lg max-w-none text-muted-foreground">
                <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]}>
                  {opp.how_to_apply_md}
                </ReactMarkdown>
              </div>
            </section>
          )}

          {opp.selection_process_md && (
            <section>
              <h2 className="font-display text-2xl font-bold text-navy mb-6">Selection Process</h2>
              <div className="prose prose-lg max-w-none text-muted-foreground">
                <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]}>
                  {opp.selection_process_md}
                </ReactMarkdown>
              </div>
            </section>
          )}
        </div>

        {/* Right Column: Sidebar */}
        <aside className="w-full lg:w-96 shrink-0">
          <div className="sticky top-28 space-y-6">
            {/* Action Card */}
            <div className="bg-white border border-border p-6 rounded-2xl shadow-sm">
              <h3 className="font-display text-xl font-bold text-navy mb-3">
                {hasApplied ? "Application Status" : "Ready to Apply?"}
              </h3>

              {hasApplied && (
                <div className="mb-4 rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-emerald-800">
                  <CheckCircle2 className="size-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">Application recorded</p>
                    {myInteraction?.last_applied_at && (
                      <p className="text-emerald-700/80 mt-0.5">
                        Applied on{" "}
                        {new Date(myInteraction.last_applied_at).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {isOpportunityClosed ? (
                <Button
                  disabled
                  className="w-full h-12 text-base font-bold bg-muted text-muted-foreground"
                >
                  Opportunity Closed
                </Button>
              ) : !user ? (
                <div className="space-y-3">
                  <DynamicActionButton
                    onClick={handleApplyClick}
                    className="w-full h-14 text-base font-bold"
                  >
                    <LogIn className="mr-2 size-5" />
                    Sign in to Apply
                  </DynamicActionButton>
                  <p className="text-xs text-muted-foreground text-center leading-relaxed">
                    Sign in to apply in one click — no extra forms or email entry needed.{" "}
                    <Link
                      to={`/register?redirect=${encodeURIComponent(currentPath)}`}
                      className="font-semibold text-navy hover:text-gold underline underline-offset-2"
                    >
                      Create an account
                    </Link>
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  <DynamicActionButton
                    onClick={handleApplyClick}
                    className="w-full h-14 text-base font-bold"
                  >
                    {hasApplied
                      ? hasExternalDestination
                        ? "Open Application Portal Again"
                        : "Apply Again"
                      : "Apply Now"}
                    {hasExternalDestination ? (
                      <ExternalLink className="ml-2 size-4" />
                    ) : (
                      <ArrowRight className="ml-2 size-5" />
                    )}
                  </DynamicActionButton>
                  <p className="text-xs text-muted-foreground text-center">
                    Applying as{" "}
                    <span className="font-semibold text-navy">
                      {user.profile?.full_name || user.email}
                    </span>
                  </p>
                  {hasExternalDestination && opp.external_disclaimer && (
                    <p className="text-[11px] text-muted-foreground/80 text-center pt-1">
                      {opp.external_disclaimer}
                    </p>
                  )}
                </div>
              )}

              <div className="mt-6 space-y-4 pt-6 border-t border-border text-sm">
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
                    <span className="text-muted-foreground">Opened</span>
                    <span className="font-bold text-navy">
                      {new Date(opp.opens_at).toLocaleDateString()}
                    </span>
                  </div>
                )}
                {opp.deadline_at && !opp.is_rolling && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Deadline</span>
                    <span className="font-bold text-navy">
                      {new Date(opp.deadline_at).toLocaleDateString()}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Tags */}
            {((opp.target_audience?.length ?? 0) > 0 || (opp.sector_tags?.length ?? 0) > 0) && (
              <div className="bg-white border border-border p-6 rounded-2xl shadow-sm">
                <h3 className="font-display text-lg font-bold text-navy mb-4">Tags</h3>
                <div className="flex flex-wrap gap-2">
                  {[...(opp.target_audience || []), ...(opp.sector_tags || [])].map((tag) => (
                    <span
                      key={tag}
                      className="bg-navy/5 text-navy px-3 py-1 rounded-full text-xs font-semibold"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <ShareButton
              url={window.location.href}
              title={opp.title}
              text={opp.summary || ""}
              label="Share Opportunity"
              variant="outline"
              className="w-full h-12"
              size="sm"
            />
          </div>
        </aside>
      </main>

      <PublicFooter />
    </div>
  );
}
