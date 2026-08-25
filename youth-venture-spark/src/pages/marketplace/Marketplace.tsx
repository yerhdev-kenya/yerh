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
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/app/auth-context";
import { useVentures, useCreateVenture, useCreateListing } from "@/hooks/useMarketplace";
import { Search, MapPin, Building2, TrendingUp, ArrowRight, Plus } from "lucide-react";
import { toast } from "sonner";

/* ------------------------------------------------------------------ */
/*  Venture Directory (LinkedIn Company Page Model)                   */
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
/*  Submit-a-venture dialog (signed-in entrepreneurs only)            */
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

function SubmitVentureDialog() {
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
      toast.success("Submitted for review", {
        description:
          "Your venture and listing are pending admin approval before they appear on the marketplace.",
      });
      setForm(EMPTY_SUBMIT_FORM);
      setOpen(false);
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <>
      <DynamicActionButton onClick={() => setOpen(true)}>
        <Plus className="mr-2 size-4" />
        List your venture
      </DynamicActionButton>

      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Submit your venture</DialogTitle>
            <DialogDescription>
              Tell us about your venture and its first listing. An admin reviews every submission
              before it goes live on the marketplace.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-3">
              <h4 className="text-sm font-semibold text-navy">About your venture</h4>
              <div className="space-y-1.5">
                <Label htmlFor="business_name">Venture name</Label>
                <Input
                  id="business_name"
                  value={form.business_name}
                  onChange={(e) => update({ business_name: e.target.value })}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Sector</Label>
                  <Select value={form.sector} onValueChange={(v) => update({ sector: v })}>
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
                <div className="space-y-1.5">
                  <Label>Stage</Label>
                  <Select value={form.stage} onValueChange={(v) => update({ stage: v })}>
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
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="location">Location</Label>
                <Input
                  id="location"
                  value={form.location}
                  onChange={(e) => update({ location: e.target.value })}
                  placeholder="e.g. Nairobi, Kenya"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="website_url">Website (optional)</Label>
                <Input
                  id="website_url"
                  value={form.website_url}
                  onChange={(e) => update({ website_url: e.target.value })}
                  placeholder="https://"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="description">About</Label>
                <Textarea
                  id="description"
                  value={form.description}
                  onChange={(e) => update({ description: e.target.value })}
                  rows={3}
                />
              </div>
              <ImageUploadField
                label="Venture logo (optional)"
                value={form.logo_url}
                onChange={(url) => update({ logo_url: url })}
                hint="Square images work best. If you skip this, the YERH logo is shown instead."
              />
            </div>

            <div className="space-y-3 border-t border-border pt-4">
              <h4 className="text-sm font-semibold text-navy">Your first listing</h4>
              <div className="space-y-1.5">
                <Label htmlFor="listing_title">Product / service title</Label>
                <Input
                  id="listing_title"
                  value={form.listing_title}
                  onChange={(e) => update({ listing_title: e.target.value })}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Category</Label>
                  <Select
                    value={form.listing_category}
                    onValueChange={(v) => update({ listing_category: v })}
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
                <div className="space-y-1.5">
                  <Label htmlFor="price_indicator">Price indicator</Label>
                  <Input
                    id="price_indicator"
                    value={form.price_indicator}
                    onChange={(e) => update({ price_indicator: e.target.value })}
                    placeholder="e.g. KES 5,000"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="listing_description">Description</Label>
                <Textarea
                  id="listing_description"
                  value={form.listing_description}
                  onChange={(e) => update({ listing_description: e.target.value })}
                  rows={3}
                />
              </div>
              <ImageUploadField
                label="Product photo (optional)"
                value={form.listing_image_url}
                onChange={(url) => update({ listing_image_url: url })}
                hint="A clear photo helps buyers. Skipping it shows the YERH logo instead."
              />
            </div>

            <DialogFooter>
              <DynamicActionButton type="submit" loading={isPending} disabled={isPending}>
                Submit for review
              </DynamicActionButton>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  Marketplace page                                                  */
/* ------------------------------------------------------------------ */

export default function Marketplace() {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedSectors, setSelectedSectors] = useState<string[]>([]);
  const [selectedStageLabels, setSelectedStageLabels] = useState<string[]>([]);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchQuery.trim()), 350);
    return () => clearTimeout(t);
  }, [searchQuery]);

  const sectorFilter = selectedSectors[0];
  const stageFilter = STAGE_OPTIONS.find((s) => s.label === selectedStageLabels[0])?.value;

  const { data: ventures, isLoading } = useVentures({
    sector: sectorFilter,
    stage: stageFilter,
    search: debouncedSearch || undefined,
  });

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedSectors([]);
    setSelectedStageLabels([]);
  };

  const hasFilters = !!searchQuery || selectedSectors.length > 0 || selectedStageLabels.length > 0;

  return (
    <AppShell
      title="Ecosystem Marketplace"
      subtitle="Discover and connect with youth-led ventures shaping Africa's future."
      actions={user ? <SubmitVentureDialog /> : undefined}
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
              options={SECTOR_OPTIONS}
              selected={selectedSectors}
              onChange={(vals) => setSelectedSectors(vals.length ? [vals[vals.length - 1]] : [])}
            />
          </div>

          <div className="card-soft p-5">
            <h3 className="font-display font-semibold text-navy mb-4">Venture Stage</h3>
            <FilterPillGroup
              options={STAGE_OPTIONS.map((s) => s.label)}
              selected={selectedStageLabels}
              onChange={(vals) =>
                setSelectedStageLabels(vals.length ? [vals[vals.length - 1]] : [])
              }
            />
          </div>

          {!user && (
            <EmptyHint>
              <Link to="/login" className="font-medium text-navy hover:text-gold">
                Sign in
              </Link>{" "}
              to list your own venture on the marketplace.
            </EmptyHint>
          )}
        </div>

        {/* RIGHT PANE: Venture Directory */}
        <div className="lg:w-3/4 flex-1">
          <div className="mb-4 text-sm text-muted-foreground">
            {isLoading
              ? "Loading ventures…"
              : `Showing ${ventures?.length ?? 0} ${(ventures?.length ?? 0) === 1 ? "venture" : "ventures"}`}
          </div>

          <div className="flex flex-col gap-5">
            {isLoading &&
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="card-soft p-6 flex gap-6">
                  <Skeleton className="size-20 rounded-lg shrink-0" />
                  <div className="flex-1 space-y-3">
                    <Skeleton className="h-5 w-1/3" />
                    <Skeleton className="h-4 w-2/3" />
                    <Skeleton className="h-4 w-1/2" />
                  </div>
                </div>
              ))}

            {!isLoading &&
              ventures?.map((venture) => (
                <PremiumCard key={venture.id} className="p-0">
                  <div className="flex flex-col sm:flex-row p-6 gap-6">
                    {/* Logo Avatar */}
                    {venture.logo_url ? (
                      <img
                        src={venture.logo_url}
                        alt={venture.business_name}
                        className="size-20 shrink-0 rounded-lg object-cover shadow-md"
                      />
                    ) : (
                      <div className="grid size-20 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-navy to-navy/70 text-3xl font-bold text-white shadow-md">
                        {venture.business_name.charAt(0).toUpperCase()}
                      </div>
                    )}

                    {/* Main Info */}
                    <div className="flex-1">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h2 className="font-display text-xl font-bold text-navy hover:text-gold transition-colors">
                            <Link to={`/dashboard/marketplace/venture/${venture.id}`}>
                              {venture.business_name}
                            </Link>
                          </h2>
                          {venture.description && (
                            <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                              {venture.description}
                            </p>
                          )}
                        </div>
                        <Link
                          to={`/dashboard/marketplace/venture/${venture.id}`}
                          className="hidden sm:block shrink-0"
                        >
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
                          {stageLabel(venture.stage)}
                        </div>
                        {venture.location && (
                          <div className="flex items-center gap-1.5">
                            <MapPin className="size-4 text-navy/50" />
                            {venture.location}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Bottom Metrics Bar */}
                  <div className="bg-surface border-t border-border px-6 py-3 flex flex-wrap items-center gap-3 text-sm">
                    {venture.is_women_led && <Pill tone="gold">Women-led</Pill>}
                    {venture.impact_area && <Pill>{venture.impact_area}</Pill>}
                    <div className="ml-auto text-xs text-muted-foreground flex items-center">
                      Founded {new Date(venture.created_at).getFullYear()}
                    </div>
                  </div>
                </PremiumCard>
              ))}

            {!isLoading && (ventures?.length ?? 0) === 0 && (
              <div className="card-soft p-12 text-center">
                <Building2 className="mx-auto size-12 text-muted-foreground/30 mb-4" />
                <h3 className="font-display text-lg font-semibold text-navy">No ventures found</h3>
                <p className="text-muted-foreground mt-2">
                  {hasFilters
                    ? "Try adjusting your filters or search query."
                    : "Approved ventures will appear here once admins review submissions."}
                </p>
                {hasFilters && (
                  <DynamicActionButton variant="outline" className="mt-6" onClick={clearFilters}>
                    Clear Filters
                  </DynamicActionButton>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
