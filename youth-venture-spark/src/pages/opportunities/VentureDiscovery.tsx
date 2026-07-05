import { useState } from "react";
import { AppShell } from "@/components/yerh/AppShell";
import { PremiumCard, Pill, DynamicActionButton } from "@/components/yerh/ui-bits";
import { VENTURE_PROFILES, MARKET_CATEGORIES, JOURNEY_STAGES } from "@/app/mock-data";
import { Search, MapPin, Building2, TrendingUp, Handshake, Mail } from "lucide-react";
import { Link } from "react-router-dom";

export default function VentureDiscovery() {
  const [searchTerm, setSearchTerm] = useState("");
  const [sectorFilter, setSectorFilter] = useState<string>("All");
  const [stageFilter, setStageFilter] = useState<string>("All");

  const filteredVentures = VENTURE_PROFILES.filter(v => {
    const matchesSearch = v.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          v.tagline.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSector = sectorFilter === "All" || v.sector === sectorFilter;
    const matchesStage = stageFilter === "All" || v.stage === stageFilter;
    return matchesSearch && matchesSector && matchesStage;
  });

  return (
    <AppShell 
      title="Venture Discovery"
      subtitle="Discover and connect with high-potential youth-led ventures in the ecosystem."
    >
      <div className="flex flex-col lg:flex-row gap-8">
        
        {/* Filters Sidebar */}
        <div className="lg:w-1/4 shrink-0 space-y-6">
          <PremiumCard className="space-y-6">
            <div>
              <label className="text-sm font-semibold text-navy mb-2 block">Search</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <input 
                  type="text" 
                  placeholder="Search ventures..." 
                  className="w-full pl-9 pr-4 py-2 bg-surface border border-border rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-navy"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-semibold text-navy mb-2 block">Sector</label>
              <select 
                className="w-full px-3 py-2 bg-surface border border-border rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-navy"
                value={sectorFilter}
                onChange={(e) => setSectorFilter(e.target.value)}
              >
                <option value="All">All Sectors</option>
                {MARKET_CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
              </select>
            </div>

            <div>
              <label className="text-sm font-semibold text-navy mb-2 block">Stage</label>
              <select 
                className="w-full px-3 py-2 bg-surface border border-border rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-navy"
                value={stageFilter}
                onChange={(e) => setStageFilter(e.target.value)}
              >
                <option value="All">All Stages</option>
                {JOURNEY_STAGES.map(stage => <option key={stage} value={stage}>{stage}</option>)}
              </select>
            </div>
            
            <div className="pt-4 border-t border-border">
              <button 
                onClick={() => { setSearchTerm(""); setSectorFilter("All"); setStageFilter("All"); }}
                className="w-full py-2 text-sm text-navy font-medium hover:bg-navy/5 rounded-md transition-colors"
              >
                Clear Filters
              </button>
            </div>
          </PremiumCard>
        </div>

        {/* Results Grid */}
        <div className="lg:w-3/4 flex-1">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-display font-semibold text-navy">
              Showing {filteredVentures.length} ventures
            </h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredVentures.map(venture => (
              <PremiumCard key={venture.id} className="flex flex-col">
                <div className="flex items-start gap-4 mb-4">
                  <div className="grid size-14 shrink-0 place-items-center rounded-xl bg-navy text-white text-2xl font-display font-bold">
                    {venture.logoInitial}
                  </div>
                  <div>
                    <h4 className="font-display text-xl font-bold text-navy">
                      <Link to={`/marketplace/venture/${venture.id}`} className="hover:text-gold transition-colors">{venture.name}</Link>
                    </h4>
                    <p className="text-sm text-muted-foreground mt-0.5 line-clamp-2">{venture.tagline}</p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 mb-6">
                  <Pill className="bg-navy/5 text-navy flex items-center gap-1.5 text-[10px]"><Building2 className="size-3" />{venture.sector}</Pill>
                  <Pill className="bg-emerald-50 text-emerald-700 flex items-center gap-1.5 text-[10px]"><TrendingUp className="size-3" />{venture.stage}</Pill>
                  <Pill className="bg-surface text-muted-foreground flex items-center gap-1.5 text-[10px]"><MapPin className="size-3" />{venture.location}</Pill>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-6 pt-4 border-t border-border">
                  {venture.metrics.map((metric, idx) => (
                    <div key={idx}>
                      <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">{metric.label}</p>
                      <p className="font-medium text-navy mt-1">{metric.value}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-auto pt-4 border-t border-border flex gap-3">
                  <DynamicActionButton className="flex-1 justify-center gap-2">
                    <Handshake className="size-4" />
                    Express Interest
                  </DynamicActionButton>
                  <Link to={`/marketplace/venture/${venture.id}`} className="flex-1">
                    <button className="w-full py-2.5 px-4 bg-surface hover:bg-navy/5 border border-border text-navy text-sm font-semibold rounded-md transition-all">
                      View Profile
                    </button>
                  </Link>
                </div>
              </PremiumCard>
            ))}
            
            {filteredVentures.length === 0 && (
              <div className="col-span-full py-12 text-center bg-surface border border-dashed border-border rounded-xl">
                <Search className="mx-auto size-10 text-muted-foreground/30 mb-3" />
                <h3 className="font-display font-semibold text-navy">No ventures found</h3>
                <p className="text-sm text-muted-foreground mt-1">Try adjusting your filters to discover more ventures.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
