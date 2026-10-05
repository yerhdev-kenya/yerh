import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/client";
import { Navbar as PublicNav, Footer as PublicFooter } from "@/components/layout";
import { ScrollReveal } from "@/components/yerh/ScrollReveal";
import { Button } from "@/components/ui/button";
import { DynamicActionButton, ShareButton } from "@/components/shared";
import { 
  Building2, Calendar, MapPin, ArrowRight, Share2, AlertCircle, CheckCircle2 
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import { OpportunityCaptureDialog } from "@/components/opportunities/OpportunityCaptureDialog";

import { PublicOpportunity } from "./PublicOpportunitiesList";

export default function PublicOpportunityDetail() {
  const { slug } = useParams<{ slug: string }>();
  const [isCaptureOpen, setIsCaptureOpen] = useState(false);

  const { data: opp, isLoading, isError } = useQuery<PublicOpportunity>({
    queryKey: ["opportunity_detail", slug],
    queryFn: async () => {
      // Support lookup by either slug or id for resilience across routes
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(slug || "");
      const query = supabase.from("public_opportunities" as any).select("*");
      const { data, error } = await (isUuid
        ? query.or(`id.eq.${slug},slug.eq.${slug}`)
        : query.eq("slug", slug)
      ).maybeSingle() as any;
      
      if (error) throw error;
      return data as PublicOpportunity;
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

  const isPastDeadline = !opp.is_rolling && opp.deadline_at && new Date(opp.deadline_at) < new Date();
  const isOpportunityClosed = opp.status === 'closed' || isPastDeadline;

  const handleApplyClick = () => {
    if (isOpportunityClosed) return;
    if (opp.capture_mode !== 'none' || !opp.external_url) {
      setIsCaptureOpen(true);
    } else {
      window.open(opp.external_url, '_blank', 'noopener,noreferrer');
    }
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
            <div className="flex items-center gap-3 mb-6 text-sm font-semibold text-gold uppercase tracking-wider">
              
              {opp.is_featured && (
                <>
                  
                  <span>Featured</span>
                </>
              )}
            </div>
            <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6">
              {opp.title}
            </h1>
            <p className="text-xl text-white/80 leading-relaxed mb-8">
              {opp.summary}
            </p>
            
            <div className="flex flex-wrap items-center gap-6 text-sm font-medium">
              <div className="flex items-center gap-2">
                <Building2 className="size-5 text-gold" />
                {opp.organizer_name}
              </div>
              {(opp.deadline_at || opp.is_rolling) && (
                <div className="flex items-center gap-2">
                  <Calendar className="size-5 text-gold" />
                  {opp.is_rolling ? "Rolling Basis" : `Due ${new Date(opp.deadline_at!).toLocaleDateString()}`}
                </div>
              )}
              {(opp.location_mode !== 'online' || opp.location_text) && (
                <div className="flex items-center gap-2">
                  <MapPin className="size-5 text-gold" />
                  {opp.location_mode === 'online' ? "Online" : opp.location_text || opp.location_mode}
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
            <h2 className="font-display text-2xl font-bold text-navy mb-6">About the Opportunity</h2>
            <div className="prose prose-lg max-w-none text-muted-foreground prose-headings:font-display prose-headings:text-navy prose-a:text-gold hover:prose-a:text-gold/80">
              <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]}>{opp.description_md || ""}</ReactMarkdown>
            </div>
          </section>

          {opp.benefits_md && (
            <section>
              <h2 className="font-display text-2xl font-bold text-navy mb-6">Benefits & Value</h2>
              <div className="prose prose-lg max-w-none text-muted-foreground">
                <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]}>{opp.benefits_md}</ReactMarkdown>
              </div>
            </section>
          )}

          {opp.eligibility_md && (
            <section>
              <h2 className="font-display text-2xl font-bold text-navy mb-6">Eligibility</h2>
              <div className="prose prose-lg max-w-none text-muted-foreground">
                <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]}>{opp.eligibility_md}</ReactMarkdown>
              </div>
            </section>
          )}
        </div>

        {/* Right Column: Sidebar */}
        <aside className="w-full lg:w-96 shrink-0">
          <div className="sticky top-28 space-y-6">
            
            {/* Action Card */}
            <div className="bg-white border border-border p-6 rounded-2xl shadow-sm">
              <h3 className="font-display text-xl font-bold text-navy mb-4">Interested?</h3>
              {isOpportunityClosed ? (
                <Button disabled className="w-full h-12 text-base font-bold bg-muted text-muted-foreground">
                  Opportunity Closed
                </Button>
              ) : (
                <DynamicActionButton onClick={handleApplyClick} className="w-full h-14 text-lg font-bold">
                  {opp.capture_mode === 'none' ? 'Go to Application' : 'Apply or Register Interest'}
                  <ArrowRight className="ml-2 size-5" />
                </DynamicActionButton>
              )}
              
              <div className="mt-6 space-y-4 pt-6 border-t border-border text-sm">
                {opp.value_amount && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Value</span>
                    <span className="font-bold text-navy">{opp.value_currency} {opp.value_amount.toLocaleString()}</span>
                  </div>
                )}
                {opp.opens_at && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Opened</span>
                    <span className="font-bold text-navy">{new Date(opp.opens_at).toLocaleDateString()}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Tags */}
            {((opp.target_audience?.length ?? 0) > 0 || (opp.sector_tags?.length ?? 0) > 0) && (
              <div className="bg-white border border-border p-6 rounded-2xl shadow-sm">
                <h3 className="font-display text-lg font-bold text-navy mb-4">Tags</h3>
                <div className="flex flex-wrap gap-2">
                  {[...(opp.target_audience || []), ...(opp.sector_tags || [])].map(tag => (
                    <span key={tag} className="bg-navy/5 text-navy px-3 py-1 rounded-full text-xs font-semibold">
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

      <OpportunityCaptureDialog 
        open={isCaptureOpen} 
        onOpenChange={setIsCaptureOpen} 
        opportunity={opp} 
      />

      <PublicFooter />
    </div>
  );
}
