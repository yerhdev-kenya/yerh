import { useState, useEffect, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { supabase } from "@/lib/client";
import { useAuth } from "@/app/auth-context";
import {
  GraduationCap,
  Briefcase,
  Rocket,
  Search,
  MessageSquare,
  ShieldCheck,
  Mail,
  MapPin,
  User,
  Sparkles,
  ChevronRight,
  Filter,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Pill } from "@/components/shared";
import { Skeleton } from "@/components/ui/skeleton";
import { InquiryChat } from "@/components/network/InquiryChat";

export interface AdminContact {
  id: string; // user_id
  name: string;
  email?: string | null;
  role: "mentor" | "investor" | "entrepreneur";
  roleLabel: string;
  avatarUrl?: string | null;
  county?: string | null;
  subtitle: string;
  tags: string[];
  ventureId?: string;
}

export function AdminNetworkingHub() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const initialUserId = searchParams.get("userId");
  const initialRole = searchParams.get("chat"); // 'mentor' | 'investor' | 'entrepreneur'

  const [categoryFilter, setCategoryFilter] = useState<
    "all" | "mentors" | "investors" | "entrepreneurs"
  >(
    initialRole === "mentor"
      ? "mentors"
      : initialRole === "investor"
        ? "investors"
        : initialRole === "entrepreneur"
          ? "entrepreneurs"
          : "all",
  );
  const [search, setSearch] = useState("");
  const [selectedContactId, setSelectedContactId] = useState<string | null>(initialUserId || null);

  // 1. Fetch Mentors
  const { data: mentors = [], isLoading: mentorsLoading } = useQuery({
    queryKey: ["admin_networking_mentors"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("mentor_profiles")
        .select(
          "id, user_id, mentorship_capacity, expertise, approval_status, profiles:user_id(id, full_name, email, profile_photo_url, county_location)",
        );
      if (error) {
        console.warn("Could not load mentors:", error);
        return [];
      }
      return data ?? [];
    },
  });

  // 2. Fetch Investors / Complementors
  const { data: complementors = [], isLoading: complementorsLoading } = useQuery({
    queryKey: ["admin_networking_complementors"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("complementor_profiles")
        .select(
          "id, user_id, organization_name, org_type, sector_focus, approval_status, profiles:user_id(id, full_name, email, profile_photo_url, county_location)",
        );
      if (error) {
        console.warn("Could not load complementors:", error);
        return [];
      }
      return data ?? [];
    },
  });

  // 3. Fetch Entrepreneurs & Ventures
  const { data: ventures = [], isLoading: venturesLoading } = useQuery({
    queryKey: ["admin_networking_ventures"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("ventures")
        .select(
          "id, business_name, sector, stage, owner_id, profiles:owner_id(id, full_name, email, profile_photo_url, county_location)",
        )
        .not("owner_id", "is", null);
      if (error) {
        console.warn("Could not load ventures:", error);
        return [];
      }
      return data ?? [];
    },
  });

  // Consolidate into unified Contact directory
  const allContacts: AdminContact[] = useMemo(() => {
    const list: AdminContact[] = [];

    // Mentors
    for (const m of mentors) {
      const p = (m as any).profiles;
      if (!p?.id) continue;
      list.push({
        id: p.id,
        name: p.full_name || "Mentor",
        email: p.email,
        role: "mentor",
        roleLabel: "Verified Mentor",
        avatarUrl: p.profile_photo_url,
        county: p.county_location,
        subtitle: (m.expertise ?? []).slice(0, 2).join(", ") || "Business Mentor",
        tags: m.expertise ?? [],
      });
    }

    // Investors & Partners
    for (const c of complementors) {
      const p = (c as any).profiles;
      if (!p?.id) continue;
      list.push({
        id: p.id,
        name: p.full_name || c.organization_name || "Investor",
        email: p.email,
        role: "investor",
        roleLabel: c.org_type ? `${c.org_type}` : "Investor / Partner",
        avatarUrl: p.profile_photo_url,
        county: p.county_location,
        subtitle: c.organization_name || "Investment Partner",
        tags: c.sector_focus ?? [],
      });
    }

    // Entrepreneurs
    for (const v of ventures) {
      const p = (v as any).profiles;
      if (!p?.id) continue;
      // Avoid duplicate founders
      if (!list.some((existing) => existing.id === p.id)) {
        list.push({
          id: p.id,
          name: p.full_name || "Founder",
          email: p.email,
          role: "entrepreneur",
          roleLabel: "Founder / Entrepreneur",
          avatarUrl: p.profile_photo_url,
          county: p.county_location,
          subtitle: `Founder @ ${v.business_name} (${v.sector})`,
          tags: [v.sector, v.stage?.replace("_", " ")].filter(Boolean),
          ventureId: v.id,
        });
      }
    }

    return list;
  }, [mentors, complementors, ventures]);

  // Filter contacts by Category and Search query
  const filteredContacts = useMemo(() => {
    return allContacts.filter((c) => {
      // Role match
      if (categoryFilter === "mentors" && c.role !== "mentor") return false;
      if (categoryFilter === "investors" && c.role !== "investor") return false;
      if (categoryFilter === "entrepreneurs" && c.role !== "entrepreneur") return false;

      // Search match
      if (search.trim()) {
        const term = search.toLowerCase();
        const matchesName = c.name.toLowerCase().includes(term);
        const matchesEmail = (c.email ?? "").toLowerCase().includes(term);
        const matchesSubtitle = c.subtitle.toLowerCase().includes(term);
        const matchesCounty = (c.county ?? "").toLowerCase().includes(term);
        const matchesTags = c.tags.some((t) => t.toLowerCase().includes(term));
        return matchesName || matchesEmail || matchesSubtitle || matchesCounty || matchesTags;
      }
      return true;
    });
  }, [allContacts, categoryFilter, search]);

  // Set default selection if none selected and filtered list is available
  useEffect(() => {
    if (!selectedContactId && filteredContacts.length > 0) {
      setSelectedContactId(filteredContacts[0].id);
    }
  }, [filteredContacts, selectedContactId]);

  // Active contact
  const selectedContact = useMemo(() => {
    return allContacts.find((c) => c.id === selectedContactId) || null;
  }, [allContacts, selectedContactId]);

  const isLoading = mentorsLoading || complementorsLoading || venturesLoading;

  // Counts for pills
  const counts = useMemo(() => {
    return {
      all: allContacts.length,
      mentors: allContacts.filter((c) => c.role === "mentor").length,
      investors: allContacts.filter((c) => c.role === "investor").length,
      entrepreneurs: allContacts.filter((c) => c.role === "entrepreneur").length,
    };
  }, [allContacts]);

  return (
    <div className="w-full space-y-4">
      {/* Top Banner & Instructions */}
      <div className="rounded-xl border border-navy/15 bg-gradient-to-r from-navy via-navy/95 to-slate-900 text-white p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="grid size-8 place-items-center rounded-lg bg-gold text-navy font-bold shadow-xs">
                <MessageSquare className="size-4 fill-navy" />
              </span>
              <h2 className="font-display text-xl font-bold tracking-tight text-white">
                Admin Direct Communications Hub
              </h2>
              <Pill tone="gold" className="text-[10px] uppercase font-bold tracking-wider">
                Official Admin Line
              </Pill>
            </div>
            <p className="text-xs text-white/75 max-w-2xl mt-1">
              Start direct 1-on-1 conversations with verified Mentors, Investors, and Youth
              Entrepreneurs. All messages send real-time in-app dashboard notifications to the
              recipient.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="text-right text-xs text-white/70 hidden md:block">
              <div>{counts.mentors} Mentors</div>
              <div>
                {counts.investors} Investors · {counts.entrepreneurs} Founders
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Hub Split Layout */}
      <div className="grid lg:grid-cols-12 gap-5 h-[calc(100vh-14rem)] min-h-[580px] bg-white rounded-xl border border-border shadow-sm overflow-hidden">
        {/* Left Pane: Contacts Directory (5 cols) */}
        <div className="lg:col-span-5 border-r border-border flex flex-col h-full overflow-hidden bg-muted/5">
          {/* Filter Navigation Tabs */}
          <div className="p-3 border-b border-border bg-white space-y-3 shrink-0">
            <div className="flex flex-wrap gap-1.5">
              <button
                onClick={() => setCategoryFilter("all")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                  categoryFilter === "all"
                    ? "bg-navy text-white shadow-xs"
                    : "bg-muted text-muted-foreground hover:bg-muted/80 hover:text-navy"
                }`}
              >
                All
                <span className="text-[10px] opacity-75">({counts.all})</span>
              </button>

              <button
                onClick={() => setCategoryFilter("mentors")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                  categoryFilter === "mentors"
                    ? "bg-gold text-navy shadow-xs"
                    : "bg-muted text-muted-foreground hover:bg-muted/80 hover:text-navy"
                }`}
              >
                <GraduationCap className="size-3.5" />
                Mentors
                <span className="text-[10px] opacity-75">({counts.mentors})</span>
              </button>

              <button
                onClick={() => setCategoryFilter("investors")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                  categoryFilter === "investors"
                    ? "bg-emerald-600 text-white shadow-xs"
                    : "bg-muted text-muted-foreground hover:bg-muted/80 hover:text-navy"
                }`}
              >
                <Briefcase className="size-3.5" />
                Investors
                <span className="text-[10px] opacity-75">({counts.investors})</span>
              </button>

              <button
                onClick={() => setCategoryFilter("entrepreneurs")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                  categoryFilter === "entrepreneurs"
                    ? "bg-navy text-white shadow-xs"
                    : "bg-muted text-muted-foreground hover:bg-muted/80 hover:text-navy"
                }`}
              >
                <Rocket className="size-3.5" />
                Founders
                <span className="text-[10px] opacity-75">({counts.entrepreneurs})</span>
              </button>
            </div>

            {/* Search Box */}
            <div className="relative">
              <Search className="size-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, venture, expertise, or county..."
                className="pl-9 h-8 text-xs bg-surface border-border/80 rounded-lg"
              />
            </div>
          </div>

          {/* Contact List */}
          <div className="flex-1 overflow-y-auto p-2 space-y-1.5 custom-scrollbar">
            {isLoading ? (
              <div className="p-4 space-y-3">
                <Skeleton className="h-16 w-full rounded-xl" />
                <Skeleton className="h-16 w-full rounded-xl" />
                <Skeleton className="h-16 w-full rounded-xl" />
              </div>
            ) : filteredContacts.length === 0 ? (
              <div className="p-8 text-center text-xs text-muted-foreground">
                No contacts match your filter.
              </div>
            ) : (
              filteredContacts.map((contact) => {
                const isSelected = selectedContactId === contact.id;
                return (
                  <button
                    key={contact.id}
                    onClick={() => setSelectedContactId(contact.id)}
                    className={`w-full text-left p-3 rounded-xl transition-all flex items-start gap-3 border ${
                      isSelected
                        ? "bg-white border-gold shadow-sm ring-1 ring-gold/20"
                        : "bg-white/60 hover:bg-white border-border/70 hover:border-border"
                    }`}
                  >
                    {/* Avatar */}
                    <div className="size-10 rounded-full overflow-hidden bg-navy/10 border border-border shrink-0 grid place-items-center relative">
                      {contact.avatarUrl ? (
                        <img
                          src={contact.avatarUrl}
                          alt=""
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="font-bold text-navy text-xs">
                          {contact.name.substring(0, 2).toUpperCase()}
                        </span>
                      )}
                      <span
                        className={`absolute bottom-0 right-0 size-2.5 rounded-full ring-1 ring-white ${
                          contact.role === "mentor"
                            ? "bg-gold"
                            : contact.role === "investor"
                              ? "bg-emerald-500"
                              : "bg-navy"
                        }`}
                      />
                    </div>

                    {/* Meta */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <h4 className="font-bold text-xs text-navy truncate">{contact.name}</h4>
                        <span
                          className={`text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded ${
                            contact.role === "mentor"
                              ? "bg-gold/20 text-navy"
                              : contact.role === "investor"
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-navy/10 text-navy"
                          }`}
                        >
                          {contact.role}
                        </span>
                      </div>

                      <p className="text-[11px] text-muted-foreground truncate mt-0.5 font-medium">
                        {contact.subtitle}
                      </p>

                      {contact.county && (
                        <div className="flex items-center gap-1 text-[10px] text-muted-foreground mt-1">
                          <MapPin className="size-2.5 shrink-0 text-gold" />
                          <span className="truncate">{contact.county}</span>
                        </div>
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Pane: Active 1-on-1 Chat Conversation (7 cols) */}
        <div className="lg:col-span-7 flex flex-col h-full overflow-hidden bg-surface">
          {selectedContact ? (
            <div className="flex flex-col h-full">
              {/* Contact Profile Header */}
              <div className="px-5 py-3.5 bg-white border-b border-border flex items-center justify-between shrink-0 shadow-xs">
                <div className="flex items-center gap-3">
                  <div className="size-11 rounded-full overflow-hidden bg-navy/10 border-2 border-gold/30 shrink-0 grid place-items-center">
                    {selectedContact.avatarUrl ? (
                      <img
                        src={selectedContact.avatarUrl}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="font-bold text-navy text-sm">
                        {selectedContact.name.substring(0, 2).toUpperCase()}
                      </span>
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-display font-bold text-navy text-base">
                        {selectedContact.name}
                      </h3>
                      <Pill
                        tone={
                          selectedContact.role === "mentor"
                            ? "gold"
                            : selectedContact.role === "investor"
                              ? "success"
                              : "navy"
                        }
                        className="text-[10px] font-bold uppercase tracking-wider"
                      >
                        {selectedContact.roleLabel}
                      </Pill>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                      <span className="font-medium text-navy/80">{selectedContact.subtitle}</span>
                      {selectedContact.county && <span>• {selectedContact.county}</span>}
                    </div>
                  </div>
                </div>

                {selectedContact.email && (
                  <a
                    href={`mailto:${selectedContact.email}`}
                    className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-white text-xs font-semibold text-navy hover:border-gold hover:bg-gold/5 transition-all shadow-2xs"
                  >
                    <Mail className="size-3 text-gold" />
                    Email
                  </a>
                )}
              </div>

              {/* Chat View Component */}
              <div className="flex-1 overflow-hidden relative">
                <InquiryChat
                  key={selectedContact.id}
                  otherUserId={selectedContact.id}
                  ventureId={selectedContact.ventureId}
                />
              </div>
            </div>
          ) : (
            <div className="m-auto text-center p-8 max-w-sm space-y-3 text-muted-foreground">
              <div className="size-14 rounded-full bg-navy/5 text-navy mx-auto grid place-items-center shadow-xs">
                <MessageSquare className="size-7 text-gold" />
              </div>
              <h3 className="font-display font-bold text-navy text-lg">Select a Contact to Chat</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Choose a Mentor, Investor, or Founder from the directory on the left to start an
                official direct conversation.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
