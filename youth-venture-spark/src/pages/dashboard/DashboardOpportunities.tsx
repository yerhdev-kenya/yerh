import { useState, useMemo, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/client";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Search,
  Building2,
  Calendar,
  MapPin,
  Sparkles,
  Clock,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Briefcase,
  Filter,
  Bookmark,
  BookmarkCheck,
  CheckCircle,
} from "lucide-react";
import type { PublicOpportunity } from "@/pages/opportunities/PublicOpportunitiesList";
import { useAuth } from "@/app/auth-context";
import {
  trackOpportunityCardClick,
  useMyOpportunityInteractions,
} from "@/hooks/useOpportunityTracking";

const DAYS_NEW = 14;

function isNew(opp: PublicOpportunity) {
  if (!opp.published_at) return false;
  const diffMs = Date.now() - new Date(opp.published_at).getTime();
  return diffMs < DAYS_NEW * 24 * 60 * 60 * 1000;
}

function isActive(opp: PublicOpportunity) {
  if (opp.status !== "published") return false;
  if (opp.is_rolling) return true;
  if (!opp.deadline_at) return true;
  return new Date(opp.deadline_at) > new Date();
}

function isClosingSoon(opp: PublicOpportunity) {
  if (!isActive(opp) || opp.is_rolling || !opp.deadline_at) return false;
  const diffMs = new Date(opp.deadline_at).getTime() - Date.now();
  const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
  return diffMs > 0 && diffMs <= sevenDaysMs;
}

function isClosed(opp: PublicOpportunity) {
  if (opp.status === "closed" || opp.status === "archived") return true;
  if (!opp.is_rolling && opp.deadline_at && new Date(opp.deadline_at) <= new Date()) return true;
  return false;
}

function OppCard({
  opp,
  isSaved,
  onToggleSave,
  hasApplied,
}: {
  opp: PublicOpportunity;
  isSaved: boolean;
  onToggleSave: (e: React.MouseEvent, id: string) => void;
  hasApplied: boolean;
}) {
  const nav = useNavigate();
  const _isNew = isNew(opp);
  const _isClosed = isClosed(opp);
  const _isClosingSoon = isClosingSoon(opp);

  return (
    <div
      onClick={() => {
        trackOpportunityCardClick(opp.id, "dashboard_grid");
        nav(`/dashboard/opportunities/${encodeURIComponent(opp.slug || opp.id)}`);
      }}
      className={`group flex flex-col rounded-xl overflow-hidden border transition-all duration-300 text-left w-full cursor-pointer relative ${
        _isClosed
          ? "bg-slate-50/80 border-slate-200 opacity-65 grayscale-[30%] hover:opacity-90 shadow-none"
          : "bg-white border-border hover:shadow-lg hover:border-gold/50"
      }`}
    >
      {/* Cover image / placeholder */}
      <div className="h-36 bg-navy/5 relative overflow-hidden shrink-0">
        {opp.cover_image_url ? (
          <img
            src={opp.cover_image_url}
            alt={opp.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Briefcase className="size-10 text-navy/20" />
          </div>
        )}

        {/* Badges */}
        <div className="absolute top-2 left-2 flex flex-wrap gap-1">
          {opp.is_featured && (
            <span className="bg-gold text-navy text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-sm shadow-sm">
              Featured
            </span>
          )}
          {_isNew && !_isClosed && (
            <span className="bg-emerald-500 text-white text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-sm shadow-sm">
              New
            </span>
          )}
          {_isClosingSoon && !_isClosed && (
            <span className="bg-amber-500 text-white text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-sm shadow-sm">
              Closing Soon
            </span>
          )}
          {_isClosed && (
            <span className="bg-slate-700 text-white text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-sm shadow-sm">
              Past Deadline
            </span>
          )}
          {hasApplied && (
            <span className="bg-navy text-white text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-sm shadow-sm">
              Applied
            </span>
          )}
        </div>

        {/* Bookmark Button */}
        <button
          type="button"
          onClick={(e) => onToggleSave(e, opp.id)}
          title={isSaved ? "Remove from saved" : "Save for later"}
          className={`absolute top-2 right-2 p-1.5 rounded-full backdrop-blur transition-all ${
            isSaved ? "bg-gold text-navy shadow" : "bg-black/30 text-white hover:bg-black/50"
          }`}
        >
          {isSaved ? (
            <BookmarkCheck className="size-3.5 fill-current" />
          ) : (
            <Bookmark className="size-3.5" />
          )}
        </button>
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col flex-1">
        <p className="text-xs font-semibold text-navy/60 mb-1 truncate">{opp.organizer_name}</p>
        <h3 className="font-display font-bold text-base text-navy leading-tight mb-2 group-hover:text-gold transition-colors line-clamp-2">
          {opp.title}
        </h3>
        <p className="text-muted-foreground text-xs line-clamp-2 mb-4 flex-1">{opp.summary}</p>

        <div className="mt-auto border-t border-border pt-3 space-y-1.5">
          {opp.category && (
            <div className="flex items-center gap-1.5 text-xs text-navy/70 font-medium">
              <Filter className="size-3 text-gold shrink-0" />
              {opp.category}
            </div>
          )}
          {(opp.deadline_at || opp.is_rolling) && (
            <div className="flex items-center gap-1.5 text-xs text-navy/70 font-medium">
              <Calendar className="size-3 text-gold shrink-0" />
              {opp.is_rolling
                ? "Rolling Basis"
                : `Due ${new Date(opp.deadline_at!).toLocaleDateString()}`}
            </div>
          )}
          {opp.location_mode && (
            <div className="flex items-center gap-1.5 text-xs text-navy/70 font-medium">
              <MapPin className="size-3 text-gold shrink-0" />
              {opp.location_mode === "online" ? "Online" : opp.location_text || opp.location_mode}
            </div>
          )}
        </div>
      </div>

      <div className="px-4 pb-4">
        <div className="flex items-center justify-end gap-1 text-xs font-semibold text-gold group-hover:gap-2 transition-all">
          View Details <ArrowRight className="size-3" />
        </div>
      </div>
    </div>
  );
}

function OppGrid({
  opps,
  emptyMsg,
  savedIds,
  onToggleSave,
  appliedIds,
}: {
  opps: PublicOpportunity[];
  emptyMsg: string;
  savedIds: Set<string>;
  onToggleSave: (e: React.MouseEvent, id: string) => void;
  appliedIds: Set<string>;
}) {
  if (opps.length === 0) {
    return (
      <div className="col-span-full flex flex-col items-center justify-center py-16 text-center bg-white rounded-xl border border-dashed border-border">
        <Briefcase className="size-10 text-muted-foreground/30 mb-3" />
        <p className="text-sm text-muted-foreground">{emptyMsg}</p>
      </div>
    );
  }
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {opps.map((opp) => (
        <OppCard
          key={opp.id}
          opp={opp}
          isSaved={savedIds.has(opp.id)}
          onToggleSave={onToggleSave}
          hasApplied={appliedIds.has(opp.id)}
        />
      ))}
    </div>
  );
}

export default function DashboardOpportunities() {
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [savedIds, setSavedIds] = useState<Set<string>>(() => {
    try {
      const saved = localStorage.getItem(`yerh_saved_opportunities_${user?.id ?? "anon"}`);
      return saved ? new Set(JSON.parse(saved)) : new Set();
    } catch {
      return new Set();
    }
  });

  const { appliedIds: dbAppliedIds } = useMyOpportunityInteractions();
  const [legacyAppliedIds, setLegacyAppliedIds] = useState<Set<string>>(new Set());

  // Preserve any legacy localStorage markers alongside database-tracked applications
  useEffect(() => {
    const applied = new Set<string>();
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith("yerh_lead_token_")) {
          const oppId = key.replace("yerh_lead_token_", "");
          if (oppId) applied.add(oppId);
        }
      }
    } catch {
      // ignore
    }
    setLegacyAppliedIds(applied);
  }, []);

  const appliedIds = useMemo(() => {
    const merged = new Set<string>(dbAppliedIds);
    legacyAppliedIds.forEach((id) => merged.add(id));
    return merged;
  }, [dbAppliedIds, legacyAppliedIds]);

  const handleToggleSave = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setSavedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      try {
        localStorage.setItem(
          `yerh_saved_opportunities_${user?.id ?? "anon"}`,
          JSON.stringify(Array.from(next)),
        );
      } catch {
        // ignore
      }
      return next;
    });
  };

  const { data: opportunities, isLoading } = useQuery<PublicOpportunity[]>({
    queryKey: ["public_opportunities"],
    queryFn: async () => {
      const { data, error } = await (supabase
        .from("public_opportunities" as any)
        .select("*")
        .order("is_featured", { ascending: false })
        .order("published_at", { ascending: false }) as any);
      if (error) throw error;
      return data as PublicOpportunity[];
    },
  });

  const filtered = useMemo(() => {
    if (!opportunities) return [];
    const q = search.toLowerCase().trim();
    if (!q) return opportunities;
    return opportunities.filter(
      (o) =>
        o.title.toLowerCase().includes(q) ||
        o.summary?.toLowerCase().includes(q) ||
        o.organizer_name?.toLowerCase().includes(q) ||
        o.category?.toLowerCase().includes(q),
    );
  }, [opportunities, search]);

  const all = filtered;
  const recent = filtered.filter(isNew);
  const active = filtered.filter((o) => isActive(o) && !isClosingSoon(o));
  const closingSoon = filtered.filter(isClosingSoon);
  const closed = filtered.filter(isClosed);
  const saved = filtered.filter((o) => savedIds.has(o.id));
  const applied = filtered.filter((o) => appliedIds.has(o.id));

  const stats = [
    {
      label: "Total Opportunities",
      value: (opportunities ?? []).length,
      icon: Briefcase,
      color: "text-navy",
    },
    {
      label: "Active & Open",
      value: (opportunities ?? []).filter(isActive).length,
      icon: CheckCircle2,
      color: "text-emerald-600",
    },
    {
      label: "Closing Soon",
      value: (opportunities ?? []).filter(isClosingSoon).length,
      icon: Clock,
      color: "text-amber-600",
    },
    { label: "Saved by You", value: saved.length, icon: Bookmark, color: "text-gold" },
  ];

  return (
    <AppShell
      title="Opportunities"
      subtitle="Discover grants, programs, competitions, and resources available to you."
    >
      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {stats.map((s) => (
          <div
            key={s.label}
            className="bg-white border border-border rounded-xl p-4 flex items-center gap-3 shadow-xs"
          >
            <s.icon className={`size-5 shrink-0 ${s.color}`} />
            <div>
              <p className="font-display font-bold text-xl text-navy leading-none">{s.value}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
        <input
          type="text"
          placeholder="Search opportunities by title, organizer, or category…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-9 pr-4 py-2.5 rounded-lg border border-border bg-white outline-none focus:ring-2 focus:ring-gold/40 text-sm"
        />
      </div>

      {isLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-72 rounded-xl" />
          ))}
        </div>
      ) : (
        <Tabs defaultValue="all">
          <TabsList className="mb-6 flex-wrap h-auto gap-1">
            <TabsTrigger value="all">
              All <span className="ml-1 text-xs opacity-70">({all.length})</span>
            </TabsTrigger>
            <TabsTrigger value="new">
              New{" "}
              {recent.length > 0 && (
                <span className="ml-1 bg-emerald-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full">
                  {recent.length}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="active">
              Active <span className="ml-1 text-xs opacity-70">({active.length})</span>
            </TabsTrigger>
            <TabsTrigger value="closing">
              Closing Soon{" "}
              {closingSoon.length > 0 && (
                <span className="ml-1 bg-amber-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full">
                  {closingSoon.length}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="saved">
              Saved{" "}
              {saved.length > 0 && (
                <span className="ml-1 bg-gold text-navy text-[9px] font-bold px-1.5 py-0.5 rounded-full">
                  {saved.length}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="applied">
              My Applications{" "}
              {applied.length > 0 && (
                <span className="ml-1 bg-navy text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full">
                  {applied.length}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="closed">
              Closed <span className="ml-1 text-xs opacity-70">({closed.length})</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="all">
            <OppGrid
              opps={all}
              emptyMsg="No opportunities match your search."
              savedIds={savedIds}
              onToggleSave={handleToggleSave}
              appliedIds={appliedIds}
            />
          </TabsContent>
          <TabsContent value="new">
            <OppGrid
              opps={recent}
              emptyMsg="No new opportunities published in the last 14 days."
              savedIds={savedIds}
              onToggleSave={handleToggleSave}
              appliedIds={appliedIds}
            />
          </TabsContent>
          <TabsContent value="active">
            <OppGrid
              opps={active}
              emptyMsg="No active opportunities at the moment."
              savedIds={savedIds}
              onToggleSave={handleToggleSave}
              appliedIds={appliedIds}
            />
          </TabsContent>
          <TabsContent value="closing">
            <OppGrid
              opps={closingSoon}
              emptyMsg="No opportunities closing in the next 7 days."
              savedIds={savedIds}
              onToggleSave={handleToggleSave}
              appliedIds={appliedIds}
            />
          </TabsContent>
          <TabsContent value="saved">
            <OppGrid
              opps={saved}
              emptyMsg="You haven't saved any opportunities yet. Click the bookmark icon on any card to save it."
              savedIds={savedIds}
              onToggleSave={handleToggleSave}
              appliedIds={appliedIds}
            />
          </TabsContent>
          <TabsContent value="applied">
            <OppGrid
              opps={applied}
              emptyMsg="You haven't applied to or registered interest in any opportunities yet."
              savedIds={savedIds}
              onToggleSave={handleToggleSave}
              appliedIds={appliedIds}
            />
          </TabsContent>
          <TabsContent value="closed">
            <OppGrid
              opps={closed}
              emptyMsg="No closed opportunities."
              savedIds={savedIds}
              onToggleSave={handleToggleSave}
              appliedIds={appliedIds}
            />
          </TabsContent>
        </Tabs>
      )}
    </AppShell>
  );
}
