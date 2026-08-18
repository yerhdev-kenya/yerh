import { useNavigate } from "react-router-dom";
import { MessageSquare, Heart, Users, Bell } from "lucide-react";
import { toast } from "sonner";

const FEED_ITEMS = [
  {
    id: 1,
    user: "Sarah L.",
    action: "started a project",
    subject: "Fintech for Farmers",
    time: "2m ago",
    avatar: "https://images.unsplash.com/photo-1531123897727-8f129e1bf98a?w=100&q=80",
  },
  {
    id: 2,
    user: "David K.",
    action: "completed course",
    subject: "Lean Startup",
    time: "15m ago",
    avatar: "https://images.unsplash.com/photo-1506803682981-6e718a9dd3ee?w=100&q=80",
  },
  {
    id: 3,
    user: "Elena M.",
    action: "registered for",
    subject: "SME Tech Summit",
    time: "1h ago",
    avatar: "https://images.unsplash.com/photo-1531123414780-f74242c2b052?w=100&q=80",
  },
  {
    id: 4,
    user: "John D.",
    action: "asked a question in",
    subject: "Growth Marketing",
    time: "2h ago",
    avatar: "https://images.unsplash.com/photo-1531384441138-2736e62e0919?w=100&q=80",
  },
  {
    id: 5,
    user: "TechHub KE",
    action: "posted a resource",
    subject: "Q3 Funding Report",
    time: "3h ago",
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&q=80",
  },
  {
    id: 6,
    user: "Mercy W.",
    action: "earned a certificate",
    subject: "Business Planning",
    time: "5h ago",
    avatar: "https://images.unsplash.com/photo-1589156280159-27698a70f29e?w=100&q=80",
  },
];

export function CommunityLiveFeed() {
  const navigate = useNavigate();

  const handleInteract = () => {
    navigate("/network");
  };

  return (
    <div className="bg-white rounded-none border border-border/60 shadow-sm overflow-hidden flex flex-col h-[550px]">
      <div className="bg-navy p-4 px-6 flex items-center justify-between text-white shrink-0">
        <h3 className="font-display font-bold text-lg flex items-center gap-2">Community</h3>
        <div className="relative">
          <Bell size={18} className="text-white/80" />
          <span className="absolute -top-1 -right-1 size-2 bg-gold rounded-full animate-ping" />
          <span className="absolute -top-1 -right-1 size-2 bg-gold rounded-full" />
        </div>
      </div>

      <div className="flex-1 overflow-hidden relative bg-surface/30 group">
        {/* Interaction Overlay (Blocks clicks) */}
        <div
          className="absolute inset-0 z-20 cursor-pointer flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/5 backdrop-blur-[1px]"
          onClick={handleInteract}
        >
          <div className="bg-navy text-white px-6 py-3 rounded-none font-bold shadow-lg transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
            Join the Conversation
          </div>
        </div>

        <div className="absolute inset-x-0 top-0 h-8 bg-gradient-to-b from-white to-transparent z-10 pointer-events-none" />
        <div className="absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-white to-transparent z-10 pointer-events-none" />

        <div className="flex flex-col gap-4 p-4 animate-marquee-vertical hover:[animation-play-state:paused]">
          {/* Double the list for infinite scroll effect */}
          {[...FEED_ITEMS, ...FEED_ITEMS].map((item, idx) => (
            <div
              key={`${item.id}-${idx}`}
              className="bg-white p-4 rounded-xl border border-border/50 shadow-sm flex gap-4 items-start"
            >
              <img
                src={item.avatar}
                alt={item.user}
                className="size-10 rounded-full object-cover shrink-0"
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm text-navy-foreground/80 leading-snug">
                  <span className="font-bold text-navy">{item.user}</span> {item.action}{" "}
                  <span className="font-semibold text-gold">{item.subject}</span>
                </p>
                <div className="flex items-center gap-4 mt-2 text-xs font-medium text-muted-foreground">
                  <span>{item.time}</span>
                  <div className="flex items-center gap-1">
                    <Heart size={12} /> 12
                  </div>
                  <div className="flex items-center gap-1">
                    <MessageSquare size={12} /> 4
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
