import { Link } from "react-router-dom";
import { Flame, Handshake, Users, Sparkles, Megaphone } from "lucide-react";

const TICKER_ITEMS = [
  { icon: Flame, text: "Sarah just pitched an AgriTech startup", color: "text-rose-500" },
  { icon: Handshake, text: "James Kamau is reviewing pitch decks", color: "text-blue-500" },
  { icon: Users, text: "15 new founders joined the Network today", color: "text-emerald-500" },
  { icon: Sparkles, text: "Team Alpha reached 500 likes on their demo video", color: "text-gold" },
  {
    icon: Megaphone,
    text: "GIZ announced a new funding opportunity for clean energy",
    color: "text-purple-500",
  },
];

export function LiveFeedTicker() {
  return (
    <div className="border-t border-border bg-surface/80 backdrop-blur-md overflow-hidden relative group">
      <div className="absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-surface/80 to-transparent z-10 pointer-events-none" />
      <div className="absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-surface/80 to-transparent z-10 pointer-events-none" />

      <div className="flex animate-marquee group-hover:[animation-play-state:paused] whitespace-nowrap py-3">
        {[...TICKER_ITEMS, ...TICKER_ITEMS, ...TICKER_ITEMS].map((item, idx) => (
          <Link
            key={idx}
            to="/network"
            className="flex items-center gap-2 mx-8 text-sm font-medium text-muted-foreground hover:text-navy transition-colors"
          >
            <item.icon className={`w-4 h-4 ${item.color}`} />
            <span>{item.text}</span>
            <span className="text-border mx-4 px-4">•</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
