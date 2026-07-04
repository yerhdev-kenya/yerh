import { useState } from "react";
import { Link } from "react-router-dom";
import { AppShell } from "@/components/yerh/AppShell";
import { PremiumCard, FilterPillGroup, DynamicActionButton } from "@/components/yerh/ui-bits";
import { Input } from "@/components/ui/input";
import { VENTURE_PROFILES, MARKET_CATEGORIES, JOURNEY_STAGES } from "@/app/mock-data";
import { Search, MapPin, Building2, TrendingUp, ArrowRight } from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Venture Directory (LinkedIn Company Page Model)                   */
/* ------------------------------------------------------------------ */

export default function Marketplace() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSectors, setSelectedSectors] = useState<string[]>([]);
  const [selectedStages, setSelectedStages] = useState<string[]>([]);

  // Filtering logic
  const filteredVentures = VENTURE_PROFILES.filter((venture) => {
    const matchesSearch = venture.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          venture.tagline.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSector = selectedSectors.length === 0 || selectedSectors.includes(venture.sector);
    const matchesStage = selectedStages.length === 0 || selectedStages.includes(venture.stage);
    return matchesSearch && matchesSector && matchesStage;
  });

  return (
    <AppShell 
      title="Ecosystem Marketplace" 
      subtitle="Discover and connect with youth-led ventures shaping Africa's future."
    >
      <div className="flex flex-col lg:flex-row gap-8">
        
        {/* LEFT PANE: Filters (LinkedIn Style) */}
        <div className="lg:w-1/4 shrink-0 space-y-6">
          <div className="card-soft p-5">
            <h3 className="font-display font-semibold text-navy mb-4">Search</h3>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input 
                value={searchQuery} 
                onChange={(e) => setSearchQuery(e.target.value)} 
                placeholder="Search ventures..." 
                className="pl-9" 
              />
            </div>
          </div>

          <div className="card-soft p-5">
            <h3 className="font-display font-semibold text-navy mb-4">Sector</h3>
            <FilterPillGroup 
              options={MARKET_CATEGORIES} 
              selected={selectedSectors} 
              onChange={setSelectedSectors} 
            />
          </div>

          <div className="card-soft p-5">
            <h3 className="font-display font-semibold text-navy mb-4">Venture Stage</h3>
            <FilterPillGroup 
              options={[...JOURNEY_STAGES]} 
              selected={selectedStages} 
              onChange={setSelectedStages} 
            />
          </div>
        </div>

        {/* RIGHT PANE: Venture Directory */}
        <div className="lg:w-3/4 flex-1">
          <div className="mb-4 text-sm text-muted-foreground">
            Showing {filteredVentures.length} {filteredVentures.length === 1 ? 'venture' : 'ventures'}
          </div>

          <div className="flex flex-col gap-5">
            {filteredVentures.map((venture) => (
              <PremiumCard key={venture.id} className="p-0">
                <div className="flex flex-col sm:flex-row p-6 gap-6">
                  {/* Logo Avatar */}
                  <div className="grid size-20 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-navy to-navy/70 text-3xl font-bold text-white shadow-md">
                    {venture.logoInitial}
                  </div>

                  {/* Main Info */}
                  <div className="flex-1">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h2 className="font-display text-xl font-bold text-navy hover:text-gold transition-colors">
                          <Link to={`/marketplace/venture/${venture.id}`}>{venture.name}</Link>
                        </h2>
                        <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{venture.tagline}</p>
                      </div>
                      <Link to={`/marketplace/venture/${venture.id}`} className="hidden sm:block shrink-0">
                        <DynamicActionButton variant="outline" size="sm">
                          View Profile
                          <ArrowRight className="ml-1.5 size-3.5" />
                        </DynamicActionButton>
                      </Link>
                    </div>

                    {/* Meta Tags */}
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-2 mt-4 text-xs font-medium text-muted-foreground">
                      <div className="flex items-center gap-1.5">
                        <Building2 className="size-4 text-navy/50" />
                        {venture.sector}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <TrendingUp className="size-4 text-navy/50" />
                        {venture.stage}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <MapPin className="size-4 text-navy/50" />
                        {venture.location}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bottom Metrics Bar */}
                <div className="bg-surface border-t border-border px-6 py-3 flex flex-wrap gap-6 text-sm">
                  {venture.metrics.map(m => (
                    <div key={m.label} className="flex items-center gap-2">
                      <span className="text-muted-foreground">{m.label}:</span>
                      <span className="font-semibold text-navy">{m.value}</span>
                    </div>
                  ))}
                  <div className="ml-auto text-xs text-muted-foreground flex items-center">
                    Founded {venture.founded}
                  </div>
                </div>
              </PremiumCard>
            ))}

            {filteredVentures.length === 0 && (
              <div className="card-soft p-12 text-center">
                <Building2 className="mx-auto size-12 text-muted-foreground/30 mb-4" />
                <h3 className="font-display text-lg font-semibold text-navy">No ventures found</h3>
                <p className="text-muted-foreground mt-2">Try adjusting your filters or search query.</p>
                <DynamicActionButton 
                  variant="outline" 
                  className="mt-6"
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedSectors([]);
                    setSelectedStages([]);
                  }}
                >
                  Clear Filters
                </DynamicActionButton>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
