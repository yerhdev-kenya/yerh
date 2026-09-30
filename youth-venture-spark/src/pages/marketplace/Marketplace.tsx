import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import { LikeButton } from "@/components/shared";
import {
  FilterPillGroup,
  DynamicActionButton,
  ImageUploadField,
  MultiImageUploadField,
  PaymentModal,
  ReloadButton,
} from "@/components/shared";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/app/auth-context";
import {
  useMarketplaceListings,
  useCreateVenture,
  useCreateListing,
  useMyVentures,
} from "@/hooks/useMarketplace";
import {
  Search,
  ArrowRight,
  Plus,
  PackageCheck,
  Tag,
  ExternalLink,
  FolderKanban,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { getEffectiveWebsiteUrl } from "@/lib/marketplace-url";

/* ------------------------------------------------------------------ */
/*  Product Marketplace Directory (Dashboard Version)                 */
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

function errorMessage(err: unknown) {
  return err instanceof Error ? err.message : "Something went wrong. Please try again.";
}

/* ------------------------------------------------------------------ */
/*  Submit-a-listing dialog (signed-in entrepreneurs only)            */
/* ------------------------------------------------------------------ */

function SubmitListingDialog() {
  const [open, setOpen] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [showNoVentureModal, setShowNoVentureModal] = useState(false);
  const [hasPaid, setHasPaid] = useState(
    () => localStorage.getItem("has_paid_marketplace_fast_track") === "true",
  );

  const { data: ventures } = useMyVentures();
  const createListing = useCreateListing();
  const navigate = useNavigate();

  const handleOpenAttempt = (isOpen: boolean) => {
    if (isOpen) {
      if (!ventures || ventures.length === 0) {
        setShowNoVentureModal(true);
        return;
      }
      if (!hasPaid) {
        setShowPayment(true);
        return;
      }
    }
    setOpen(isOpen);
  };

  const handlePaymentSuccess = () => {
    localStorage.setItem("has_paid_marketplace_fast_track", "true");
    setHasPaid(true);
    setShowPayment(false);
    setOpen(true);
  };

  const [form, setForm] = useState({
    venture_id: "",
    title: "",
    category: "Technology",
    description: "",
    price_indicator: "",
    external_redirect_url: "",
    image_urls: [] as string[],
  });

  const update = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.venture_id) return toast.error("Please select a venture.");
    if (!form.title.trim()) return toast.error("Title is required.");

    try {
      await createListing.mutateAsync({
        venture_id: form.venture_id,
        title: form.title.trim(),
        category: form.category,
        description: form.description.trim() || null,
        price_indicator: form.price_indicator.trim() || null,
        external_redirect_url: form.external_redirect_url.trim() || null,
        image_urls: form.image_urls.length > 0 ? form.image_urls : null,
      });
      toast.success("Product listed successfully! Pending approval.");
      setOpen(false);
      setForm({
        venture_id: "",
        title: "",
        category: "Technology",
        description: "",
        price_indicator: "",
        external_redirect_url: "",
        image_urls: [] as string[],
      });
    } catch (err) {
      toast.error((err as Error).message || "Failed to list product.");
    }
  };

  return (
    <>
      <PaymentModal
        isOpen={showPayment}
        title="Marketplace Access Fee"
        description="To list products and services on the marketplace, a one-time fast-track fee of 1,000 KES is required if you haven't completed the virtual incubation pathway."
        amount={1000}
        onSuccess={handlePaymentSuccess}
        onCancel={() => setShowPayment(false)}
      />

      <Dialog open={showNoVentureModal} onOpenChange={setShowNoVentureModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-navy">
              <FolderKanban className="size-5 text-gold" />
              Create a Venture First
            </DialogTitle>
            <DialogDescription className="pt-2 text-sm leading-relaxed text-muted-foreground">
              To list a product or service on the Innovation Marketplace, you must first create your
              venture. All products and offerings are tied directly to an active venture profile.
            </DialogDescription>
          </DialogHeader>
          <div className="py-2">
            <div className="rounded-lg bg-navy/5 p-4 border border-navy/10 text-xs text-navy space-y-1.5">
              <div className="font-semibold text-sm text-navy">Why create a venture first?</div>
              <ul className="list-disc pl-4 space-y-1 text-muted-foreground">
                <li>Showcases your startup brand & logo alongside your products</li>
                <li>Enables prospective buyers and partners to explore your venture profile</li>
                <li>Connects you with the 8-Stage Incubation Pathway</li>
              </ul>
            </div>
          </div>
          <DialogFooter className="flex gap-2 sm:justify-end">
            <Button variant="outline" onClick={() => setShowNoVentureModal(false)}>
              Cancel
            </Button>
            <Button
              className="bg-navy text-white hover:bg-navy/90"
              onClick={() => {
                setShowNoVentureModal(false);
                navigate("/projects");
              }}
            >
              Create a Venture
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={open} onOpenChange={handleOpenAttempt}>
        <DialogTrigger asChild>
          <Button className="bg-gold text-navy hover:bg-gold/90 rounded-sm">
            <Plus className="mr-2 size-4" /> Post Product
          </Button>
        </DialogTrigger>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl rounded-sm">
          <DialogHeader>
            <DialogTitle>List a New Product</DialogTitle>
            <DialogDescription>Products must belong to one of your ventures.</DialogDescription>
          </DialogHeader>

          {!ventures || ventures.length === 0 ? (
            <div className="py-6 text-center space-y-4">
              <p className="text-muted-foreground">
                You need to create a venture before you can list products.
              </p>
              <Button
                onClick={() => navigate("/projects")}
                className="bg-navy text-white rounded-sm hover:bg-navy/90"
              >
                Manage My Ventures
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div className="space-y-1">
                <Label>Select Venture</Label>
                <Select
                  value={form.venture_id}
                  onValueChange={(val) => update({ venture_id: val })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select one of your ventures..." />
                  </SelectTrigger>
                  <SelectContent>
                    {ventures.map((v) => (
                      <SelectItem key={v.id} value={v.id}>
                        {v.business_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label>Product Title</Label>
                <Input
                  required
                  value={form.title}
                  onChange={(e) => update({ title: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label>Category</Label>
                <Select value={form.category} onValueChange={(val) => update({ category: val })}>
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
                  value={form.description}
                  onChange={(e) => update({ description: e.target.value })}
                  rows={3}
                />
              </div>
              <div className="space-y-1">
                <Label>Price Indication</Label>
                <Input
                  value={form.price_indicator}
                  onChange={(e) => update({ price_indicator: e.target.value })}
                  placeholder="$50 or Negotiable"
                />
              </div>
              <div className="space-y-1">
                <Label>Website or Store Link (Optional)</Label>
                <Input
                  type="url"
                  value={form.external_redirect_url}
                  onChange={(e) => update({ external_redirect_url: e.target.value })}
                  placeholder="https://example.com/product (defaults to venture website)"
                />
              </div>
              <div className="space-y-1">
                <ImageUploadField
                  label="Product Image"
                  scope="own"
                  value={form.image_urls?.[0] ?? ""}
                  onChange={(url) => update({ image_urls: url ? [url] : [] })}
                />
              </div>
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setOpen(false)}
                  className="rounded-sm"
                >
                  Cancel
                </Button>
                <DynamicActionButton
                  type="submit"
                  disabled={createListing.isPending}
                  className="rounded-sm"
                >
                  {createListing.isPending ? "Submitting..." : "Submit for Approval"}
                </DynamicActionButton>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </>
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
      title="Internal Marketplace"
      subtitle="Discover products and services offered by youth-led ventures."
      actions={
        user ? (
          <div className="flex items-center gap-2">
            <ReloadButton queryKeys={[["marketplace_listings"], ["my_ventures"]]} showLabel />
            <SubmitListingDialog />
          </div>
        ) : undefined
      }
    >
      <div className="flex flex-col lg:flex-row gap-8">
        {/* LEFT PANE: Filters */}
        <div className="lg:w-1/4 shrink-0 space-y-6">
          <div className="bg-white border border-border rounded-sm p-5 shadow-sm">
            <h3 className="font-display font-semibold text-navy mb-4">Search</h3>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products..."
                className="pl-9 rounded-sm"
              />
            </div>
          </div>

          <div className="bg-white border border-border rounded-sm p-5 shadow-sm">
            <h3 className="font-display font-semibold text-navy mb-4">Category</h3>
            <FilterPillGroup
              options={SECTOR_OPTIONS}
              selected={selectedCategories}
              onChange={(vals) => setSelectedCategories(vals.length ? [vals[vals.length - 1]] : [])}
            />
          </div>

          {hasFilters && (
            <Button variant="outline" className="w-full text-xs rounded-sm" onClick={clearFilters}>
              Clear all filters
            </Button>
          )}
        </div>

        {/* RIGHT PANE: Clean Product Grid */}
        <div className="lg:w-3/4 flex-1">
          <div className="mb-4 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            {isLoading
              ? "Loading products..."
              : `Showing ${listings?.length ?? 0} ${(listings?.length ?? 0) === 1 ? "product" : "products"}`}
          </div>

          <div className="flex flex-col gap-5">
            {isLoading && (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-64 bg-muted/20 rounded-sm border border-border animate-pulse"
                  />
                ))}
              </div>
            )}

            {!isLoading && (listings?.length ?? 0) === 0 && (
              <div className="bg-white border border-border p-12 text-center rounded-sm">
                <PackageCheck className="mx-auto size-12 text-muted-foreground/30 mb-4" />
                <h3 className="font-display text-lg font-semibold text-navy">No products found</h3>
                <p className="text-muted-foreground mt-2">
                  Try adjusting your filters or search query.
                </p>
              </div>
            )}

            {!isLoading && (listings?.length ?? 0) > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {listings?.map((listing) => {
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
                          <Link to={`/marketplace/product/${listing.id}`}>{listing.title}</Link>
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
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
