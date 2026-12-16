import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { Navbar as PublicNav, Footer as PublicFooter } from "@/components/layout";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/client";
import { ScrollReveal } from "@/components/yerh/ScrollReveal";
import {
  ArrowRight,
  Calendar,
  MapPin,
  Building2,
  Search,
  Briefcase,
  Sparkles,
  Star,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  trackOpportunityCardClick,
  useMyOpportunityInteractions,
} from "@/hooks/useOpportunityTracking";

export interface PublicOpportunity {
  id: string;
  slug: string;
  title: string;
  summary: string | null;
  description_md: string | null;
  opportunity_type: "internal" | "external";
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
  location_mode: "online" | "in_person" | "hybrid";
  location_text: string | null;
  country_scope: string | null;
  opens_at: string | null;
  deadline_at: string | null;
  is_rolling: boolean;
  starts_at: string | null;
  ends_at: string | null;
  contact_name: string | null;
  contact_email: string | null;
  status: "draft" | "published" | "closed" | "archived";
  is_featured: boolean;
  capture_mode: "gate_details" | "gate_apply_only" | "none";
  published_at: string | null;
  closed_at: string | null;
  external_url: string | null;
  application_method: string | null;
  application_email?: string | null;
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

const NEW_WINDOW_DAYS = 14;

function getIsNew(opp: PublicOpportunity, rank: number): boolean {
  // Top 3 newest published get a "New" badge (date-based, not manual)
  if (rank < 3) return true;
  if (!opp.published_at) return false;
  const diffMs = Date.now() - new Date(opp.published_at).getTime();
  return diffMs < NEW_WINDOW_DAYS * 24 * 60 * 60 * 1000;
}

function isClosed(opp: PublicOpportunity) {
  if (opp.status === "closed" || opp.status === "archived") return true;
  if (!opp.is_rolling && opp.deadline_at && new Date(opp.deadline_at) <= new Date()) return true;
  return false;
}

/** Large featured card for the top opportunity */
function HeroOpportunityCard({
  opp,
  isNew,
  hasApplied,
}: {
  opp: PublicOpportunity;
  isNew: boolean;
  hasApplied: boolean;
}) {
  const _isClosed = isClosed(opp);

  return (
    <Link
      to={`/opportunities/${encodeURIComponent(opp.slug)}`}
      onClick={() => trackOpportunityCardClick(opp.id, "public_hero")}
      className={`group relative flex flex-col md:flex-row gap-0 rounded-2xl overflow-hidden border transition-all duration-300 ${
        _isClosed
          ? "bg-slate-50/80 border-slate-200 opacity-70 grayscale-[25%] shadow-none hover:opacity-90"
          : "bg-white border-border hover:shadow-2xl hover:border-gold/60"
      }`}
    >
      {/* Cover image */}
      <div className="md:w-1/2 h-64 md:h-auto bg-navy/5 relative overflow-hidden shrink-0">
        {opp.cover_image_url ? (
          <img
            src={opp.cover_image_url}
            alt={opp.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-navy to-navy/70">
            <Star className="size-20 text-gold/30" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent to-white/10 md:to-transparent" />

        {/* Badges */}
        <div className="absolute top-4 left-4 flex flex-wrap gap-2">
          {opp.is_featured && (
            <span className="bg-gold text-navy text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full shadow">
              ⭐ Featured
            </span>
          )}
          {isNew && !_isClosed && (
            <span className="bg-emerald-500 text-white text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full shadow">
              New
            </span>
          )}
          {_isClosed && (
            <span className="bg-slate-700 text-white text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full shadow">
              Past Deadline / Closed
            </span>
          )}
          {hasApplied && (
            <span className="bg-navy text-white text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full shadow inline-flex items-center gap-1">
              <CheckCircle2 className="size-3.5 text-emerald-400" /> Applied
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 p-8 flex flex-col">
        <div className="text-sm text-muted-foreground mb-2 flex items-center gap-2">
          <Building2 className="size-4 text-gold shrink-0" />
          <span className="font-semibold text-navy">{opp.organizer_name}</span>
          {opp.category && (
            <span className="ml-2 bg-navy/5 text-navy px-2 py-0.5 rounded-full text-xs font-semibold">
              {opp.category}
            </span>
          )}
        </div>

        <h2 className="font-display font-bold text-2xl md:text-3xl text-navy leading-tight mb-4 group-hover:text-gold transition-colors">
          {opp.title}
        </h2>

        <p className="text-muted-foreground leading-relaxed mb-6 flex-1 line-clamp-3">
          {opp.summary}
        </p>

        <div className="flex flex-wrap gap-4 text-sm font-medium text-navy/70 mb-6">
          {(opp.deadline_at || opp.is_rolling) && (
            <div className="flex items-center gap-2">
              <Calendar className="size-4 text-gold shrink-0" />
              {opp.is_rolling
                ? "Rolling Basis"
                : `Due ${new Date(opp.deadline_at!).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}`}
            </div>
          )}
          {opp.location_mode && (
            <div className="flex items-center gap-2">
              <MapPin className="size-4 text-gold shrink-0" />
              {opp.location_mode === "online" ? "Online" : opp.location_text || opp.location_mode}
            </div>
          )}
          {opp.value_amount && (
            <div className="flex items-center gap-2">
              <Sparkles className="size-4 text-gold shrink-0" />
              {opp.value_currency} {opp.value_amount.toLocaleString()}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 text-base font-bold text-gold group-hover:gap-3 transition-all">
          View Opportunity <ArrowRight className="size-5" />
        </div>
      </div>
    </Link>
  );
}

/** Standard card for the grid */
function OpportunityCard({
  opp,
  isNew: _isNew,
  hasApplied,
}: {
  opp: PublicOpportunity;
  isNew: boolean;
  hasApplied: boolean;
}) {
  const _isClosed = isClosed(opp);

  return (
    <Link
      to={`/opportunities/${encodeURIComponent(opp.slug)}`}
      onClick={() => trackOpportunityCardClick(opp.id, "public_grid")}
      className={`group flex flex-col rounded-xl overflow-hidden border transition-all duration-300 ${
        _isClosed
          ? "bg-slate-50/80 border-slate-200 opacity-65 grayscale-[30%] shadow-none hover:opacity-90"
          : "bg-white border-border hover:shadow-xl hover:border-gold/50"
      }`}
    >
      {/* Image */}
      <div className="h-48 bg-muted relative overflow-hidden shrink-0">
        {opp.cover_image_url ? (
          <img
            src={opp.cover_image_url}
            alt={opp.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full bg-navy/5 flex items-center justify-center">
            <Briefcase className="size-10 text-navy/20" />
          </div>
        )}
        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1">
          {opp.is_featured && (
            <div className="bg-gold text-navy text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-sm shadow-sm">
              Featured
            </div>
          )}
          {_isNew && !_isClosed && (
            <div className="bg-emerald-500 text-white text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-sm shadow-sm">
              New
            </div>
          )}
          {_isClosed && (
            <div className="bg-slate-700 text-white text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-sm shadow-sm">
              Past Deadline
            </div>
          )}
          {hasApplied && (
            <div className="bg-navy text-white text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-sm shadow-sm inline-flex items-center gap-1">
              <CheckCircle2 className="size-2.5 text-emerald-400" /> Applied
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-5 flex flex-col flex-1">
        <div className="text-xs text-muted-foreground mb-1.5 flex items-center gap-1.5">
          <span className="font-semibold text-navy truncate">{opp.organizer_name}</span>
          {opp.category && (
            <span className="ml-1 shrink-0 bg-navy/5 text-navy px-2 py-0.5 rounded-full text-[10px] font-semibold">
              {opp.category}
            </span>
          )}
        </div>
        <h3 className="font-display font-bold text-base text-navy leading-tight mb-3 group-hover:text-gold transition-colors line-clamp-2">
          {opp.title}
        </h3>
        <p className="text-muted-foreground text-sm line-clamp-2 mb-5 flex-1">{opp.summary}</p>

        <div className="mt-auto space-y-1.5 border-t border-border pt-4">
          {(opp.deadline_at || opp.is_rolling) && (
            <div className="flex items-center gap-1.5 text-xs text-navy/70 font-medium">
              <Calendar className="size-3.5 text-gold shrink-0" />
              {opp.is_rolling
                ? "Rolling Basis"
                : `Due ${new Date(opp.deadline_at!).toLocaleDateString()}`}
            </div>
          )}
          {opp.location_mode && (
            <div className="flex items-center gap-1.5 text-xs text-navy/70 font-medium">
              <MapPin className="size-3.5 text-gold shrink-0" />
              {opp.location_mode === "online" ? "Online" : opp.location_text || opp.location_mode}
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}

export default function PublicOpportunitiesList() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const { appliedIds } = useMyOpportunityInteractions();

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

  const categories = useMemo(() => {
    const cats = new Set<string>();
    opportunities?.forEach((o) => {
      if (o.category) cats.add(o.category);
    });
    return Array.from(cats).sort();
  }, [opportunities]);

  const filtered = useMemo(() => {
    if (!opportunities) return [];
    return opportunities.filter((opp) => {
      if (selectedCategory !== "all" && opp.category !== selectedCategory) return false;
      if (searchTerm) {
        const q = searchTerm.toLowerCase();
        if (
          !opp.title.toLowerCase().includes(q) &&
          !opp.summary?.toLowerCase().includes(q) &&
          !opp.organizer_name?.toLowerCase().includes(q)
        )
          return false;
      }
      return true;
    });
  }, [opportunities, searchTerm, selectedCategory]);

  // The featured/most-recent hero card is the first result (already sorted by featured+published)
  const [hero, ...rest] = filtered;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <PublicNav />

      {/* Header */}
      <section className="pt-32 pb-16 bg-navy text-white text-center">
        <ScrollReveal>
          <h1 className="font-display text-4xl md:text-5xl font-bold mb-4">
            Explore Opportunities
          </h1>
          <p className="text-white/80 max-w-2xl mx-auto text-lg">
            Discover grants, programs, competitions, and resources to accelerate your
            entrepreneurial journey.
          </p>
        </ScrollReveal>
      </section>

      {/* Main content */}
      <main className="flex-1 py-12 px-4 md:px-8 max-w-7xl mx-auto w-full">
        {/* Search & Filter */}
        <div className="flex flex-col sm:flex-row gap-3 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search opportunities..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 rounded-lg border border-border bg-white outline-none focus:ring-2 focus:ring-gold/50 text-sm"
            />
          </div>
          {categories.length > 0 && (
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-4 py-2.5 rounded-lg border border-border bg-white outline-none focus:ring-2 focus:ring-gold/50 text-sm font-medium text-navy"
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          )}
        </div>

        {isLoading ? (
          <div className="space-y-6">
            <div className="h-72 bg-muted rounded-2xl animate-pulse" />
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-72 bg-muted rounded-xl animate-pulse" />
              ))}
            </div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-xl border border-border">
            <Briefcase className="size-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h3 className="font-display text-xl font-semibold text-navy">No opportunities found</h3>
            <p className="text-muted-foreground mt-2">Try adjusting your filters or search term.</p>
            <Button
              variant="outline"
              className="mt-6"
              onClick={() => {
                setSearchTerm("");
                setSelectedCategory("all");
              }}
            >
              Clear filters
            </Button>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Featured hero card */}
            {hero && (
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <Star className="size-4 text-gold" />
                  <span className="text-sm font-bold text-navy uppercase tracking-wider">
                    {hero.is_featured ? "Featured Opportunity" : "Latest Opportunity"}
                  </span>
                </div>
                <HeroOpportunityCard
                  opp={hero}
                  isNew={getIsNew(hero, 0)}
                  hasApplied={appliedIds.has(hero.id)}
                />
              </div>
            )}

            {/* Remaining grid */}
            {rest.length > 0 && (
              <div>
                {hero && (
                  <h2 className="font-display text-xl font-bold text-navy mb-5">
                    More Opportunities
                  </h2>
                )}
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {rest.map((opp, idx) => (
                    <OpportunityCard
                      key={opp.id}
                      opp={opp}
                      isNew={getIsNew(opp, idx + 1)}
                      hasApplied={appliedIds.has(opp.id)}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      <PublicFooter />
    </div>
  );
}
