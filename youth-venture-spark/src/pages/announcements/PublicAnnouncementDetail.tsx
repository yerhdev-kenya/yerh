import { useParams, Link, useNavigate, useLocation } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/client";
import { Navbar as PublicNav, Footer as PublicFooter } from "@/components/layout";
import { Button } from "@/components/ui/button";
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
import { useAuth } from "@/app/auth-context";
import { OpportunityRichContent } from "@/components/opportunities/OpportunityRichContent";
import { executeOpportunityApplication } from "@/hooks/useOpportunityTracking";

export default function PublicAnnouncementDetail() {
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
        .eq("is_active", true)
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
      <div className="min-h-screen flex flex-col bg-background">
        <PublicNav />
        <div className="flex-1 flex items-center justify-center">
          <div className="size-8 border-4 border-gold border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  if (isError || !announcement) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <PublicNav />
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
          <AlertCircle className="size-16 text-rose-500 mb-4" />
          <h1 className="font-display text-3xl font-bold text-navy">Announcement Not Found</h1>
          <p className="text-muted-foreground mt-2 max-w-md">
            This announcement may have expired or been removed.
          </p>
          <Link to="/" className="mt-8">
            <Button variant="outline">Back to Home</Button>
          </Link>
        </div>
      </div>
    );
  }

  const created = new Date(announcement.created_at);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <PublicNav />

      {/* Hero */}
      <section className="pt-32 pb-12 bg-navy text-white">
        <div className="max-w-4xl mx-auto px-4 lg:px-8">
          <Link
            to="/"
            className="inline-flex items-center gap-1 text-white/60 hover:text-white text-sm mb-8 transition-colors"
          >
            <ArrowLeft className="size-3.5" />
            Back to Home
          </Link>
          <div className="flex items-center gap-3 mb-4">
            <span className="flex size-10 items-center justify-center rounded-full bg-gold/20">
              <Megaphone className="size-5 text-gold" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-gold">
              Official Announcement
            </span>
          </div>
          <h1 className="font-display text-3xl md:text-5xl font-bold leading-tight mb-4">
            {announcement.title}
          </h1>
          <div className="flex flex-wrap items-center gap-4 text-white/70 text-sm">
            <div className="flex items-center gap-1.5">
              <Calendar className="size-4 text-gold" />
              <span>
                {format(created, "MMMM d, yyyy")} (
                {formatDistanceToNow(created, { addSuffix: true })})
              </span>
            </div>
            {announcement.expires_at && (
              <div className="flex items-center gap-1.5">
                <Clock className="size-4 text-gold" />
                <span>
                  Active until {format(new Date(announcement.expires_at), "MMMM d, yyyy")}
                </span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Body */}
      <main className="flex-1 py-12 px-4 md:px-8 max-w-4xl mx-auto w-full space-y-8">
        {/* Main announcement text */}
        <div className="bg-white border border-border rounded-2xl p-6 md:p-8 shadow-sm">
          <h2 className="font-display text-xl font-bold text-navy mb-4">Announcement Details</h2>
          <div className="prose prose-base max-w-none text-foreground leading-relaxed whitespace-pre-wrap">
            {announcement.body}
          </div>

          {/* If there are any relevant links or related opportunity */}
          {relatedOpp && (
            <div className="mt-8 pt-6 border-t border-border">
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

                {/* Additional opportunity sections if present */}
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
                          source: "public_announcement_detail",
                          currentPath: `${location.pathname}${location.search}`,
                          navigate,
                          queryClient,
                          overrideUrl: href,
                        })
                      }
                    />
                  </div>
                )}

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
                          source: "public_announcement_detail",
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
                  <Link to={`/opportunities/${relatedOpp.slug}`}>
                    <Button className="bg-navy text-white hover:bg-navy/90 font-bold">
                      View Full Opportunity & Apply <ArrowRight className="ml-2 size-4" />
                    </Button>
                  </Link>
                  {relatedOpp.external_url && (
                    <a href={relatedOpp.external_url} target="_blank" rel="noopener noreferrer">
                      <Button variant="outline" className="font-semibold">
                        Official Link <ExternalLink className="ml-2 size-3.5" />
                      </Button>
                    </a>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* CTA for unauthenticated visitors */}
          {!user && (
            <div className="mt-8 pt-8 border-t border-border flex flex-col sm:flex-row items-center gap-4">
              <div className="flex-1">
                <p className="font-display font-semibold text-navy">Want to stay updated?</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Sign in or register to receive announcements and personalized opportunities in
                  your inbox.
                </p>
              </div>
              <Link to="/login">
                <Button className="bg-navy text-white hover:bg-navy/90 shrink-0">
                  Sign In <ArrowRight className="ml-2 size-4" />
                </Button>
              </Link>
            </div>
          )}
        </div>

        <div className="flex justify-between items-center">
          <Link to="/">
            <Button variant="outline">
              <ArrowLeft className="mr-2 size-4" />
              Back to Home
            </Button>
          </Link>
          <Link to="/opportunities">
            <Button variant="ghost" className="text-navy hover:text-gold font-semibold">
              Browse All Opportunities <ArrowRight className="ml-2 size-4" />
            </Button>
          </Link>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
