import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useParams } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import { Pill, EmptyHint } from "@/components/shared";
import { Button } from "@/components/ui/button";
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
import { useAuth } from "@/app/auth-context";
import {
  useMarketplaceListing,
  useTrackListingView,
  useTrackListingClick,
} from "@/hooks/useMarketplace";
import { useSendInquiry } from "@/hooks/useInquiries";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import {
  ArrowLeft,
  ShieldCheck,
  PackageCheck,
  MessageCircle,
  ExternalLink,
  Eye,
} from "lucide-react";
import { toast } from "sonner";

const AVAILABILITY_LABELS: Record<string, string> = {
  in_stock: "In stock",
  made_to_order: "Made to order",
  limited: "Limited availability",
  unavailable: "Currently unavailable",
};

function errorMessage(err: unknown) {
  return err instanceof Error ? err.message : "Something went wrong. Please try again.";
}

function ContactDialog({
  open,
  onOpenChange,
  listingId,
  recipientId,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  listingId: string;
  recipientId: string;
}) {
  const { user } = useAuth();
  const sendInquiry = useSendInquiry();
  const requireAuth = useRequireAuth();
  const [name, setName] = useState(user?.profile.full_name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!requireAuth(`/marketplace/listings/${listingId}`)) return;
    if (!name.trim() || !email.trim() || !message.trim()) {
      toast.error("All fields are required.");
      return;
    }
    try {
      await sendInquiry.mutateAsync({
        recipient_id: recipientId,
        venture_id: null,
        listing_id: listingId,
        message: message.trim(),
        contact_details: `${name.trim()} (${email.trim()})`,
      });
      toast.success("Message sent", {
        description: "The seller will receive your inquiry in their dashboard.",
      });
      setMessage("");
      onOpenChange(false);
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !sendInquiry.isPending && onOpenChange(next)}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Contact seller</DialogTitle>
          <DialogDescription>
            Send a direct message to the entrepreneur regarding this listing.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label htmlFor="inq-name">Your name</Label>
            <Input id="inq-name" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="inq-email">Email address (for replies)</Label>
            <Input
              id="inq-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="inq-message">Message</Label>
            <Textarea
              id="inq-message"
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="I'm interested in..."
              required
            />
          </div>
          <DialogFooter>
            <Button
              type="submit"
              disabled={sendInquiry.isPending}
              className="bg-navy text-navy-foreground hover:bg-navy/90"
            >
              {sendInquiry.isPending ? "Sending..." : "Send message"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function ProductDetail() {
  const { id } = useParams();
  const { data: listing, isLoading } = useMarketplaceListing(id);
  const trackView = useTrackListingView();
  const trackClick = useTrackListingClick();
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const viewedRef = useRef<string | null>(null);

  useEffect(() => {
    if (listing && viewedRef.current !== listing.id) {
      viewedRef.current = listing.id;
      trackView.mutate(listing.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listing?.id]);

  const handleVisit = () => {
    if (!listing?.external_redirect_url) return;
    trackClick.mutate(listing.id);
    window.open(listing.external_redirect_url, "_blank", "noopener,noreferrer");
  };

  if (isLoading) {
    return (
      <AppShell
        title="Loading…"
        actions={
          <Link to="/dashboard/marketplace">
            <Button size="sm" variant="outline">
              <ArrowLeft className="size-4" /> Back
            </Button>
          </Link>
        }
      >
        <div className="grid gap-8 lg:grid-cols-2">
          <Skeleton className="aspect-square rounded-lg" />
          <div className="space-y-4">
            <Skeleton className="h-6 w-24" />
            <Skeleton className="h-10 w-2/3" />
            <Skeleton className="h-8 w-1/3" />
            <Skeleton className="h-24 w-full" />
          </div>
        </div>
      </AppShell>
    );
  }

  if (!listing) {
    return (
      <AppShell
        title="Listing not found"
        actions={
          <Link to="/dashboard/marketplace">
            <Button size="sm" variant="outline">
              <ArrowLeft className="size-4" /> Back
            </Button>
          </Link>
        }
      >
        <EmptyHint>This listing doesn't exist, isn't approved yet, or has been removed.</EmptyHint>
      </AppShell>
    );
  }

  const venture = listing.ventures;
  const image = listing.image_urls?.[0];

  return (
    <>
      <AppShell
        title={listing.title}
        subtitle={venture ? `Sold by ${venture.business_name}` : undefined}
        actions={
          <Link to="/dashboard/marketplace">
            <Button size="sm" variant="outline">
              <ArrowLeft className="size-4" /> Back
            </Button>
          </Link>
        }
      >
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="card-soft overflow-hidden">
            {image ? (
              <img src={image} alt={listing.title} className="aspect-square w-full object-cover" />
            ) : (
              <div className="aspect-square bg-gradient-to-br from-navy to-navy/70" />
            )}
          </div>
          <div>
            <Pill tone="gold">{listing.category}</Pill>
            <h1 className="mt-3 font-display text-3xl font-bold text-navy">{listing.title}</h1>
            <div className="mt-2 inline-flex items-center gap-1 text-sm text-muted-foreground">
              <Eye className="size-4" /> {listing.views_count} views
            </div>
            <div className="mt-6 font-display text-3xl font-bold text-navy">
              {listing.price_indicator || "Price on request"}
            </div>
            {listing.description && (
              <p className="mt-4 text-muted-foreground">{listing.description}</p>
            )}

            <div className="mt-6 flex flex-wrap gap-3">
              <Button
                size="lg"
                className="bg-navy text-navy-foreground hover:bg-navy/90"
                onClick={() => setInquiryOpen(true)}
              >
                <MessageCircle className="size-4" /> Contact seller
              </Button>
              {listing.external_redirect_url && (
                <Button size="lg" variant="outline" onClick={handleVisit}>
                  <ExternalLink className="size-4" /> Visit listing
                </Button>
              )}
            </div>

            <div className="mt-8 grid gap-3 text-sm">
              <div className="flex items-center gap-3 rounded-md border border-border p-3">
                <PackageCheck className="size-5 text-gold" />
                {AVAILABILITY_LABELS[listing.availability] ?? listing.availability}
              </div>
              {venture?.approval_status === "approved" && (
                <div className="flex items-center gap-3 rounded-md border border-border p-3">
                  <ShieldCheck className="size-5 text-gold" /> Approved YERH venture
                </div>
              )}
            </div>

            {venture && (
              <Link
                to={`/dashboard/marketplace/venture/${venture.id}`}
                className="mt-8 card-soft p-5 block hover:shadow-elevated transition-shadow"
              >
                <h3 className="font-display font-semibold text-navy">About the seller</h3>
                <div className="mt-3 flex items-center gap-3">
                  {venture.logo_url ? (
                    <img
                      src={venture.logo_url}
                      alt={venture.business_name}
                      className="size-10 rounded-full object-cover"
                    />
                  ) : (
                    <div className="grid size-10 place-items-center rounded-full bg-navy font-bold text-navy-foreground">
                      {venture.business_name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div>
                    <div className="font-medium text-navy">{venture.business_name}</div>
                    <div className="text-xs text-muted-foreground">
                      {venture.sector}
                      {venture.location ? ` · ${venture.location}` : ""}
                    </div>
                  </div>
                </div>
              </Link>
            )}
          </div>
        </div>
      </AppShell>

      <ContactDialog
        open={inquiryOpen}
        onOpenChange={setInquiryOpen}
        listingId={listing.id}
        recipientId={listing.ventures.owner_id}
      />
    </>
  );
}
