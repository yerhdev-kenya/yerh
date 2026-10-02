import { useState } from "react";
import { Link } from "react-router-dom";
import { Navbar as PublicNav, Footer as PublicFooter } from "@/components/layout";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/client";
import { ScrollReveal } from "@/components/yerh/ScrollReveal";
import { ArrowRight, Calendar, MapPin, Building2, Search, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface PublicOpportunity {
  id: string;
  slug: string;
  title: string;
  summary: string | null;
  description_md: string | null;
  opportunity_type: 'internal' | 'external';
  category: string | null;
  organizer_name: string;
  organizer_logo_url: string | null;
  cover_image_url: string | null;
  eligibility_md: string | null;
  benefits_md: string | null;
  value_amount: number | null;
  value_currency: string | null;
  required_documents: string[] | null;
  target_audience: string[] | null;
  stage_tags: string[] | null;
  sector_tags: string[] | null;
  sdg_tags: string[] | null;
  location_mode: 'online' | 'in_person' | 'hybrid';
  location_text: string | null;
  country_scope: string | null;
  opens_at: string | null;
  deadline_at: string | null;
  is_rolling: boolean;
  starts_at: string | null;
  ends_at: string | null;
  contact_name: string | null;
  contact_email: string | null;
  status: 'draft' | 'published' | 'closed' | 'archived';
  is_featured: boolean;
  capture_mode: 'gate_details' | 'gate_apply_only' | 'none';
  published_at: string | null;
  closed_at: string | null;
  external_url: string | null;
  application_method: string | null;
  external_disclaimer: string | null;
  internal_target_type: string | null;
  internal_target_id: string | null;
  internal_path: string | null;
  how_to_apply_md: string | null;
  requires_account_to_apply: boolean;
  cohort_name: string | null;
  capacity: number | null;
  selection_process_md: string | null;
}

export default function PublicOpportunitiesList() {
  const [searchTerm, setSearchTerm] = useState("");
  

  const { data: opportunities, isLoading } = useQuery<PublicOpportunity[]>({
    queryKey: ["public_opportunities"],
    queryFn: async () => {
      const { data, error } = await (supabase
        .from("public_opportunities" as any)
        .select("*")
        .order("is_featured", { ascending: false })
        .order("published_at", { ascending: false }) as any);

      if (error) throw error;
      return data as PublicOpportunity[];
    },
  });

  

  const filtered = opportunities?.filter((opp) => {
    
    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      if (!opp.title.toLowerCase().includes(q) && !opp.summary?.toLowerCase().includes(q)) {
        return false;
      }
    }
    return true;
  });

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <PublicNav />
      
      {/* Header */}
      <section className="pt-32 pb-16 bg-navy text-white text-center">
        <ScrollReveal>
          <h1 className="font-display text-4xl md:text-5xl font-bold mb-4">Explore Opportunities</h1>
          <p className="text-white/80 max-w-2xl mx-auto text-lg">
            Discover grants, programs, events, and resources to accelerate your journey.
          </p>
        </ScrollReveal>
      </section>

      {/* Main content */}
      <main className="flex-1 py-12 px-4 md:px-8 max-w-7xl mx-auto w-full">
        {/* Search & Filter */}
        <div className="flex flex-col md:flex-row gap-4 mb-10">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search opportunities..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-lg border border-border bg-white outline-none focus:ring-2 focus:ring-gold/50"
            />
          </div>
        </div>

        {/* List */}
        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-80 bg-muted rounded-xl" />
            ))}
          </div>
        ) : filtered?.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-xl border border-border">
            <Building2 className="size-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h3 className="font-display text-xl font-semibold text-navy">No opportunities found</h3>
            <p className="text-muted-foreground mt-2">Try adjusting your filters or search term.</p>
            <Button
              variant="outline"
              className="mt-6"
              onClick={() => {
                setSearchTerm("");
                
              }}
            >
              Clear filters
            </Button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered?.map((opp) => (
              <Link
                key={opp.id}
                to={`/opportunities/${opp.slug}`}
                className="group flex flex-col bg-white rounded-xl overflow-hidden border border-border hover:shadow-xl hover:border-gold/50 transition-all duration-300"
              >
                {/* Image */}
                <div className="h-48 bg-muted relative overflow-hidden">
                  {opp.cover_image_url ? (
                    <img
                      src={opp.cover_image_url}
                      alt={opp.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full bg-navy/5 flex items-center justify-center">
                      <Building2 className="size-12 text-navy/20" />
                    </div>
                  )}
                  {opp.is_featured && (
                    <div className="absolute top-3 right-3 bg-gold text-navy text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-sm shadow-sm">
                      Featured
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="p-6 flex flex-col flex-1">
                  <div className="text-sm text-muted-foreground mb-2 flex items-center gap-2">
                    <span className="font-semibold text-navy">{opp.organizer_name}</span>
                  </div>
                  <h3 className="font-display font-bold text-lg text-navy leading-tight mb-3 group-hover:text-gold transition-colors">
                    {opp.title}
                  </h3>
                  <p className="text-muted-foreground text-sm line-clamp-2 mb-6 flex-1">
                    {opp.summary}
                  </p>
                  
                  <div className="mt-auto space-y-2 border-t border-border pt-4">
                    {(opp.deadline_at || opp.is_rolling) && (
                      <div className="flex items-center gap-2 text-xs text-navy/80 font-medium">
                        <Calendar className="size-4 text-gold shrink-0" />
                        {opp.is_rolling ? "Rolling Basis" : `Due ${new Date(opp.deadline_at!).toLocaleDateString()}`}
                      </div>
                    )}
                    {(opp.location_mode !== 'online' || opp.location_text) && (
                      <div className="flex items-center gap-2 text-xs text-navy/80 font-medium">
                        <MapPin className="size-4 text-gold shrink-0" />
                        {opp.location_mode === 'online' ? "Online" : opp.location_text || opp.location_mode}
                      </div>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
      
      <PublicFooter />
    </div>
  );
}
