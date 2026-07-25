import { Users, UserPlus, Handshake, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const GROUPS = [
  { name: "AgriTech Founders", members: 312, image: "https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=100&q=80" },
  { name: "Creative Industry Hub", members: 245, image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=100&q=80" },
  { name: "FinTech Builders", members: 189, image: "https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?w=100&q=80" }
];

const CONNECTIONS = [
  { name: "Sarah Ochieng", role: "Founder @ EcoBuild", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&q=80" },
  { name: "James Kamau", role: "Mentor, VC Partner", avatar: "https://images.unsplash.com/photo-1506277886164-e25aa3f4ef7f?w=100&q=80" },
  { name: "Linda Wafula", role: "Software Engineer", avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=100&q=80" },
];

export function ConnectionsSidebar() {
  return (
    <aside className="space-y-6 hidden lg:block">
      
      {/* Suggested Connections */}
      <div className="bg-white rounded-2xl shadow-sm border border-border/50 overflow-hidden">
        <div className="px-5 py-4 border-b border-border/40 flex items-center justify-between">
          <h3 className="font-display font-bold text-navy flex items-center gap-2">
            <UserPlus className="w-4 h-4" /> Expand Network
          </h3>
        </div>
        <div className="p-2">
          {CONNECTIONS.map((c) => (
            <div key={c.name} className="flex items-center gap-3 p-3 hover:bg-surface rounded-xl transition-colors group cursor-pointer">
              <img src={c.avatar} alt={c.name} className="w-10 h-10 rounded-full object-cover border border-border/50" />
              <div className="flex-1 min-w-0">
                <div className="text-sm font-bold text-navy truncate group-hover:text-gold transition-colors">{c.name}</div>
                <div className="text-xs text-muted-foreground truncate">{c.role}</div>
              </div>
              <button className="text-muted-foreground hover:text-navy hover:bg-white p-2 rounded-full transition-colors shadow-sm border border-border/50 bg-surface">
                <UserPlus className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
          <button className="w-full text-center text-xs font-bold text-navy hover:text-gold py-3 transition-colors flex items-center justify-center gap-1">
            View all recommendations <ChevronRight className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Trending Groups */}
      <div className="bg-white rounded-2xl shadow-sm border border-border/50 overflow-hidden">
        <div className="px-5 py-4 border-b border-border/40 flex items-center justify-between">
          <h3 className="font-display font-bold text-navy flex items-center gap-2">
            <Users className="w-4 h-4" /> Active Groups
          </h3>
        </div>
        <div className="p-2">
          {GROUPS.map((g) => (
            <div key={g.name} className="flex items-center gap-3 p-3 hover:bg-surface rounded-xl transition-colors group cursor-pointer">
              <img src={g.image} alt={g.name} className="w-10 h-10 rounded-lg object-cover border border-border/50" />
              <div className="flex-1 min-w-0">
                <div className="text-sm font-bold text-navy truncate group-hover:text-gold transition-colors">{g.name}</div>
                <div className="text-xs text-muted-foreground inline-flex items-center gap-1">
                  <Users className="w-3 h-3" /> {g.members} members
                </div>
              </div>
              <Button size="sm" variant="outline" className="h-7 text-[10px] px-3 font-bold uppercase tracking-wider rounded-full hover:bg-navy hover:text-white transition-colors">
                Join
              </Button>
            </div>
          ))}
          <button className="w-full text-center text-xs font-bold text-navy hover:text-gold py-3 transition-colors flex items-center justify-center gap-1">
            Discover more groups <ChevronRight className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Partners / Complementors */}
      <div className="bg-gradient-to-br from-navy to-[oklch(0.18_0.07_264)] rounded-2xl shadow-md overflow-hidden text-white p-6 relative">
        <div className="absolute top-0 right-0 w-32 h-32 bg-gold/10 rounded-full blur-2xl -mr-10 -mt-10" />
        <Handshake className="w-8 h-8 text-gold mb-4" />
        <h3 className="font-display font-bold text-lg mb-2">Looking for Funding?</h3>
        <p className="text-sm text-white/80 leading-relaxed mb-4">
          Connect with active investors, youth funds, and incubators in our partner ecosystem.
        </p>
        <Button className="w-full bg-gold text-navy hover:bg-gold/90 rounded-full font-bold uppercase tracking-wider text-xs">
          Browse Complementors
        </Button>
      </div>

    </aside>
  );
}
