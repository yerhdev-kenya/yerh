import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { AppShell } from "@/components/yerh/AppShell";
import { PremiumCard, ContentTabList, DynamicActionButton, Pill } from "@/components/yerh/ui-bits";
import { VENTURE_PROFILES } from "@/app/mock-data";
import { Building2, MapPin, TrendingUp, Users, ExternalLink, Mail, ArrowLeft, Star } from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Venture Profile (LinkedIn Company Page Template)                  */
/* ------------------------------------------------------------------ */

export default function VentureProfile() {
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState("about");

  // In a real app, you'd fetch by ID. We just grab the first one if ID is missing or not found for demo purposes.
  const venture = VENTURE_PROFILES.find(v => v.id === id) || VENTURE_PROFILES[0];

  const tabs = [
    { id: "about", label: "About" },
    { id: "team", label: "Team" },
    { id: "products", label: "Products & Services" }
  ];

  return (
    <AppShell>
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Back Link */}
        <Link to="/marketplace" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-navy transition-colors mb-2">
          <ArrowLeft className="mr-1.5 size-4" />
          Back to Directory
        </Link>

        {/* Profile Header (Cover Photo & Info) */}
        <div className="card-soft overflow-hidden">
          {/* Cover Photo Area */}
          <div className="h-48 bg-gradient-to-r from-navy via-navy to-[#0a1628] relative">
            <div className="absolute inset-0 opacity-20 mix-blend-overlay" style={{backgroundImage: "radial-gradient(circle at 20px 20px, rgba(255,255,255,0.1) 1px, transparent 0)", backgroundSize: "40px 40px"}}></div>
          </div>
          
          <div className="px-8 pb-8 relative">
            {/* Avatar overlapping cover */}
            <div className="absolute -top-16 grid size-32 place-items-center rounded-xl bg-white text-5xl font-bold text-navy shadow-lg border-4 border-white">
              {venture.logoInitial}
            </div>
            
            {/* Header Content */}
            <div className="pt-20 flex flex-col md:flex-row md:items-start justify-between gap-6">
              <div>
                <h1 className="font-display text-3xl font-bold text-navy">{venture.name}</h1>
                <p className="text-lg text-muted-foreground mt-1">{venture.tagline}</p>
                
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 mt-4 text-sm font-medium text-muted-foreground">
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
                  <div className="flex items-center gap-1.5">
                    <Users className="size-4 text-navy/50" />
                    {venture.team.length} Employees
                  </div>
                </div>
              </div>
              
              <div className="flex gap-3 shrink-0">
                <DynamicActionButton variant="outline">
                  <Mail className="mr-2 size-4" />
                  Message
                </DynamicActionButton>
                <DynamicActionButton>
                  <ExternalLink className="mr-2 size-4" />
                  Visit Website
                </DynamicActionButton>
              </div>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="bg-surface sticky top-16 z-10 pt-4 pb-0 rounded-t-lg">
          <ContentTabList 
            tabs={tabs} 
            activeTab={activeTab} 
            onChange={setActiveTab} 
          />
        </div>

        {/* Tab Content Panels */}
        <div className="py-4 min-h-[400px]">
          {/* ABOUT TAB */}
          {activeTab === "about" && (
            <div className="grid md:grid-cols-3 gap-8">
              <div className="md:col-span-2 space-y-8">
                <section>
                  <h2 className="font-display text-xl font-bold text-navy mb-4">Overview</h2>
                  <div className="prose prose-sm max-w-none text-muted-foreground leading-relaxed">
                    <p>{venture.about}</p>
                  </div>
                </section>
              </div>
              
              <div className="space-y-6">
                <PremiumCard className="p-6">
                  <h3 className="font-display font-semibold text-navy mb-4">Venture Metrics</h3>
                  <div className="space-y-4">
                    {venture.metrics.map(m => (
                      <div key={m.label} className="border-b border-border pb-3 last:border-0 last:pb-0">
                        <div className="text-xs text-muted-foreground uppercase tracking-wider font-medium">{m.label}</div>
                        <div className="font-bold text-lg text-navy mt-1">{m.value}</div>
                      </div>
                    ))}
                    <div className="border-b border-border pb-3 last:border-0 last:pb-0">
                      <div className="text-xs text-muted-foreground uppercase tracking-wider font-medium">Founded</div>
                      <div className="font-bold text-lg text-navy mt-1">{venture.founded}</div>
                    </div>
                  </div>
                </PremiumCard>
              </div>
            </div>
          )}

          {/* TEAM TAB */}
          {activeTab === "team" && (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {venture.team.map(member => (
                <PremiumCard key={member.name} className="p-6 text-center">
                  <div className="mx-auto grid size-20 place-items-center rounded-full bg-navy/5 text-xl font-bold text-navy mb-4">
                    {member.name.split(" ").map(n => n[0]).join("")}
                  </div>
                  <h3 className="font-display font-bold text-navy">{member.name}</h3>
                  <p className="text-sm text-muted-foreground mt-1">{member.role}</p>
                  <DynamicActionButton variant="outline" size="sm" className="mt-6 w-full text-xs">
                    View Profile
                  </DynamicActionButton>
                </PremiumCard>
              ))}
            </div>
          )}

          {/* PRODUCTS TAB */}
          {activeTab === "products" && (
            <div>
              {venture.featuredProducts.length > 0 ? (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {venture.featuredProducts.map((p) => (
                    <PremiumCard key={p.id} className="p-0 flex flex-col h-full">
                      <div className={`aspect-[4/3] bg-gradient-to-br ${p.imageGradient} relative`}>
                        <div className="absolute bottom-2 right-2 rounded-full bg-black/30 px-2 py-0.5 text-xs font-medium text-white backdrop-blur-sm">
                          ★ {p.rating}
                        </div>
                      </div>
                      <div className="p-5 flex flex-col flex-1">
                        <Pill tone="gold" className="w-fit mb-3">{p.category}</Pill>
                        <h3 className="font-display font-semibold text-lg text-navy leading-tight">{p.name}</h3>
                        <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{p.description}</p>
                        <div className="mt-auto pt-4 flex items-center justify-between">
                          <span className="font-bold text-gold-foreground">KES {p.price.toLocaleString()}</span>
                          <DynamicActionButton size="sm" variant="outline">Details</DynamicActionButton>
                        </div>
                      </div>
                    </PremiumCard>
                  ))}
                </div>
              ) : (
                <div className="card-soft p-12 text-center">
                  <h3 className="font-display text-lg font-semibold text-navy">No products listed yet</h3>
                  <p className="text-muted-foreground mt-2">This venture hasn't added any products to the marketplace.</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
