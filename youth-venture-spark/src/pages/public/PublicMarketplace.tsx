import { useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { PremiumCard, Pill } from "@/components/shared";
import { Handshake, HeartHandshake, MapPin, Tag } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/client";
import type { MarketplaceListing, Venture } from "@/lib/rows.platform";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Link } from "react-router-dom";

export default function PublicMarketplace() {
  const [showAuthPrompt, setShowAuthPrompt] = useState(false);
  const [showAll, setShowAll] = useState(false);

  // Fetch only approved listings, ordered by created_at
  const { data: listings = [], isLoading } = useQuery({
    queryKey: ["public", "marketplace_listings"],
    queryFn: async (): Promise<(MarketplaceListing & { ventures: Venture })[]> => {
      const { data, error } = await supabase
        .from("marketplace_listings")
        .select("*, ventures(*)")
        .eq("approval_status", "approved")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as unknown as (MarketplaceListing & { ventures: Venture })[];
    },
  });

  // Split into Top Listings (first 6) and others
  const topListings = listings.slice(0, 6);
  const visibleListings = showAll ? listings : topListings;

  return (
    <div className="flex min-h-screen flex-col bg-background selection:bg-gold/30">
      <Navbar />
      <main className="flex-1">
        <section className="bg-navy py-20 text-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
            <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight mb-6">
              Product <span className="text-gold">Marketplace</span>
            </h1>
            <p className="text-lg text-white/80 max-w-2xl mx-auto mb-10">
              Discover products and services offered by high-potential youth-led ventures. Support the next generation of innovators directly.
            </p>
          </div>
        </section>

        <section className="py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-12 flex items-center justify-between">
              <h2 className="font-display text-3xl font-bold text-navy">
                {showAll ? "All Listings" : "Top Featured Products"}
              </h2>
              {listings.length > 6 && !showAll && (
                <button 
                  onClick={() => setShowAll(true)}
                  className="text-navy font-semibold hover:text-gold transition-colors"
                >
                  View More &rarr;
                </button>
              )}
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 animate-pulse">
                {[1,2,3,4,5,6].map(i => (
                  <div key={i} className="h-64 bg-muted/20 rounded-xl border border-border" />
                ))}
              </div>
            ) : visibleListings.length === 0 ? (
              <div className="text-center py-20 bg-surface rounded-xl border border-border">
                <Tag className="mx-auto size-12 text-muted-foreground/30 mb-4" />
                <h3 className="font-display text-xl font-semibold text-navy">No products listed yet</h3>
                <p className="text-muted-foreground mt-2">Check back soon for emerging products and services.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {visibleListings.map((listing) => (
                  <PremiumCard key={listing.id} className="flex flex-col hover:shadow-xl transition-shadow duration-300 border-navy/5 p-6 h-full">
                    {listing.image_urls && listing.image_urls.length > 0 && (
                      <div className="aspect-[4/3] rounded-lg bg-muted mb-4 overflow-hidden border border-border">
                        <img
                          src={listing.image_urls[0]}
                          alt={listing.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    
                    <div className="flex items-start justify-between gap-4 mb-2">
                      <h3 className="font-display text-xl font-semibold text-navy line-clamp-1">{listing.title}</h3>
                      {listing.price_indicator && (
                        <div className="text-sm font-semibold text-gold shrink-0">{listing.price_indicator}</div>
                      )}
                    </div>
                    
                    <div className="text-sm text-navy/70 font-medium mb-3 flex items-center gap-1.5">
                       <span className="opacity-60">By</span> 
                       <span className="text-navy">{listing.ventures?.business_name}</span>
                    </div>

                    <p className="text-sm text-muted-foreground line-clamp-3 mb-6 flex-1">
                      {listing.description}
                    </p>
                    
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-border mt-auto">
                      <div className="flex items-center gap-2">
                        <Pill tone="gold" className="capitalize text-xs">
                           {listing.category.replace(/_/g, " ")}
                        </Pill>
                        {listing.availability && (
                          <Pill tone="success" className="capitalize text-xs">
                             {listing.availability.replace(/_/g, " ")}
                          </Pill>
                        )}
                      </div>
                      
                      <Button
                        variant="ghost"
                        className="text-navy font-semibold hover:text-gold hover:bg-gold/10 px-3"
                        onClick={() => setShowAuthPrompt(true)}
                      >
                        Details
                      </Button>
                    </div>
                  </PremiumCard>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Auth Prompt Modal */}
        <Dialog open={showAuthPrompt} onOpenChange={setShowAuthPrompt}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="font-display text-2xl text-navy">Join to View Details</DialogTitle>
              <DialogDescription className="text-base">
                Sign in or create an account to view full product details, contact the founders, and explore all marketplace offerings.
              </DialogDescription>
            </DialogHeader>
            <div className="flex flex-col gap-3 mt-4">
              <Button asChild size="lg" className="bg-navy text-navy-foreground hover:bg-navy/90 w-full text-base">
                <Link to="/login">Sign In</Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="w-full text-base">
                <Link to="/login">Create Account</Link>
              </Button>
            </div>
            <DialogFooter className="sm:justify-center mt-2">
              <p className="text-sm text-muted-foreground">
                Want to list your own product? <Link to="/login" className="text-gold font-semibold hover:underline">Apply as an entrepreneur</Link>
              </p>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </main>
      <Footer />
    </div>
  );
}
