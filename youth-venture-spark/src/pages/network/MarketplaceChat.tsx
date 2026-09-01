import { useState, useEffect } from "react";
import { useVentures } from "@/hooks/useMarketplace";
import { useForums } from "@/hooks/useNetworking";
import { ForumFeed } from "@/components/network/ForumFeed";
import { VentureProfileCard } from "./VentureProfileCard";
import { Button } from "@/components/ui/button";
import { Building2, Search, Mail, ExternalLink } from "lucide-react";
import { Input } from "@/components/ui/input";
import { supabase } from "@/lib/client";
import { useAuth } from "@/app/auth-context";

export function MarketplaceChat() {
  const { user } = useAuth();
  const { data: ventures = [], isLoading: venturesLoading } = useVentures();
  const { data: forums = [], refetch: refetchForums } = useForums();

  const [selectedVentureId, setSelectedVentureId] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const filteredVentures = ventures.filter(
    (v) =>
      v.business_name.toLowerCase().includes(search.toLowerCase()) ||
      v.sector.toLowerCase().includes(search.toLowerCase()),
  );

  useEffect(() => {
    if (!selectedVentureId && filteredVentures.length > 0) {
      setSelectedVentureId(filteredVentures[0].id);
    }
  }, [filteredVentures, selectedVentureId]);

  // Synchronize the selected venture to a forum
  const [activeForumId, setActiveForumId] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedVentureId) return;

    const syncForum = async () => {
      const venture = ventures.find((v) => v.id === selectedVentureId);
      if (!venture) return;

      const deterministicForumId = venture.id;
      const categoryId = `venture:${venture.id}`;

      // Upsert the forum using deterministic ID
      // If RLS blocks this, it's fine, the activeForumId is still set and posts can be read
      await supabase.from("forums").upsert(
        {
          id: deterministicForumId,
          title: `${venture.business_name} Discussions`,
          category: categoryId,
          description: `Marketplace chat for ${venture.business_name}`,
          is_private: false,
        } as any,
        { onConflict: "id" },
      );

      setActiveForumId(deterministicForumId);
    };

    syncForum();
  }, [selectedVentureId, ventures]);

  const selectedVenture = ventures.find((v) => v.id === selectedVentureId);

  return (
    <div className="grid lg:grid-cols-4 gap-6 py-4 h-[calc(100vh-10rem)] overflow-hidden">
      {/* Sidebar Channels */}
      <div className="lg:col-span-1 border border-border/50 bg-white rounded-none shadow-sm flex flex-col h-full overflow-hidden">
        <div className="p-4 border-b border-border/50">
          <h3 className="font-display font-bold text-navy flex items-center gap-2">
            <Building2 className="w-4 h-4 text-gold" /> Venture Channels
          </h3>
          <div className="mt-3 relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ventures or sectors..."
              className="pl-9 h-9 text-xs bg-surface/50 border-none"
            />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-1 custom-scrollbar">
          {venturesLoading && (
            <p className="p-4 text-xs text-muted-foreground text-center">Loading channels...</p>
          )}

          {user && filteredVentures.some((v) => v.owner_id === user.id) && (
            <div className="mb-4">
              <h4 className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider px-3 mb-2">
                My Venture
              </h4>
              {filteredVentures
                .filter((v) => v.owner_id === user.id)
                .map((v) => (
                  <button
                    key={v.id}
                    onClick={() => setSelectedVentureId(v.id)}
                    className={`w-full text-left p-3 rounded-none transition-colors text-sm flex flex-col gap-1 ${
                      selectedVentureId === v.id
                        ? "bg-navy text-white shadow-sm"
                        : "bg-gold/10 hover:bg-gold/20 text-navy"
                    }`}
                  >
                    <span className="font-bold truncate flex items-center justify-between">
                      {v.business_name}{" "}
                      <span className="text-[10px] bg-gold text-navy px-1.5 rounded-sm">YOU</span>
                    </span>
                    <span
                      className={`text-[10px] uppercase tracking-wider font-semibold ${
                        selectedVentureId === v.id ? "text-white/70" : "text-navy/60"
                      }`}
                    >
                      {v.sector}
                    </span>
                  </button>
                ))}
            </div>
          )}

          {filteredVentures.length > 0 && (
            <div>
              <h4 className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider px-3 mb-2">
                All Ventures
              </h4>
              {filteredVentures
                .filter((v) => v.owner_id !== user?.id)
                .map((v) => (
                  <button
                    key={v.id}
                    onClick={() => setSelectedVentureId(v.id)}
                    className={`w-full text-left p-3 rounded-none transition-colors text-sm flex flex-col gap-1 ${
                      selectedVentureId === v.id
                        ? "bg-navy text-white shadow-sm"
                        : "hover:bg-surface text-navy"
                    }`}
                  >
                    <span className="font-bold truncate">{v.business_name}</span>
                    <span
                      className={`text-[10px] uppercase tracking-wider font-semibold ${
                        selectedVentureId === v.id ? "text-white/70" : "text-muted-foreground"
                      }`}
                    >
                      {v.sector}
                    </span>
                  </button>
                ))}
            </div>
          )}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="lg:col-span-3 flex flex-col h-full overflow-y-auto custom-scrollbar pr-2">
        {selectedVenture ? (
          <div className="space-y-6">
            <VentureProfileCard key={selectedVenture.id} venture={selectedVenture as any} />
            <ForumFeed
              forumId={activeForumId || selectedVenture.id}
              placeholder={`Post a message in the ${selectedVenture.business_name} channel...`}
            />
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-muted-foreground">
            <Building2 className="w-12 h-12 mb-4 opacity-20" />
            <p>Select a venture from the sidebar to join the conversation.</p>
          </div>
        )}
      </div>
    </div>
  );
}
