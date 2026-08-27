import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import {
  PremiumCard,
  FilterPillGroup,
  DynamicActionButton,
  EmptyHint,
  Pill,
  ImageUploadField,
} from "@/components/shared";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/app/auth-context";
import { useMarketplaceListings, useCreateVenture, useCreateListing } from "@/hooks/useMarketplace";
import { Search, MapPin, Building2, TrendingUp, ArrowRight, Plus, Tag } from "lucide-react";
import { toast } from "sonner";

/* ------------------------------------------------------------------ */
/*  Marketplace Listings Directory                                    */
/* ------------------------------------------------------------------ */

const SECTOR_OPTIONS = [
  "Technology",
  "Agriculture",
  "Creative Industry",
  "Manufacturing",
  "Services",
];

const STAGE_OPTIONS: { value: string; label: string }[] = [
  { value: "idea", label: "Idea" },
  { value: "validation", label: "Validation" },
  { value: "mvp", label: "MVP" },
  { value: "early_growth", label: "Early Growth" },
  { value: "scaling", label: "Scaling" },
];

function stageLabel(value: string) {
  return STAGE_OPTIONS.find((s) => s.value === value)?.label ?? value;
}

function errorMessage(err: unknown) {
  return err instanceof Error ? err.message : "Something went wrong. Please try again.";
}

/* ------------------------------------------------------------------ */
/*  Submit-a-listing dialog (signed-in entrepreneurs only)            */
/* ------------------------------------------------------------------ */

const EMPTY_SUBMIT_FORM = {
  business_name: "",
  sector: SECTOR_OPTIONS[0],
  stage: STAGE_OPTIONS[0].value,
  location: "",
  description: "",
  website_url: "",
  logo_url: null as string | null,
  listing_title: "",
  listing_category: SECTOR_OPTIONS[0],
  listing_description: "",
  price_indicator: "",
  listing_image_url: null as string | null,
};

function SubmitListingDialog() {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_SUBMIT_FORM);
  const createVenture = useCreateVenture();
  const createListing = useCreateListing();
  const isPending = createVenture.isPending || createListing.isPending;

  const update = (patch: Partial<typeof EMPTY_SUBMIT_FORM>) => setForm((f) => ({ ...f, ...patch }));

  const handleOpenChange = (next: boolean) => {
    if (!isPending) setOpen(next);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.business_name.trim() || !form.listing_title.trim()) {
      toast.error("Venture name and listing title are required.");
      return;
    }
    try {
      const venture = await createVenture.mutateAsync({
        business_name: form.business_name.trim(),
        sector: form.sector,
        stage: form.stage,
        location: form.location.trim() || null,
        description: form.description.trim() || null,
        website_url: form.website_url.trim() || null,
        logo_url: form.logo_url,
      });
      await createListing.mutateAsync({
        venture_id: venture.id,
        title: form.listing_title.trim(),
        category: form.listing_category,
        description: form.listing_description.trim() || null,
        price_indicator: form.price_indicator.trim() || null,
        image_urls: form.listing_image_url ? [form.listing_image_url] : null,
      });
      toast.success("Listing submitted for approval!");
      setOpen(false);
      setForm(EMPTY_SUBMIT_FORM);
    } catch (err) {
      toast.error("Could not submit", { description: errorMessage(err) });
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <DynamicActionButton className="gap-2">
          <Plus className="size-4" /> Post Product/Service
        </DynamicActionButton>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">List on the Marketplace</DialogTitle>
          <DialogDescription>
            Showcase your product or service to investors and partners.
            (This will also create a Venture profile if you don't have one).
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="mt-4 space-y-8">
          {/* 1. Venture Details */}
          <div className="space-y-4">
            <h4 className="font-display text-sm font-semibold uppercase tracking-wider text-navy">
              1. Venture Details
            </h4>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <Label>Business Name *</Label>
                <Input
                  required
                  value={form.business_name}
                  onChange={(e) => update({ business_name: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label>Sector</Label>
                <Select value={form.sector} onValueChange={(val) => update({ sector: val })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SECTOR_OPTIONS.map((s) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <Label>Development Stage</Label>
                <Select value={form.stage} onValueChange={(val) => update({ stage: val })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STAGE_OPTIONS.map((s) => (
                      <SelectItem key={s.value} value={s.value}>
                        {s.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label>Location / HQ</Label>
                <Input
                  value={form.location}
                  onChange={(e) => update({ location: e.target.value })}
                  placeholder="e.g. Nairobi, Kenya"
                />
              </div>
            </div>
          </div>

          {/* 2. Listing Details */}
          <div className="space-y-4 rounded-xl border border-border bg-surface p-5">
            <h4 className="font-display text-sm font-semibold uppercase tracking-wider text-navy">
              2. Product/Service Details
            </h4>
            <div className="space-y-1">
              <Label>Listing Title *</Label>
              <Input
                required
                value={form.listing_title}
                onChange={(e) => update({ listing_title: e.target.value })}
                placeholder="e.g. Smart Irrigation Kit v2"
              />
            </div>
            <div className="space-y-1">
              <Label>Category</Label>
              <Select
                value={form.listing_category}
                onValueChange={(val) => update({ listing_category: val })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SECTOR_OPTIONS.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Description</Label>
              <Textarea
                value={form.listing_description}
                onChange={(e) => update({ listing_description: e.target.value })}
                rows={3}
                placeholder="What are you offering?..."
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <Label>Price / Indication (Optional)</Label>
                <Input
                  value={form.price_indicator}
                  onChange={(e) => update({ price_indicator: e.target.value })}
                  placeholder="e.g. $50/mo or Negotiable"
                />
              </div>
              <ImageUploadField
                label="Product Image (Optional)"
                scope="marketplace"
                value={form.listing_image_url}
                onChange={(url) => update({ listing_image_url: url })}
                hint="Landscape format works best"
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <DynamicActionButton type="submit" disabled={isPending}>
              {isPending ? "Submitting..." : "Submit for Approval"}
            </DynamicActionButton>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function Marketplace() {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchQuery.trim()), 350);
    return () => clearTimeout(t);
  }, [searchQuery]);

  const categoryFilter = selectedCategories[0];

  const { data: listings, isLoading } = useMarketplaceListings({
    category: categoryFilter,
    search: debouncedSearch || undefined,
  });

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedCategories([]);
  };

  const hasFilters = !!searchQuery || selectedCategories.length > 0;

  return (
    <AppShell
      title="Product Marketplace"
      subtitle="Discover products and services offered by youth-led ventures shaping Africa's future."
      actions={user ? <SubmitListingDialog /> : undefined}
    >
      <div className="flex flex-col lg:flex-row gap-8">
        {/* LEFT PANE: Filters */}
        <div className="lg:w-1/4 shrink-0 space-y-6">
          <div className="card-soft p-5">
            <h3 className="font-display font-semibold text-navy mb-4">Search</h3>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products..."
                className="pl-9"
              />
            </div>
          </div>

          <div className="card-soft p-5">
            <h3 className="font-display font-semibold text-navy mb-4">Category</h3>
            <FilterPillGroup
              options={SECTOR_OPTIONS}
              selected={selectedCategories}
              onChange={(vals) => setSelectedCategories(vals.length ? [vals[vals.length - 1]] : [])}
            />
          </div>

          {hasFilters && (
            <Button variant="outline" className="w-full text-xs" onClick={clearFilters}>
              Clear all filters
            </Button>
          )}
        </div>

        {/* RIGHT PANE: Directory */}
        <div className="lg:w-3/4 flex-1">
          <div className="mb-4 text-sm text-muted-foreground">
            {isLoading
              ? "Loading products..."
              : `Showing ${listings?.length ?? 0} ${(listings?.length ?? 0) === 1 ? "product" : "products"}`}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {isLoading &&
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="card-soft p-6 flex flex-col gap-4">
                  <Skeleton className="h-40 w-full rounded-lg" />
                  <Skeleton className="h-5 w-2/3" />
                  <Skeleton className="h-4 w-full" />
                </div>
              ))}

            {!isLoading && listings?.length === 0 && (
              <div className="col-span-full">
                <EmptyHint>
                  No products found. Try adjusting your filters.
                </EmptyHint>
              </div>
            )}

            {!isLoading &&
              listings?.map((listing) => (
                <PremiumCard key={listing.id} className="flex flex-col p-6 h-full group hover:shadow-xl transition-shadow duration-300">
                  {listing.image_urls && listing.image_urls.length > 0 && (
                    <div className="aspect-[4/3] rounded-lg bg-muted mb-4 overflow-hidden border border-border">
                      <img
                        src={listing.image_urls[0]}
                        alt={listing.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                  )}
                  
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <h2 className="font-display text-xl font-bold text-navy group-hover:text-gold transition-colors line-clamp-1">
                      <Link to={`/dashboard/marketplace/${listing.id}`}>
                        {listing.title}
                      </Link>
                    </h2>
                    {listing.price_indicator && (
                      <div className="text-sm font-semibold text-gold shrink-0">{listing.price_indicator}</div>
                    )}
                  </div>
                  
                  <div className="text-sm text-navy/70 font-medium mb-3 flex items-center gap-1.5">
                     <span className="opacity-60">By</span> 
                     <Link to={`/dashboard/marketplace/venture/${listing.ventures.id}`} className="text-navy hover:underline">
                        {listing.ventures?.business_name}
                     </Link>
                  </div>

                  <p className="text-sm text-muted-foreground line-clamp-3 mb-6 flex-1">
                    {listing.description}
                  </p>
                  
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-border mt-auto">
                    <div className="flex items-center gap-2">
                      <Pill tone="gold" className="capitalize text-xs">
                         {listing.category.replace(/_/g, " ")}
                      </Pill>
                    </div>
                    
                    <Button
                      asChild
                      variant="ghost"
                      className="text-navy font-semibold hover:text-gold hover:bg-gold/10 px-3"
                    >
                      <Link to={`/dashboard/marketplace/${listing.id}`}>
                        Details <ArrowRight className="ml-1 size-4" />
                      </Link>
                    </Button>
                  </div>
                </PremiumCard>
              ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
