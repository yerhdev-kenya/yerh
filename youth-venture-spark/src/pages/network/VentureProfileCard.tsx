import { useState } from "react";
import { Link } from "react-router-dom";
import { useVentureListings } from "@/hooks/useMarketplace";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import type { MarketplaceListing } from "@/lib/rows";
import type { Venture } from "@/lib/rows.platform";
import { useVentureLikesSync, useVentureMessages } from "@/hooks/useVentureInteractions";
import {
  Building2,
  Mail,
  ExternalLink,
  Heart,
  ShoppingBag,
  ArrowRight,
  X,
  MessageCircle,
} from "lucide-react";
import { useAuth } from "@/app/auth-context";
import { InquiryChat } from "@/components/network/InquiryChat";

export function VentureProfileCard({ venture }: { venture: Venture }) {
  const { user } = useAuth();
  const { data: listings = [] } = useVentureListings(venture.id);
  const { hasLiked, toggleLike, totalLikes, isLoading } = useVentureLikesSync(venture.id);
  const { data: messages = [] } = useVentureMessages(venture.id);

  const [selectedListing, setSelectedListing] = useState<MarketplaceListing | null>(null);
  const [messagesModalOpen, setMessagesModalOpen] = useState(false);
  const [activeMessageUserId, setActiveMessageUserId] = useState<string | null>(null);

  const isOwner = user?.id === venture.owner_id;

  const handleMessageClick = () => {
    if (!user) {
      toast.error("Please sign in to message this venture.");
      return;
    }
    if (isOwner) {
      setMessagesModalOpen(true);
    } else {
      if (!venture.owner_id) {
        toast.error("This venture does not have an active founder account.");
        return;
      }
      setActiveMessageUserId(venture.owner_id);
    }
  };

  return (
    <div className="bg-white rounded-none shadow-sm border border-border/50 overflow-hidden">
      {/* Banner Area */}
      <div className="h-24 md:h-32 bg-navy/5 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-gold/20 via-transparent to-transparent opacity-50"></div>
        {venture.logo_url && (
          <img
            src={venture.logo_url}
            alt=""
            className="w-full h-full object-cover blur-sm opacity-50"
          />
        )}
      </div>

      <div className="p-5 lg:p-6 relative">
        <div className="flex flex-col sm:flex-row gap-4 justify-between items-start">
          <div className="flex gap-4 -mt-10 sm:-mt-12 items-end">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-none bg-white border-4 border-white shadow-md overflow-hidden shrink-0">
              {venture.logo_url ? (
                <img
                  src={venture.logo_url}
                  alt={venture.business_name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-navy/5 text-navy font-display font-bold text-3xl grid place-items-center">
                  {venture.business_name.charAt(0).toUpperCase()}
                </div>
              )}
            </div>

            <div className="pb-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-2xl font-bold text-navy">
                  {venture.business_name}
                </h2>
                <span className="px-2 py-0.5 bg-gold/10 text-gold-foreground rounded text-[10px] font-bold uppercase tracking-wider whitespace-nowrap">
                  {venture.sector}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {isOwner ? (
              <div className="flex items-center gap-3 bg-surface/50 rounded-none px-4 py-2 border border-border/50">
                <div className="flex items-center gap-1.5 text-rose-500 font-bold text-sm">
                  <Heart className="w-4 h-4 fill-current" />
                  {totalLikes}
                </div>
                <div className="w-px h-6 bg-border/50"></div>
                <button
                  onClick={handleMessageClick}
                  className="flex items-center gap-1.5 text-navy hover:text-gold transition-colors font-bold text-sm"
                >
                  <MessageCircle className="w-4 h-4" />
                  {messages.length}
                </button>
              </div>
            ) : (
              <>
                <button
                  onClick={toggleLike}
                  className={`flex items-center gap-2 text-xs font-bold px-4 py-2 rounded-none transition-colors border ${hasLiked ? "bg-rose-50 text-rose-500 border-rose-200" : "bg-surface hover:bg-surface/80 text-navy border-transparent"}`}
                >
                  <Heart
                    className={`w-3.5 h-3.5 ${hasLiked ? "fill-rose-500 text-rose-500" : "text-muted-foreground"}`}
                  />
                  {totalLikes}
                </button>
                <button
                  onClick={handleMessageClick}
                  className="flex items-center gap-2 text-xs font-bold px-4 py-2 bg-navy text-white hover:bg-navy/90 rounded-none transition-colors border border-transparent shadow-sm"
                >
                  <MessageCircle className="w-3.5 h-3.5" /> Message
                </button>
                {venture.contact_email && (
                  <a
                    href={`mailto:${venture.contact_email}`}
                    className="flex items-center gap-2 text-xs font-bold px-4 py-2 bg-gold/10 hover:bg-gold/20 text-navy rounded-none transition-colors border border-gold/30"
                  >
                    <Mail className="w-3.5 h-3.5 text-gold" /> Email
                  </a>
                )}
              </>
            )}
          </div>
        </div>

        <div className="mt-5 text-sm text-navy/80 leading-relaxed max-w-4xl">
          {venture.description || "No description provided."}
        </div>

        {listings.length > 0 && (
          <div className="mt-6 pt-6 border-t border-border/50">
            <h3 className="text-xs font-bold text-navy uppercase tracking-wider mb-3 flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-gold" /> Products & Listings
            </h3>
            <div className="flex gap-4 overflow-x-auto pb-4 custom-scrollbar snap-x">
              {listings.map((listing) => (
                <div
                  key={listing.id}
                  className="min-w-[200px] w-[200px] sm:min-w-[240px] sm:w-[240px] border border-border/50 rounded-none overflow-hidden shrink-0 snap-start bg-surface/30 group"
                >
                  <div className="h-28 bg-surface relative overflow-hidden">
                    {listing.image_urls?.[0] ? (
                      <img
                        src={listing.image_urls[0]}
                        alt={listing.title}
                        className="w-full h-full object-cover transition-transform group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full grid place-items-center text-muted-foreground">
                        <ShoppingBag className="w-8 h-8 opacity-20" />
                      </div>
                    )}
                  </div>
                  <div className="p-3">
                    <h4 className="font-bold text-sm text-navy line-clamp-1">{listing.title}</h4>
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2 min-h-8">
                      {listing.description}
                    </p>
                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-xs font-bold text-navy">
                        {listing.price_indicator
                          ? `${listing.price_indicator}`
                          : "Contact for price"}
                      </span>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setSelectedListing(listing as any)}
                        className="h-6 text-[10px] px-2 uppercase tracking-wider rounded-none hover:bg-gold/10 hover:text-navy"
                      >
                        View <ArrowRight className="w-3 h-3 ml-1" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Listing Pop-up Modal */}
      <Dialog open={!!selectedListing} onOpenChange={(open) => !open && setSelectedListing(null)}>
        <DialogContent className="sm:max-w-2xl p-0 overflow-hidden bg-white">
          <div className="flex flex-col md:flex-row h-full max-h-[80vh]">
            <div className="md:w-1/2 bg-surface relative min-h-48 md:min-h-full">
              {selectedListing?.image_urls?.[0] ? (
                <img
                  src={selectedListing.image_urls[0]}
                  alt={selectedListing.title}
                  className="w-full h-full object-cover absolute inset-0"
                />
              ) : (
                <div className="w-full h-full absolute inset-0 grid place-items-center text-muted-foreground">
                  <ShoppingBag className="w-12 h-12 opacity-20" />
                </div>
              )}
            </div>
            <div className="md:w-1/2 p-6 md:p-8 flex flex-col h-full overflow-y-auto">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <div className="inline-flex px-2 py-0.5 bg-background border border-border text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-3">
                    {selectedListing?.category}
                  </div>
                  <DialogTitle className="text-xl md:text-2xl font-display font-bold text-navy">
                    {selectedListing?.title}
                  </DialogTitle>
                </div>
                <div className="text-lg font-bold text-navy shrink-0">
                  {selectedListing?.price_indicator
                    ? `${selectedListing.price_indicator}`
                    : "Contact for price"}
                </div>
              </div>

              <div className="mt-6 flex-1 text-sm text-navy/80 leading-relaxed whitespace-pre-wrap">
                {selectedListing?.description}
              </div>

              <div className="mt-8 pt-6 border-t border-border/50">
                <a
                  href={`mailto:${venture.contact_email}?subject=Inquiry about ${selectedListing?.title}`}
                >
                  <Button className="w-full bg-navy text-white hover:bg-navy/90 rounded-none font-bold uppercase tracking-wider text-xs">
                    Inquire via Email <Mail className="w-3.5 h-3.5 ml-2" />
                  </Button>
                </a>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Messages List Modal (Owner Only) */}
      <Dialog open={messagesModalOpen} onOpenChange={setMessagesModalOpen}>
        <DialogContent className="max-w-md bg-white rounded-none p-0 overflow-hidden">
          <DialogHeader className="p-6 pb-4 border-b border-border/50">
            <DialogTitle className="font-display text-xl text-navy flex items-center gap-2">
              <MessageCircle className="w-5 h-5 text-gold" /> Inbox ({messages.length})
            </DialogTitle>
          </DialogHeader>
          <div className="max-h-[60vh] overflow-y-auto custom-scrollbar p-2">
            {messages.length === 0 ? (
              <div className="p-8 text-center text-sm text-muted-foreground">No messages yet.</div>
            ) : (
              messages.map((conv) => {
                return (
                  <button
                    key={conv.otherUserId}
                    onClick={() => {
                      setMessagesModalOpen(false);
                      setActiveMessageUserId(conv.otherUserId);
                    }}
                    className="w-full flex items-center gap-4 p-4 hover:bg-surface/50 transition-colors text-left border-b border-border/20 last:border-0"
                  >
                    <div className="w-10 h-10 rounded-full overflow-hidden bg-navy/10 shrink-0">
                      {conv.otherProfile?.profile_photo_url ? (
                        <img
                          src={conv.otherProfile.profile_photo_url}
                          alt=""
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full grid place-items-center text-navy font-bold text-xs uppercase">
                          {conv.otherProfile?.full_name?.substring(0, 2) || "U"}
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-bold text-navy truncate">
                        {conv.otherProfile?.full_name || "Unknown User"}
                      </div>
                      <div className="text-xs text-muted-foreground truncate mt-0.5">
                        {conv.lastMessage}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Active Chat Modal (Both Owner & User) */}
      <Dialog
        open={!!activeMessageUserId}
        onOpenChange={(open) => !open && setActiveMessageUserId(null)}
      >
        <DialogContent className="max-w-2xl w-[90vw] h-[80vh] p-0 rounded-none bg-surface flex flex-col overflow-hidden [&>button]:hidden">
          <div className="bg-navy p-4 flex items-center justify-between text-white border-b border-white/10 shrink-0">
            <h3 className="font-display font-bold text-lg">Direct Message</h3>
            <button
              onClick={() => setActiveMessageUserId(null)}
              className="p-2 hover:bg-white/10 rounded-none transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="flex-1 overflow-hidden relative">
            {activeMessageUserId && (
              <InquiryChat otherUserId={activeMessageUserId} ventureId={venture.id} />
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
