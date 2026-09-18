import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import { EmptyHint, ProductGallery, LikeButton } from "@/components/shared";
import { getEffectiveWebsiteUrl, normalizeExternalUrl } from "@/lib/marketplace-url";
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
  useSendInquiry,
} from "@/hooks/useMarketplace";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import {
  ArrowLeft,
  ShieldCheck,
  PackageCheck,
  MessageCircle,
  ExternalLink,
  MapPin,
  Clock,
} from "lucide-react";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";

export default function ProductDetail() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { data: listing, isLoading, error } = useMarketplaceListing(id!);
  const trackView = useTrackListingView();
  const trackClick = useTrackListingClick();
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const viewedRef = useRef<string | null>(null);

  const { user } = useAuth();
  const sendInquiry = useSendInquiry();
  const requireAuth = useRequireAuth();
  const [name, setName] = useState(user?.profile.full_name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (listing && viewedRef.current !== listing.id) {
      viewedRef.current = listing.id;
      trackView.mutate(listing.id);
    }
  }, [listing?.id]);

  const effectiveUrl = getEffectiveWebsiteUrl(listing);

  const handleVisit = () => {
    if (!effectiveUrl) return;
    trackClick.mutate(listing!.id);
    window.open(effectiveUrl, "_blank", "noopener,noreferrer");
  };

  const handleSubmitInquiry = async (e: FormEvent) => {
    e.preventDefault();
    if (!requireAuth(`/marketplace/listings/${id}`)) return;
    if (!name.trim() || !email.trim() || !message.trim()) {
      toast.error("All fields are required.");
      return;
    }

    try {
      await sendInquiry.mutateAsync({
        listing_id: listing!.id,
        sender_name: name.trim(),
        sender_email: email.trim(),
        message: message.trim(),
        venture_id: listing!.venture_id,
        recipient_id: listing!.ventures?.owner_id,
      });
      toast.success("Message sent successfully!");
      setInquiryOpen(false);
      setMessage("");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to send message");
    }
  };

  if (isLoading) {
    return (
      <AppShell>
        <div className="container mx-auto px-4 lg:px-8 py-12">
          <Button
            size="sm"
            variant="outline"
            className="mb-6 rounded-sm"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft className="mr-2 size-4" /> Go Back
          </Button>
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <Skeleton className="h-96 w-full rounded-sm" />
              <Skeleton className="h-8 w-2/3 rounded-sm" />
              <Skeleton className="h-32 w-full rounded-sm" />
            </div>
            <div className="space-y-6">
              <Skeleton className="h-64 w-full rounded-sm" />
            </div>
          </div>
        </div>
      </AppShell>
    );
  }

  if (error || !listing) {
    return (
      <AppShell>
        <div className="container mx-auto px-4 lg:px-8 py-12">
          <Button
            size="sm"
            variant="outline"
            className="mb-6 rounded-sm"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft className="mr-2 size-4" /> Go Back
          </Button>
          <EmptyHint>
            <div className="font-bold text-lg mb-2">Product Not Found</div>
            The product you're looking for doesn't exist or has been removed.
          </EmptyHint>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell title="Product Details" subtitle={`View comprehensive details for ${listing.title}`}>
      <div className="lg:px-4">
        <Button
          size="sm"
          variant="ghost"
          className="mb-6 text-muted-foreground hover:text-navy rounded-sm"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft className="mr-2 size-4" /> Go Back
        </Button>

        <div className="grid lg:grid-cols-3 gap-8 items-start">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Gallery */}
            <div className="bg-muted overflow-hidden aspect-video border border-border flex items-center justify-center rounded-sm">
              {listing.image_urls && listing.image_urls.length > 0 ? (
                <img
                  src={listing.image_urls[0]}
                  alt={listing.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="text-muted-foreground flex flex-col items-center gap-2">
                  <PackageCheck className="size-12 opacity-20" />
                  <span>No image available</span>
                </div>
              )}
            </div>

            {/* Header Info */}
            <div>
              <div className="flex flex-wrap items-center gap-4 mb-4 text-xs font-bold uppercase tracking-widest text-navy/50">
                <span>{listing.category.replace(/_/g, " ")}</span>
                {listing.availability && (
                  <>
                    <span>|</span>
                    <span className="text-success">{listing.availability.replace(/_/g, " ")}</span>
                  </>
                )}
                {listing.approval_status === "approved" && (
                  <>
                    <span>|</span>
                    <span className="flex items-center text-success">
                      <ShieldCheck className="size-3 mr-1" /> Verified
                    </span>
                  </>
                )}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                <h1 className="font-display text-4xl font-bold text-navy">{listing.title}</h1>
                <LikeButton id={listing.id} type="product" />
              </div>
              {listing.price_indicator && (
                <div className="text-2xl font-bold text-gold mb-6">{listing.price_indicator}</div>
              )}
            </div>

            {/* Description */}
            <div className="prose prose-navy max-w-none">
              <h3 className="font-display text-xl font-bold text-navy border-b border-border pb-2 uppercase tracking-wider text-sm">
                About this Product
              </h3>
              <p className="whitespace-pre-wrap text-muted-foreground leading-relaxed mt-4">
                {listing.description || "No description provided."}
              </p>
            </div>
          </div>

          {/* Right Sidebar */}
          <div className="lg:sticky lg:top-24 space-y-6">
            {/* Actions Card */}
            <div className="bg-surface border border-border p-6 shadow-sm rounded-sm">
              <h3 className="font-display text-sm uppercase tracking-wider font-bold text-navy mb-4 border-b border-border pb-2">
                Interested?
              </h3>
              <div className="space-y-3 pt-2">
                <Button
                  className="w-full bg-navy text-navy-foreground hover:bg-navy/90 rounded-sm"
                  size="lg"
                  onClick={() => {
                    if (requireAuth(`/marketplace/product/${id}`)) {
                      setInquiryOpen(true);
                    }
                  }}
                >
                  <MessageCircle className="mr-2 size-4" /> Send Inquiry
                </Button>

                {effectiveUrl && (
                  <Button
                    variant="outline"
                    className="w-full rounded-sm border-gold/60 text-navy hover:bg-gold/10"
                    size="lg"
                    onClick={handleVisit}
                  >
                    <ExternalLink className="mr-2 size-4" /> Visit Website
                  </Button>
                )}
              </div>

              <div className="mt-6 pt-6 border-t border-border space-y-3 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Clock className="size-4" />
                  <span>Listed {formatDistanceToNow(new Date(listing.created_at))} ago</span>
                </div>
              </div>
            </div>

            {/* Venture Card */}
            <div className="bg-white border border-border p-6 shadow-sm rounded-sm">
              <h3 className="font-display text-sm uppercase tracking-wider font-semibold text-muted-foreground mb-4 border-b border-border pb-2">
                Offered By
              </h3>
              <div className="flex items-start gap-4 mb-4 pt-2">
                {listing.ventures?.logo_url ? (
                  <img
                    src={listing.ventures.logo_url}
                    alt={listing.ventures.business_name}
                    className="size-12 rounded-sm object-cover border border-border"
                  />
                ) : (
                  <div className="grid size-12 place-items-center rounded-sm bg-navy/5 text-navy font-bold text-xl border border-border">
                    {listing.ventures?.business_name?.charAt(0) || "V"}
                  </div>
                )}
                <div>
                  <h4 className="font-display font-bold text-navy text-lg leading-tight">
                    <Link
                      to={`/marketplace/venture/${listing.venture_id}`}
                      className="hover:text-gold transition-colors"
                    >
                      {listing.ventures?.business_name}
                    </Link>
                  </h4>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                    <MapPin className="size-3" />
                    <span>{listing.ventures?.location || "Location not specified"}</span>
                  </div>
                </div>
              </div>
              <p className="text-sm text-muted-foreground line-clamp-3 mb-4">
                {listing.ventures?.description}
              </p>
              {listing.ventures?.website_url && (
                <div className="pt-3 border-t border-border">
                  <Button asChild variant="outline" size="sm" className="w-full text-xs rounded-sm">
                    <a
                      href={normalizeExternalUrl(listing.ventures.website_url)!}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ExternalLink className="mr-1.5 size-3.5" /> Visit Venture Website
                    </a>
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Inquiry Modal */}
      <Dialog open={inquiryOpen} onOpenChange={setInquiryOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <form onSubmit={handleSubmitInquiry}>
            <DialogHeader>
              <DialogTitle>Send Inquiry</DialogTitle>
              <DialogDescription>
                Send a direct message to {listing.ventures?.business_name} about {listing.title}.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">Your Name</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="John Doe"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Your Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="john@example.com"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="message">Message</Label>
                <Textarea
                  id="message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="I'm interested in learning more about..."
                  className="min-h-[100px]"
                  required
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setInquiryOpen(false)}>
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-navy text-navy-foreground"
                disabled={sendInquiry.isPending}
              >
                {sendInquiry.isPending ? "Sending..." : "Send Message"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
