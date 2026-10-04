import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import { LikeButton } from "@/components/shared/LikeButton";
import {
  PremiumCard,
  ContentTabList,
  DynamicActionButton,
  Pill,
  EmptyHint,
} from "@/components/shared";
import { Skeleton } from "@/components/ui/skeleton";
import { useVenture } from "@/hooks/useMarketplace";
import {
  Building2,
  MapPin,
  TrendingUp,
  Users,
  ExternalLink,
  Mail,
  ArrowLeft,
  Globe,
} from "lucide-react";
import { getEffectiveWebsiteUrl, normalizeExternalUrl } from "@/lib/marketplace-url";

/* ------------------------------------------------------------------ */
/*  Venture Profile (LinkedIn Company Page Template)                  */
/* ------------------------------------------------------------------ */

const STAGE_LABELS: Record<string, string> = {
  idea: "Idea",
  validation: "Validation",
  mvp: "MVP",
  early_growth: "Early Growth",
  scaling: "Scaling",
};

interface TeamMember {
  name: string;
  role: string;
}

interface SocialLinks {
  linkedin?: string;
  twitter?: string;
  facebook?: string;
  instagram?: string;
  [key: string]: string | undefined;
}

export default function VentureProfile() {
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState("about");
  const { data: venture, isLoading } = useVenture(id);

  const tabs = [
    { id: "about", label: "About" },
    { id: "team", label: "Team" },
    { id: "products", label: "Products & Services" },
  ];

  if (isLoading) {
    return (
      <AppShell>
        <div className="max-w-5xl mx-auto space-y-6">
          <Skeleton className="h-48 w-full rounded-lg" />
          <Skeleton className="h-8 w-1/3" />
          <Skeleton className="h-4 w-2/3" />
        </div>
      </AppShell>
    );
  }

  if (!venture) {
    return (
      <AppShell>
        <div className="max-w-5xl mx-auto space-y-6">
          <Link
            to="/marketplace"
            className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-navy transition-colors"
          >
            <ArrowLeft className="mr-1.5 size-4" />
            Back to Directory
          </Link>
          <EmptyHint>
            This venture doesn't exist, isn't approved yet, or has been removed.
          </EmptyHint>
        </div>
      </AppShell>
    );
  }

  const teamMembers = (venture.team_members as TeamMember[] | null) ?? [];
  const socialLinks = (venture.social_links as SocialLinks | null) ?? {};
  const sdgTags = venture.sdg_tags ?? [];
  const approvedListings = (venture.marketplace_listings ?? []).filter(
    (l) => l.approval_status === "approved",
  );
  const socialEntries = Object.entries(socialLinks).filter(([, url]) => !!url);

  return (
    <AppShell>
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Back Link */}
        <Link
          to="/marketplace"
          className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-navy transition-colors mb-2"
        >
          <ArrowLeft className="mr-1.5 size-4" />
          Back to Directory
        </Link>

        {/* Profile Header (Cover Photo & Info) */}
        <div className="card-soft overflow-hidden">
          {/* Cover Photo Area */}
          <div className="h-48 bg-gradient-to-r from-navy via-navy to-[#0a1628] relative">
            <div
              className="absolute inset-0 opacity-20 mix-blend-overlay"
              style={{
                backgroundImage:
                  "radial-gradient(circle at 20px 20px, rgba(255,255,255,0.1) 1px, transparent 0)",
                backgroundSize: "40px 40px",
              }}
            ></div>
          </div>

          <div className="px-8 pb-8 relative">
            {/* Avatar overlapping cover */}
            {venture.logo_url ? (
              <img
                src={venture.logo_url}
                alt={venture.business_name}
                className="absolute -top-16 size-32 rounded-xl object-cover shadow-lg border-4 border-white"
              />
            ) : (
              <div className="absolute -top-16 grid size-32 place-items-center rounded-xl bg-white text-5xl font-bold text-navy shadow-lg border-4 border-white">
                {venture.business_name.charAt(0).toUpperCase()}
              </div>
            )}

            {/* Header Content */}
            <div className="pt-20 flex flex-col md:flex-row md:items-start justify-between gap-6">
              <div>
                <div className="flex items-center gap-4">
                  <h1 className="font-display text-3xl font-bold text-navy">
                    {venture.business_name}
                  </h1>
                  <LikeButton id={venture.id} type="venture" />
                </div>
                {venture.description && (
                  <p className="text-lg text-muted-foreground mt-1 line-clamp-2">
                    {venture.description}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 mt-4 text-sm font-medium text-muted-foreground">
                  <div className="flex items-center gap-1.5">
                    <Building2 className="size-4 text-navy/50" />
                    {venture.sector}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <TrendingUp className="size-4 text-navy/50" />
                    {STAGE_LABELS[venture.stage] ?? venture.stage}
                  </div>
                  {venture.location && (
                    <div className="flex items-center gap-1.5">
                      <MapPin className="size-4 text-navy/50" />
                      {venture.location}
                    </div>
                  )}
                  {teamMembers.length > 0 && (
                    <div className="flex items-center gap-1.5">
                      <Users className="size-4 text-navy/50" />
                      {teamMembers.length} team member{teamMembers.length === 1 ? "" : "s"}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex gap-3 shrink-0">
                {venture.contact_email && (
                  <a href={`mailto:${venture.contact_email}`}>
                    <DynamicActionButton variant="outline">
                      <Mail className="mr-2 size-4" />
                      Message
                    </DynamicActionButton>
                  </a>
                )}
                {venture.website_url && (
                  <a
                    href={normalizeExternalUrl(venture.website_url)!}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <DynamicActionButton>
                      <ExternalLink className="mr-2 size-4" />
                      Visit Website
                    </DynamicActionButton>
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="bg-surface sticky top-16 z-10 pt-4 pb-0 rounded-t-lg">
          <ContentTabList tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />
        </div>

        {/* Tab Content Panels */}
        <div className="py-4 min-h-[400px]">
          {/* ABOUT TAB */}
          {activeTab === "about" && (
            <div className="grid md:grid-cols-3 gap-8">
              <div className="md:col-span-2 space-y-8">
                <section>
                  <h2 className="font-display text-xl font-bold text-navy mb-4">Overview</h2>
                  <div className="prose prose-sm max-w-none text-muted-foreground leading-relaxed">
                    <p>{venture.description || "This venture hasn't added a description yet."}</p>
                  </div>
                </section>

                {sdgTags.length > 0 && (
                  <section>
                    <h2 className="font-display text-xl font-bold text-navy mb-4">SDG Focus</h2>
                    <div className="flex flex-wrap gap-2">
                      {sdgTags.map((tag) => (
                        <Pill key={tag} tone="navy">
                          {tag}
                        </Pill>
                      ))}
                    </div>
                  </section>
                )}

                {socialEntries.length > 0 && (
                  <section>
                    <h2 className="font-display text-xl font-bold text-navy mb-4">Connect</h2>
                    <div className="flex flex-wrap gap-3">
                      {socialEntries.map(([platform, url]) => (
                        <a
                          key={platform}
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-sm font-medium text-navy hover:text-gold"
                        >
                          <Globe className="size-4" />
                          {platform}
                        </a>
                      ))}
                    </div>
                  </section>
                )}
              </div>

              <div className="space-y-6">
                <PremiumCard className="p-6">
                  <h3 className="font-display font-semibold text-navy mb-4">Venture Details</h3>
                  <div className="space-y-4">
                    {venture.impact_area && (
                      <div className="border-b border-border pb-3 last:border-0 last:pb-0">
                        <div className="text-xs text-muted-foreground uppercase tracking-wider font-medium">
                          Impact Area
                        </div>
                        <div className="font-bold text-lg text-navy mt-1">
                          {venture.impact_area}
                        </div>
                      </div>
                    )}
                    {venture.is_women_led && (
                      <div className="border-b border-border pb-3 last:border-0 last:pb-0">
                        <Pill tone="gold">Women-led</Pill>
                      </div>
                    )}
                    <div className="border-b border-border pb-3 last:border-0 last:pb-0">
                      <div className="text-xs text-muted-foreground uppercase tracking-wider font-medium">
                        Founded
                      </div>
                      <div className="font-bold text-lg text-navy mt-1">
                        {new Date(venture.created_at).getFullYear()}
                      </div>
                    </div>
                  </div>
                </PremiumCard>
              </div>
            </div>
          )}

          {/* TEAM TAB */}
          {activeTab === "team" && (
            <div>
              {teamMembers.length > 0 ? (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {teamMembers.map((member, idx) => (
                    <PremiumCard key={`${member.name}-${idx}`} className="p-6 text-center">
                      <div className="mx-auto grid size-20 place-items-center rounded-full bg-navy/5 text-xl font-bold text-navy mb-4">
                        {member.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </div>
                      <h3 className="font-display font-bold text-navy">{member.name}</h3>
                      <p className="text-sm text-muted-foreground mt-1">{member.role}</p>
                    </PremiumCard>
                  ))}
                </div>
              ) : (
                <EmptyHint>This venture hasn't listed any team members yet.</EmptyHint>
              )}
            </div>
          )}

          {/* PRODUCTS TAB */}
          {activeTab === "products" && (
            <div>
              {approvedListings.length > 0 ? (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {approvedListings.map((p) => {
                    const websiteUrl = getEffectiveWebsiteUrl({ ...p, ventures: venture });
                    return (
                      <PremiumCard key={p.id} className="p-0 flex flex-col h-full">
                        {p.image_urls?.[0] ? (
                          <img
                            src={p.image_urls[0]}
                            alt={p.title}
                            className="aspect-[4/3] w-full object-cover"
                          />
                        ) : (
                          <div className="aspect-[4/3] bg-gradient-to-br from-navy to-navy/70" />
                        )}
                        <div className="p-5 flex flex-col flex-1">
                          <Pill tone="gold" className="w-fit mb-3">
                            {p.category}
                          </Pill>
                          <h3 className="font-display font-semibold text-lg text-navy leading-tight">
                            {p.title}
                          </h3>
                          {p.description && (
                            <p className="text-sm text-muted-foreground mt-2 line-clamp-2">
                              {p.description}
                            </p>
                          )}
                          <div className="mt-auto pt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border mt-4">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-gold-foreground text-sm">
                                {p.price_indicator || "Price on request"}
                              </span>
                              <LikeButton id={p.id} type="product" />
                            </div>
                            <div className="flex items-center gap-1.5">
                              {websiteUrl && (
                                <a href={websiteUrl} target="_blank" rel="noopener noreferrer">
                                  <DynamicActionButton
                                    size="sm"
                                    variant="outline"
                                    className="text-xs"
                                  >
                                    <ExternalLink className="mr-1 size-3" /> Website
                                  </DynamicActionButton>
                                </a>
                              )}
                              <Link to={`/marketplace/product/${p.id}`}>
                                <DynamicActionButton
                                  size="sm"
                                  variant="outline"
                                  className="text-xs"
                                >
                                  Details
                                </DynamicActionButton>
                              </Link>
                            </div>
                          </div>
                        </div>
                      </PremiumCard>
                    );
                  })}
                </div>
              ) : (
                <div className="card-soft p-12 text-center">
                  <h3 className="font-display text-lg font-semibold text-navy">
                    No products listed yet
                  </h3>
                  <p className="text-muted-foreground mt-2">
                    This venture hasn't added any products to the marketplace.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
