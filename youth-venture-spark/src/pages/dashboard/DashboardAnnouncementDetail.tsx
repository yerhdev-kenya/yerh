import { useParams, useNavigate, useLocation, Link } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/client";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertCircle,
  Megaphone,
  Calendar,
  ArrowLeft,
  ArrowRight,
  Building2,
  MapPin,
  Clock,
  Sparkles,
  ExternalLink,
  CheckCircle2,
  FileText,
} from "lucide-react";
import { formatDistanceToNow, format } from "date-fns";
import type { Announcement } from "@/lib/rows";
import { OpportunityRichContent } from "@/components/opportunities/OpportunityRichContent";
import { useAuth } from "@/app/auth-context";
import { executeOpportunityApplication } from "@/hooks/useOpportunityTracking";

export default function DashboardAnnouncementDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const {
    data: announcement,
    isLoading,
    isError,
  } = useQuery<Announcement>({
    queryKey: ["announcement_detail", id],
    enabled: !!id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("announcements")
        .select("*")
        .eq("id", id!)
        .single();
      if (error) throw error;
      return data as Announcement;
    },
  });

  // Query if there is a matching opportunity with the same title
  const { data: relatedOpp } = useQuery({
    queryKey: ["announcement_related_opportunity", announcement?.title],
    enabled: !!announcement?.title,
    queryFn: async () => {
      const { data } = await supabase
        .from("opportunities")
        .select("*")
        .eq("title", announcement!.title)
        .maybeSingle();
      return data as any;
    },
  });

  if (isLoading) {
    return (
      <AppShell title="Announcement">
        <div className="max-w-3xl mx-auto space-y-4">
          <Skeleton className="h-8 w-3/4 rounded-lg" />
          <Skeleton className="h-4 w-1/3 rounded-lg" />
          <Skeleton className="h-48 rounded-xl" />
        </div>
      </AppShell>
    );
  }

  if (isError || !announcement) {
    return (
      <AppShell title="Announcement">
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <AlertCircle className="size-14 text-rose-500 mb-4" />
          <h2 className="font-display text-2xl font-bold text-navy">Announcement not found</h2>
          <p className="text-muted-foreground mt-2 max-w-sm">
            This announcement may have expired or been removed.
          </p>
          <Button variant="outline" className="mt-6" onClick={() => navigate(-1)}>
            <ArrowLeft className="mr-2 size-4" />
            Go back
          </Button>
        </div>
      </AppShell>
    );
  }

  const created = new Date(announcement.created_at);

  return (
    <AppShell title="Announcement">
      <div className="max-w-3xl mx-auto">
        {/* Back link */}
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-navy mb-6 transition-colors"
        >
          <ArrowLeft className="size-3.5" />
          Back
        </button>

        <div className="bg-white border border-border rounded-2xl overflow-hidden shadow-sm">
          {/* Header stripe */}
          <div className="bg-navy px-6 py-6">
            <div className="flex items-center gap-3 mb-3">
              <span className="flex size-9 items-center justify-center rounded-full bg-gold/20">
                <Megaphone className="size-4 text-gold" />
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-gold">
                Announcement
              </span>
            </div>
            <h1 className="font-display text-2xl md:text-3xl font-bold text-white leading-tight">
              {announcement.title}
            </h1>
            <div className="flex flex-wrap items-center gap-4 mt-3 text-white/70 text-xs">
              <div className="flex items-center gap-1.5">
                <Calendar className="size-3.5 text-gold" />
                <span>
                  {format(created, "MMMM d, yyyy")} &mdash;{" "}
                  {formatDistanceToNow(created, { addSuffix: true })}
                </span>
              </div>
              {announcement.expires_at && (
                <div className="flex items-center gap-1.5">
                  <Clock className="size-3.5 text-gold" />
                  <span>
                    Active until {format(new Date(announcement.expires_at), "MMMM d, yyyy")}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Body */}
          <div className="px-6 py-8 space-y-6">
            <div className="prose prose-base max-w-none text-foreground leading-relaxed whitespace-pre-wrap">
              {announcement.body}
            </div>

            {/* Related Opportunity inside Dashboard */}
            {relatedOpp && (
              <div className="pt-6 border-t border-border">
                <div className="bg-slate-50 border border-border/80 rounded-xl p-5">
                  <div className="flex items-center gap-2 text-xs font-bold text-gold uppercase tracking-wider mb-2">
                    <Sparkles className="size-4" />
                    Related Opportunity Details
                  </div>
                  <h3 className="font-display font-bold text-xl text-navy mb-2">
                    {relatedOpp.title}
                  </h3>
                  {relatedOpp.summary && (
                    <p className="text-sm text-muted-foreground mb-4">{relatedOpp.summary}</p>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-navy/80 mb-5">
                    {relatedOpp.organizer_name && (
                      <div className="flex items-center gap-2">
                        <Building2 className="size-4 text-gold shrink-0" />
                        <span>
                          <strong>Organizer:</strong> {relatedOpp.organizer_name}
                        </span>
                      </div>
                    )}
                    {(relatedOpp.deadline_at || relatedOpp.is_rolling) && (
                      <div className="flex items-center gap-2">
                        <Calendar className="size-4 text-gold shrink-0" />
                        <span>
                          <strong>Deadline:</strong>{" "}
                          {relatedOpp.is_rolling
                            ? "Rolling Basis"
                            : format(new Date(relatedOpp.deadline_at), "MMMM d, yyyy")}
                        </span>
                      </div>
                    )}
                    {relatedOpp.location_mode && (
                      <div className="flex items-center gap-2">
                        <MapPin className="size-4 text-gold shrink-0" />
                        <span>
                          <strong>Location:</strong>{" "}
                          {relatedOpp.location_mode === "online"
                            ? "Online"
                            : relatedOpp.location_text || relatedOpp.location_mode}
                        </span>
                      </div>
                    )}
                    {relatedOpp.value_amount && (
                      <div className="flex items-center gap-2">
                        <Sparkles className="size-4 text-gold shrink-0" />
                        <span>
                          <strong>Value:</strong> {relatedOpp.value_currency}{" "}
                          {relatedOpp.value_amount.toLocaleString()}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Eligibility criteria */}
                  {relatedOpp.eligibility_md && (
                    <div className="mb-4 pt-3 border-t border-border/60">
                      <h4 className="font-bold text-sm text-navy mb-1 flex items-center gap-1.5">
                        <CheckCircle2 className="size-4 text-emerald-600" /> Eligibility Criteria
                      </h4>
                      <OpportunityRichContent
                        content={relatedOpp.eligibility_md}
                        size="sm"
                        onLinkClick={(href) =>
                          executeOpportunityApplication({
                            opp: relatedOpp,
                            user,
                            source: "dashboard_announcement_detail",
                            currentPath: `${location.pathname}${location.search}`,
                            navigate,
                            queryClient,
                            overrideUrl: href,
                          })
                        }
                      />
                    </div>
                  )}

                  {/* Application Instructions */}
                  {relatedOpp.how_to_apply_md && (
                    <div className="mb-4 pt-3 border-t border-border/60">
                      <h4 className="font-bold text-sm text-navy mb-1 flex items-center gap-1.5">
                        <FileText className="size-4 text-gold" /> Application Instructions
                      </h4>
                      <OpportunityRichContent
                        content={relatedOpp.how_to_apply_md}
                        size="sm"
                        onLinkClick={(href) =>
                          executeOpportunityApplication({
                            opp: relatedOpp,
                            user,
                            source: "dashboard_announcement_detail",
                            currentPath: `${location.pathname}${location.search}`,
                            navigate,
                            queryClient,
                            overrideUrl: href,
                          })
                        }
                      />
                    </div>
                  )}

                  <div className="flex flex-wrap gap-3 pt-2">
                    <Button
                      onClick={() => navigate(`/dashboard/opportunities/${relatedOpp.slug}`)}
                      className="bg-navy text-white hover:bg-navy/90 font-bold"
                    >
                      View in Dashboard & Apply <ArrowRight className="ml-2 size-4" />
                    </Button>
                    {relatedOpp.external_url && (
                      <a href={relatedOpp.external_url} target="_blank" rel="noopener noreferrer">
                        <Button variant="outline" className="font-semibold">
                          Official Site <ExternalLink className="ml-2 size-3.5" />
                        </Button>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
