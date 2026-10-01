import { useMemo, useState } from "react";
import { PublicPageShell } from "@/components/layout";
import { Search, Tag, ArrowRight, ExternalLink } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/client";
import type { MarketplaceListing, Venture } from "@/lib/rows.platform";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { usePageHeroImages } from "@/hooks/useSiteContent";
import { HeroMedia } from "@/components/shared/HeroMedia";
import { PartnersMarquee } from "@/components/landing/PartnersMarquee";
import { LikeButton } from "@/components/shared";
import { getEffectiveWebsiteUrl } from "@/lib/marketplace-url";

export default function PublicMarketplace() {
  const heroes = usePageHeroImages();
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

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

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(listings.map((l) => l.category)))],
    [listings],
  );

  const filteredListings = useMemo(() => {
    const term = search.trim().toLowerCase();
    return listings.filter((listing) => {
      const matchesCategory = activeCategory === "All" || listing.category === activeCategory;
      const matchesSearch =
        !term ||
        listing.title.toLowerCase().includes(term) ||
        (listing.description ?? "").toLowerCase().includes(term);
      return matchesCategory && matchesSearch;
    });
  }, [listings, activeCategory, search]);

  const featured = filteredListings[0];
  const gridListings = filteredListings.slice(1);

  return (
    <PublicPageShell>
      {/* Hero Section */}
      <div className="relative bg-navy py-16 lg:py-24 overflow-hidden">
        {/* Background Product Image */}
        <div className="absolute inset-0 z-0">
          <HeroMedia
            src={heroes.marketplace}
            alt="Business Innovation"
            className="w-full h-full object-cover mix-blend-overlay opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy/80 to-transparent" />
        </div>

        <div className="relative z-10 container mx-auto px-4 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-12">
          <div className="flex-1">
            <h1 className="font-display text-4xl lg:text-6xl font-bold text-white leading-tight">
              Discover <span className="text-gold">Products</span>
            </h1>
          </div>
          <div className="flex-1">
            <p className="text-white/80 text-lg lg:text-xl border-l-4 border-gold pl-6 py-2 leading-relaxed">
              Explore innovative, market-ready solutions built by the next generation of African
              entrepreneurs. From agritech to consumer goods, find exactly what you need.
            </p>
          </div>
        </div>
      </div>

      <PartnersMarquee />

      <main className="container mx-auto px-4 lg:px-8 py-12 flex-grow">
        <div className="flex flex-col lg:flex-row gap-10">
          {/* Sidebar Filters */}
          <aside className="lg:w-64 shrink-0">
            <div className="sticky top-24 space-y-8">
              <div>
                <h3 className="font-display text-sm uppercase tracking-widest font-bold text-navy mb-4 border-b border-border pb-2">
                  Search
                </h3>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search listings..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full h-10 pl-10 pr-4 rounded-sm border border-border focus:border-gold focus:ring-1 focus:ring-gold outline-none text-sm"
                  />
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground size-4" />
                </div>
              </div>

              <div>
                <h3 className="font-display text-sm uppercase tracking-widest font-bold text-navy mb-4 border-b border-border pb-2">
                  Categories
                </h3>
                <ul className="space-y-1">
                  {categories.map((cat) => (
                    <li key={cat}>
                      <button
                        onClick={() => setActiveCategory(cat)}
                        className={`w-full text-left px-3 py-2 text-sm font-medium transition-colors rounded-sm ${
                          activeCategory === cat
                            ? "bg-navy text-white"
                            : "text-muted-foreground hover:bg-navy/5 hover:text-navy"
                        }`}
                      >
                        {cat.replace(/_/g, " ")}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </aside>

          {/* Product Feed */}
          <div className="flex-1">
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 animate-pulse">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="h-64 bg-muted/20 rounded-sm border border-border" />
                ))}
              </div>
            ) : filteredListings.length === 0 ? (
              <div className="text-center py-20 bg-surface rounded-sm border border-border">
                <Tag className="size-12 mx-auto mb-4 text-muted-foreground/30" />
                <h3 className="font-display text-xl font-bold text-navy mb-2">No products found</h3>
                <p className="text-muted-foreground">Try adjusting your search or filters.</p>
              </div>
            ) : (
              <div className="space-y-12">
                {/* Featured Product */}
                {featured && (
                  <section>
                    <h2 className="font-display text-xl font-bold text-navy mb-6 uppercase tracking-wider text-sm border-b border-border pb-2">
                      Featured Innovation
                    </h2>
                    <div className="flex flex-col md:flex-row bg-white border border-border rounded-sm hover:shadow-lg transition-shadow duration-300">
                      <div className="md:w-1/2 aspect-video md:aspect-auto bg-muted relative">
                        {featured.image_urls && featured.image_urls.length > 0 ? (
                          <img
                            src={featured.image_urls[0]}
                            alt={featured.title}
                            className="w-full h-full object-cover absolute inset-0 rounded-l-sm"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-navy/5 text-navy/20">
                            <Tag className="size-16" />
                          </div>
                        )}
                      </div>
                      <div className="p-8 md:w-1/2 flex flex-col justify-center">
                        <span className="text-xs font-bold text-navy/50 uppercase tracking-widest mb-3">
                          {featured.category.replace(/_/g, " ")}
                        </span>
                        <h3 className="font-display text-3xl font-bold text-navy mb-2 leading-tight">
                          {featured.title}
                        </h3>
                        <div className="text-sm font-semibold text-gold mb-4">
                          {featured.price_indicator || "Contact for Pricing"}
                        </div>
                        <p className="text-muted-foreground mb-6 line-clamp-3">
                          {featured.description}
                        </p>
                        <div className="flex items-center gap-3 mb-6">
                          {featured.ventures?.logo_url ? (
                            <img
                              src={featured.ventures.logo_url}
                              alt=""
                              className="size-10 rounded-sm object-cover"
                            />
                          ) : (
                            <div className="size-10 rounded-sm bg-navy flex items-center justify-center text-white font-bold">
                              {featured.ventures?.business_name.charAt(0)}
                            </div>
                          )}
                          <div>
                            <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">
                              Built by
                            </p>
                            <p className="text-sm text-navy font-bold">
                              {featured.ventures?.business_name}
                            </p>
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-3">
                          <Button
                            asChild
                            className="bg-navy rounded-sm text-white hover:bg-navy/90 group"
                          >
                            <Link to={`/marketplace/product/${featured.id}`}>
                              View Details
                              <ArrowRight className="ml-2 size-4 group-hover:translate-x-1 transition-transform" />
                            </Link>
                          </Button>
                          {getEffectiveWebsiteUrl(featured) && (
                            <Button
                              asChild
                              variant="outline"
                              className="rounded-sm border-gold/60 text-navy hover:bg-gold/10"
                            >
                              <a
                                href={getEffectiveWebsiteUrl(featured)!}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                <ExternalLink className="mr-2 size-4" /> Visit Website
                              </a>
                            </Button>
                          )}
                          <LikeButton id={featured.id} type="product" />
                        </div>
                      </div>
                    </div>
                  </section>
                )}

                {/* Grid of Other Products */}
                {gridListings.length > 0 && (
                  <section>
                    <h2 className="font-display text-xl font-bold text-navy mb-6 uppercase tracking-wider text-sm border-b border-border pb-2">
                      Discover More
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                      {gridListings.map((listing) => {
                        const websiteUrl = getEffectiveWebsiteUrl(listing);
                        return (
                          <div
                            key={listing.id}
                            className="relative flex flex-col bg-white border border-border rounded-sm hover:shadow-lg transition-shadow duration-300 p-4 group"
                          >
                            <Link
                              to={`/marketplace/product/${listing.id}`}
                              className="absolute inset-0 z-0"
                            />
                            <div className="aspect-[4/3] bg-muted mb-4 overflow-hidden relative pointer-events-none">
                              {listing.image_urls && listing.image_urls.length > 0 ? (
                                <img
                                  src={listing.image_urls[0]}
                                  alt={listing.title}
                                  className="w-full h-full object-cover absolute inset-0 group-hover:scale-105 transition-transform duration-500 rounded-sm"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center bg-navy/5 text-navy/20 rounded-sm">
                                  <Tag className="size-12" />
                                </div>
                              )}
                            </div>

                            <div className="flex flex-col mb-4">
                              <h3 className="font-display text-lg font-bold text-navy group-hover:text-gold transition-colors line-clamp-1">
                                <Link to={`/marketplace/product/${listing.id}`}>
                                  {listing.title}
                                </Link>
                              </h3>
                              {listing.price_indicator && (
                                <div className="text-xs font-semibold text-gold mt-1">
                                  {listing.price_indicator}
                                </div>
                              )}
                            </div>

                            <div className="text-xs text-navy/70 font-medium mb-3 flex items-center gap-1.5 border-l-2 border-gold pl-2 relative z-10">
                              <span className="opacity-60">By</span>
                              <span className="text-navy font-bold hover:text-gold transition-colors">
                                <Link to={`/marketplace/venture/${listing.venture_id}`}>
                                  {listing.ventures?.business_name}
                                </Link>
                              </span>
                            </div>

                            <p className="text-sm text-muted-foreground line-clamp-3 mb-6 flex-1">
                              {listing.description}
                            </p>

                            <div className="flex flex-wrap items-center justify-between gap-2 pt-4 border-t border-border mt-auto">
                              <div className="flex items-center gap-2">
                                <span className="text-[10px] font-bold text-navy/50 uppercase tracking-widest">
                                  {listing.category.replace(/_/g, " ")}
                                </span>
                                <LikeButton id={listing.id} type="product" />
                              </div>

                              <div className="flex items-center gap-1.5 relative z-10">
                                {websiteUrl && (
                                  <Button
                                    asChild
                                    variant="outline"
                                    size="sm"
                                    className="h-8 rounded-sm text-xs border-border hover:border-gold hover:text-gold px-2.5"
                                  >
                                    <a href={websiteUrl} target="_blank" rel="noopener noreferrer">
                                      <ExternalLink className="mr-1 size-3" /> Website
                                    </a>
                                  </Button>
                                )}
                                <Button
                                  asChild
                                  variant="ghost"
                                  size="sm"
                                  className="h-8 text-navy rounded-sm font-semibold hover:text-gold hover:bg-gold/10 px-2.5 text-xs"
                                >
                                  <Link to={`/marketplace/product/${listing.id}`}>
                                    Details <ArrowRight className="ml-1 size-3" />
                                  </Link>
                                </Button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                )}
              </div>
            )}
          </div>
        </div>
      </main>
    </PublicPageShell>
  );
}
