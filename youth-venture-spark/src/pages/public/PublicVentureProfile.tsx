import { useParams, Link } from "react-router-dom";
import { PublicPageShell } from "@/components/layout/PublicPageShell";
import { Pill, EmptyHint, LikeButton } from "@/components/shared";
import { Skeleton } from "@/components/ui/skeleton";
import { useVenture, useVentureListings } from "@/hooks/useMarketplace";
import {
  Building2,
  MapPin,
  Tag,
  ArrowRight,
  ArrowLeft,
  PackageCheck,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { getEffectiveWebsiteUrl, normalizeExternalUrl } from "@/lib/marketplace-url";

export default function PublicVentureProfile() {
  const { id } = useParams();
  const { data: venture, isLoading: ventureLoading } = useVenture(id);
  const { data: listings, isLoading: listingsLoading } = useVentureListings(id);

  if (ventureLoading) {
    return (
      <PublicPageShell>
        <div className="container mx-auto px-4 lg:px-8 py-24 space-y-6">
          <Skeleton className="h-64 w-full rounded-sm" />
          <Skeleton className="h-12 w-1/3" />
          <Skeleton className="h-6 w-2/3" />
        </div>
      </PublicPageShell>
    );
  }

  if (!venture) {
    return (
      <PublicPageShell>
        <div className="container mx-auto px-4 lg:px-8 py-24">
          <Link
            to="/marketplace"
            className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-navy transition-colors mb-6"
          >
            <ArrowLeft className="mr-1.5 size-4" /> Back to Marketplace
          </Link>
          <EmptyHint>We couldn't find this venture, or it has been removed.</EmptyHint>
        </div>
      </PublicPageShell>
    );
  }

  const approvedListings = (listings ?? []).filter((l) => l.approval_status === "approved");

  return (
    <PublicPageShell>
      {/* Venture Hero */}
      <section className="bg-surface border-b border-border py-16 lg:py-24">
        <div className="container mx-auto px-4 lg:px-8">
          <Link
            to="/marketplace"
            className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-navy transition-colors mb-8"
          >
            <ArrowLeft className="mr-1.5 size-4" /> Back to Marketplace
          </Link>

          <div className="flex flex-col md:flex-row gap-8 items-start">
            {venture.logo_url ? (
              <img
                src={venture.logo_url}
                alt={venture.business_name}
                className="size-32 md:size-48 rounded-sm object-cover shadow-md border border-border shrink-0"
              />
            ) : (
              <div className="grid size-32 md:size-48 place-items-center rounded-sm bg-navy text-6xl font-bold text-white shadow-md shrink-0">
                {venture.business_name.charAt(0).toUpperCase()}
              </div>
            )}

            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-4 mb-4 text-xs font-bold uppercase tracking-widest text-navy/50">
                <span>{venture.sector}</span>
                <span>|</span>
                <span className="text-gold">{venture.stage}</span>
              </div>
              <div className="flex flex-wrap items-center gap-4 mb-6">
                <h1 className="font-display text-4xl md:text-5xl font-bold text-navy leading-tight">
                  {venture.business_name}
                </h1>
                <LikeButton id={venture.id} type="venture" />
              </div>
              <p className="text-lg text-muted-foreground max-w-3xl leading-relaxed whitespace-pre-wrap">
                {venture.description || "No description provided."}
              </p>

              <div className="flex flex-wrap items-center gap-x-8 gap-y-3 mt-8">
                {venture.location && (
                  <div className="flex items-center gap-2 text-sm font-semibold text-navy">
                    <MapPin className="size-5 text-gold" /> {venture.location}
                  </div>
                )}
                {venture.website_url && (
                  <a
                    href={normalizeExternalUrl(venture.website_url)!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-semibold text-navy hover:text-gold transition-colors flex items-center gap-2"
                  >
                    <Building2 className="size-5 text-gold" /> Visit Website
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Venture Products Section */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="flex items-center justify-between border-b border-border pb-4 mb-12">
            <h2 className="font-display text-2xl font-bold text-navy uppercase tracking-wider text-sm">
              Products by {venture.business_name}
            </h2>
            <Pill tone="gold" className="rounded-sm font-bold">
              {approvedListings.length} Listings
            </Pill>
          </div>

          {listingsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-96 w-full rounded-sm" />
              ))}
            </div>
          ) : approvedListings.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {approvedListings.map((listing) => {
                const websiteUrl = getEffectiveWebsiteUrl({
                  ...listing,
                  ventures: venture,
                });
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
                        <Link to={`/marketplace/product/${listing.id}`}>{listing.title}</Link>
                      </h3>
                      {listing.price_indicator && (
                        <div className="text-xs font-semibold text-gold mt-1">
                          {listing.price_indicator}
                        </div>
                      )}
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
          ) : (
            <div className="bg-surface border border-border p-16 text-center rounded-sm">
              <PackageCheck className="mx-auto size-16 text-muted-foreground/30 mb-6" />
              <h3 className="font-display text-xl font-bold text-navy mb-2">No active products</h3>
              <p className="text-muted-foreground max-w-md mx-auto">
                {venture.business_name} hasn't listed any approved products on the marketplace yet.
              </p>
            </div>
          )}
        </div>
      </section>
    </PublicPageShell>
  );
}
