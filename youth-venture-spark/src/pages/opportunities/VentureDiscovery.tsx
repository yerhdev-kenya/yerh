import { useMemo, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { PremiumCard, Pill } from "@/components/shared";
import { Search, MapPin, Building2, TrendingUp, Handshake, HeartHandshake } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { useVentureDiscovery } from "@/hooks/useComplementors";
import { useSendInquiry } from "@/hooks/useInquiries";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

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

export default function VentureDiscovery() {
  const [searchTerm, setSearchTerm] = useState("");
  const [sectorFilter, setSectorFilter] = useState<string>("All");
  const [stageFilter, setStageFilter] = useState<string>("All");

  const [inquiryVenture, setInquiryVenture] = useState<{
    id: string;
    ownerId: string;
    name: string;
  } | null>(null);

  const { data: ventures, isLoading } = useVentureDiscovery({
    sector: sectorFilter === "All" ? undefined : sectorFilter,
    stage: stageFilter === "All" ? undefined : stageFilter,
  });

  const sendInquiry = useSendInquiry();

  const filteredVentures = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return ventures ?? [];
    return (ventures ?? []).filter(
      (v) =>
        v.business_name.toLowerCase().includes(term) ||
        (v.description ?? "").toLowerCase().includes(term),
    );
  }, [ventures, searchTerm]);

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
                {SECTOR_OPTIONS.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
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
                {STAGE_OPTIONS.map((stage) => (
                  <option key={stage.value} value={stage.value}>
                    {stage.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="pt-4 border-t border-border">
              <button
                onClick={() => {
                  setSearchTerm("");
                  setSectorFilter("All");
                  setStageFilter("All");
                }}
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
              {isLoading ? "Loading ventures..." : `Showing ${filteredVentures.length} ventures`}
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredVentures.map((venture) => (
              <PremiumCard key={venture.id} className="flex flex-col">
                <div className="flex items-start gap-4 mb-4">
                  <div className="grid size-14 shrink-0 place-items-center rounded-xl bg-navy text-white text-2xl font-display font-bold overflow-hidden">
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
                    <h4 className="font-display text-xl font-bold text-navy">
                      <Link
                        to={`/marketplace/venture/${venture.id}`}
                        className="hover:text-gold transition-colors"
                      >
                        {venture.business_name}
                      </Link>
                    </h4>
                    <p className="text-sm text-muted-foreground mt-0.5 line-clamp-2">
                      {venture.description}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 mb-6">
                  <Pill className="bg-navy/5 text-navy flex items-center gap-1.5 text-[10px]">
                    <Building2 className="size-3" />
                    {venture.sector}
                  </Pill>
                  <Pill className="bg-emerald-50 text-emerald-700 flex items-center gap-1.5 text-[10px]">
                    <TrendingUp className="size-3" />
                    {stageLabel(venture.stage)}
                  </Pill>
                  {venture.location && (
                    <Pill className="bg-surface text-muted-foreground flex items-center gap-1.5 text-[10px]">
                      <MapPin className="size-3" />
                      {venture.location}
                    </Pill>
                  )}
                  {venture.is_women_led && (
                    <Pill className="bg-rose-50 text-rose-700 flex items-center gap-1.5 text-[10px]">
                      <HeartHandshake className="size-3" />
                      Women-led
                    </Pill>
                  )}
                </div>

                <div className="mt-auto pt-4 border-t border-border flex gap-3">
                  <button
                    onClick={() =>
                      setInquiryVenture({
                        id: venture.id,
                        ownerId: venture.owner_id,
                        name: venture.business_name,
                      })
                    }
                    className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-gold text-gold-foreground hover:bg-gold/90 shadow-elevated transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5 text-sm font-semibold rounded-md disabled:opacity-50 disabled:hover:translate-y-0"
                  >
                    <Handshake className="size-4" />
                    Express Interest
                  </button>
                  <Link to={`/marketplace/venture/${venture.id}`} className="flex-1">
                    <button className="w-full py-2.5 px-4 bg-surface hover:bg-navy/5 border border-border text-navy text-sm font-semibold rounded-md transition-all">
                      View Profile
                    </button>
                  </Link>
                </div>
              </PremiumCard>
            ))}

            {!isLoading && filteredVentures.length === 0 && (
              <div className="col-span-full py-12 text-center bg-surface border border-dashed border-border rounded-xl">
                <Search className="mx-auto size-10 text-muted-foreground/30 mb-3" />
                <h3 className="font-display font-semibold text-navy">No ventures found</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Try adjusting your filters to discover more ventures.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      <InquiryDialog
        venture={inquiryVenture}
        onClose={() => setInquiryVenture(null)}
        onSubmit={(message, contactDetails) => {
          if (!inquiryVenture) return;
          sendInquiry.mutate(
            {
              recipient_id: inquiryVenture.ownerId,
              venture_id: inquiryVenture.id,
              listing_id: null,
              message,
              contact_details: contactDetails || null,
            },
            {
              onSuccess: () => {
                toast.success(
                  `Inquiry sent to ${inquiryVenture.name}. They will be in touch soon!`,
                );
                setInquiryVenture(null);
              },
              onError: (err) => {
                const msg = err instanceof Error ? err.message : "Failed to send inquiry";
                toast.error(msg);
              },
            },
          );
        }}
        isPending={sendInquiry.isPending}
      />
    </AppShell>
  );
}

function InquiryDialog({
  venture,
  onClose,
  onSubmit,
  isPending,
}: {
  venture: { name: string } | null;
  onClose: () => void;
  onSubmit: (msg: string, contact: string) => void;
  isPending: boolean;
}) {
  const [message, setMessage] = useState("");
  const [contact, setContact] = useState("");

  return (
    <Dialog open={!!venture} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Express Interest in {venture?.name}</DialogTitle>
        </DialogHeader>
        <div className="py-4 space-y-4">
          <div>
            <label className="text-sm font-medium text-navy">Message for the entrepreneur</label>
            <p className="text-xs text-muted-foreground mb-2">
              Explain why you are interested and what kind of support or investment you can offer.
            </p>
            <Textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Hi, I'm really impressed by your venture and would love to..."
              rows={4}
            />
          </div>
          <div>
            <label className="text-sm font-medium text-navy">Contact Details (optional)</label>
            <p className="text-xs text-muted-foreground mb-2">
              Leave your email, phone, or preferred contact method if you'd like them to reach out
              outside the platform.
            </p>
            <input
              type="text"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="name@example.com or +1234567890"
              className="w-full px-3 py-2 bg-surface border border-border rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-navy"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={onClose} disabled={isPending}>
            Cancel
          </Button>
          <Button
            onClick={() => onSubmit(message, contact)}
            disabled={isPending || !message.trim()}
            className="bg-gold text-gold-foreground hover:bg-gold/90"
          >
            {isPending ? "Sending..." : "Send Inquiry"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
