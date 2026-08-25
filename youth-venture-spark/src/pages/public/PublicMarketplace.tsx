import { useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { PremiumCard, Pill } from "@/components/shared";
import { Building2, TrendingUp, Handshake, HeartHandshake, MapPin } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/client";
import type { Venture } from "@/lib/rows.platform";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Link } from "react-router-dom";

export default function PublicMarketplace() {
  const [showAuthPrompt, setShowAuthPrompt] = useState(false);
  const [showAll, setShowAll] = useState(false);

  // Fetch only approved ventures, ordered by created_at
  const { data: ventures = [], isLoading } = useQuery({
    queryKey: ["public", "ventures"],
    queryFn: async (): Promise<Venture[]> => {
      const { data, error } = await supabase
        .from("ventures")
        .select("*")
        .eq("approval_status", "approved")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  // Split into Top Ventures (first 4) and others
  const topVentures = ventures.slice(0, 4);
  const visibleVentures = showAll ? ventures : topVentures;

  return (
    <div className="flex min-h-screen flex-col bg-background selection:bg-gold/30">
      <Navbar />
      <main className="flex-1">
        <section className="bg-navy py-20 text-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
            <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight mb-6">
              Venture <span className="text-gold">Marketplace</span>
            </h1>
            <p className="text-lg text-white/80 max-w-2xl mx-auto mb-10">
              Discover and connect with high-potential youth-led ventures. Express interest directly to founders and support the next generation of innovators.
            </p>
          </div>
        </section>

        <section className="py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-12 flex items-center justify-between">
              <h2 className="font-display text-3xl font-bold text-navy">
                {showAll ? "All Live Ventures" : "Top Featured Ventures"}
              </h2>
              {ventures.length > 4 && !showAll && (
                <button 
                  onClick={() => setShowAll(true)}
                  className="text-navy font-semibold hover:text-gold transition-colors"
                >
                  View More &rarr;
                </button>
              )}
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-pulse">
                {[1,2,3,4].map(i => (
                  <div key={i} className="h-64 bg-muted/20 rounded-xl border border-border" />
                ))}
              </div>
            ) : visibleVentures.length === 0 ? (
              <div className="text-center py-20 bg-surface rounded-xl border border-border">
                <Building2 className="mx-auto size-12 text-muted-foreground/30 mb-4" />
                <h3 className="font-display text-xl font-semibold text-navy">No ventures live yet</h3>
                <p className="text-muted-foreground mt-2">Check back soon for emerging startups.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {visibleVentures.map((venture) => (
                  <PremiumCard key={venture.id} className="flex flex-col hover:shadow-xl transition-shadow duration-300 border-navy/5">
                    <div className="flex items-start gap-5 mb-5">
                      <div className="grid size-16 shrink-0 place-items-center rounded-2xl bg-navy text-white text-3xl font-display font-bold overflow-hidden shadow-sm">
                        {venture.logo_url ? (
                          <img
                            src={venture.logo_url}
                            alt={venture.business_name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          venture.business_name.charAt(0).toUpperCase()
                        )}
                      </div>
                      <div>
                        <h4 className="font-display text-2xl font-bold text-navy mb-1">
                          {venture.business_name}
                        </h4>
                        <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
                          {venture.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2.5 mb-8">
                      <Pill className="bg-navy/5 text-navy font-medium flex items-center gap-1.5">
                        <Building2 className="size-3.5" />
                        {venture.sector}
                      </Pill>
                      <Pill className="bg-emerald-50 text-emerald-700 font-medium flex items-center gap-1.5">
                        <TrendingUp className="size-3.5" />
                        <span className="capitalize">{venture.stage.replace('_', ' ')}</span>
                      </Pill>
                      {venture.location && (
                        <Pill className="bg-surface text-muted-foreground font-medium flex items-center gap-1.5 border border-border">
                          <MapPin className="size-3.5" />
                          {venture.location}
                        </Pill>
                      )}
                      {venture.is_women_led && (
                        <Pill className="bg-rose-50 text-rose-700 font-medium flex items-center gap-1.5">
                          <HeartHandshake className="size-3.5" />
                          Women-led
                        </Pill>
                      )}
                    </div>

                    <div className="mt-auto flex gap-4 border-t border-border/50 pt-5">
                      <button
                        onClick={() => setShowAuthPrompt(true)}
                        className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 bg-gold text-gold-foreground hover:bg-gold/90 shadow-elevated transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5 text-sm font-bold rounded-lg"
                      >
                        <Handshake className="size-4.5" />
                        Express Interest
                      </button>
                      <button 
                        onClick={() => setShowAuthPrompt(true)}
                        className="flex-1 py-3 px-4 bg-surface hover:bg-navy/5 border-2 border-border text-navy text-sm font-bold rounded-lg transition-all"
                      >
                        View Full Profile
                      </button>
                    </div>
                  </PremiumCard>
                ))}
              </div>
            )}
            
            {showAll && ventures.length > 4 && (
              <div className="mt-12 text-center">
                <p className="text-muted-foreground mb-4">You've reached the end of the public marketplace.</p>
                <Button variant="outline" onClick={() => setShowAuthPrompt(true)} className="border-navy/20 text-navy">
                  Sign in to discover more opportunities
                </Button>
              </div>
            )}
          </div>
        </section>
      </main>
      <Footer />

      <Dialog open={showAuthPrompt} onOpenChange={setShowAuthPrompt}>
        <DialogContent className="sm:max-w-md text-center">
          <DialogHeader>
            <DialogTitle className="text-2xl font-display mx-auto mb-2">Join to Connect</DialogTitle>
            <DialogDescription className="text-base">
              You need an account to view full venture profiles and express interest to founders.
            </DialogDescription>
          </DialogHeader>
          <div className="py-6 flex flex-col gap-3">
            <Link to="/register">
              <Button className="w-full bg-navy hover:bg-navy/90 text-white py-6 text-lg">
                Create an Account
              </Button>
            </Link>
            <Link to="/login">
              <Button variant="outline" className="w-full py-6 text-lg">
                Log In
              </Button>
            </Link>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
