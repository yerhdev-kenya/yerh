import { useEffect, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { PremiumCard, DynamicActionButton } from "@/components/shared";
import { ApplicationOverlay } from "./ApplicationOverlay";
import { Input } from "@/components/ui/input";
import { Briefcase, Calendar, Building2, ArrowRight, Star, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { useOpportunities } from "@/hooks/useComplementors";
import { complementorDescriptor } from "@/config/roles";
import type { ComplementorProfile, Opportunity } from "@/lib/rows";

type OpportunityWithComplementor = Opportunity & { complementor_profiles: ComplementorProfile };

const OPPORTUNITY_TYPES: { value: string; label: string }[] = [
  { value: "grant", label: "Grant" },
  { value: "call_for_applications", label: "Call for Applications" },
  { value: "incubation_slot", label: "Incubation Slot" },
  { value: "investor_office_hours", label: "Investor Office Hours" },
  { value: "procurement", label: "Procurement" },
  { value: "competition", label: "Competition" },
  { value: "technical_assistance", label: "Technical Assistance" },
];

function typeLabel(type: string) {
  return OPPORTUNITY_TYPES.find((t) => t.value === type)?.label ?? type;
}

function getOppColor(type: string) {
  switch (type) {
    case "grant":
      return "bg-emerald-100 text-emerald-700";
    case "incubation_slot":
      return "bg-blue-100 text-blue-700";
    case "competition":
      return "bg-purple-100 text-purple-700";
    default:
      return "bg-gold/15 text-gold-foreground";
  }
}

/* ------------------------------------------------------------------ */
/*  Complementors Gateway (LinkedIn Jobs-Board Style)                 */
/* ------------------------------------------------------------------ */

export default function OpportunitiesDirectory() {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("");
  const [selectedOppId, setSelectedOppId] = useState<string | null>(null);
  const [isApplyOpen, setIsApplyOpen] = useState(false);

  const { data: opportunities, isLoading } = useOpportunities({
    type: typeFilter || undefined,
    search: search || undefined,
  });

  useEffect(() => {
    if (!selectedOppId && opportunities && opportunities.length > 0) {
      setSelectedOppId(opportunities[0].id);
    }
  }, [opportunities, selectedOppId]);

  const selectedOpp: OpportunityWithComplementor | undefined = opportunities?.find(
    (o) => o.id === selectedOppId,
  );

  return (
    <AppShell
      title="Opportunities & Funding"
      subtitle="Connect with ecosystem complementors and unlock resources for your venture."
    >
      <div className="flex flex-col md:flex-row gap-6 h-[calc(100vh-140px)] -mx-4 px-4 sm:mx-0 sm:px-0">
        {/* LEFT PANE: Opportunities List */}
        <div className="md:w-5/12 lg:w-1/3 flex flex-col h-full bg-surface border border-border rounded-xl overflow-hidden shadow-sm shrink-0">
          <div className="p-4 border-b border-border bg-background space-y-3">
            <h3 className="font-display font-semibold text-navy">Open Opportunities</h3>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search opportunities..."
                className="pl-9"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                onClick={() => setTypeFilter("")}
                className={cn(
                  "text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full border",
                  typeFilter === ""
                    ? "bg-navy text-white border-navy"
                    : "bg-transparent text-muted-foreground border-border",
                )}
              >
                All
              </button>
              {OPPORTUNITY_TYPES.map((t) => (
                <button
                  key={t.value}
                  onClick={() => setTypeFilter(t.value)}
                  className={cn(
                    "text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full border",
                    typeFilter === t.value
                      ? "bg-navy text-white border-navy"
                      : "bg-transparent text-muted-foreground border-border",
                  )}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-2">
            {isLoading && (
              <p className="text-sm text-muted-foreground p-4">Loading opportunities...</p>
            )}
            {!isLoading && opportunities?.length === 0 && (
              <p className="text-sm text-muted-foreground p-4">
                No open opportunities match your filters right now.
              </p>
            )}
            {opportunities?.map((opp) => (
              <button
                key={opp.id}
                onClick={() => setSelectedOppId(opp.id)}
                className={cn(
                  "w-full text-left p-4 rounded-lg transition-all duration-200 border",
                  selectedOppId === opp.id
                    ? "bg-white border-gold/40 shadow-sm ring-1 ring-gold/10"
                    : "bg-transparent border-transparent hover:bg-white hover:border-border hover:shadow-sm",
                )}
              >
                <div className="flex items-start gap-3">
                  <div className="grid size-10 shrink-0 place-items-center rounded-md bg-navy/5">
                    {opp.is_featured ? (
                      <Star className="size-5 text-gold" />
                    ) : (
                      <Building2 className="size-5 text-navy" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-display font-semibold text-navy truncate">{opp.title}</h4>
                    <p className="text-sm text-muted-foreground truncate">
                      {opp.complementor_profiles?.organization_name}
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <span
                        className={cn(
                          "text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-sm",
                          getOppColor(opp.opportunity_type),
                        )}
                      >
                        {typeLabel(opp.opportunity_type)}
                      </span>
                      <span className="text-xs text-muted-foreground ml-auto">
                        Due {new Date(opp.deadline).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* RIGHT PANE: Detailed View */}
        <div className="flex-1 flex flex-col h-full bg-white border border-border rounded-xl overflow-hidden shadow-sm">
          {selectedOpp ? (
            <div className="flex-1 overflow-y-auto">
              {/* Detail Header */}
              <div className="p-8 border-b border-border bg-gradient-to-br from-surface to-background">
                <div className="flex items-start justify-between gap-4">
                  <div className="grid size-16 shrink-0 place-items-center rounded-xl bg-white shadow-sm border border-border">
                    <Briefcase className="size-8 text-navy" />
                  </div>
                  <DynamicActionButton onClick={() => setIsApplyOpen(true)}>
                    Apply Now
                    <ArrowRight className="ml-1.5 size-4" />
                  </DynamicActionButton>
                </div>

                <h2 className="mt-6 font-display text-2xl font-bold text-navy">
                  {selectedOpp.title}
                </h2>
                <div className="text-lg text-muted-foreground mt-1">
                  {selectedOpp.complementor_profiles?.organization_name}
                </div>

                <div className="flex flex-wrap items-center gap-x-6 gap-y-3 mt-6 text-sm font-medium text-navy/80">
                  <div className="flex items-center gap-2">
                    <Building2 className="size-4 text-gold" />
                    {typeLabel(selectedOpp.opportunity_type)}
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="size-4 text-gold" />
                    Deadline: {new Date(selectedOpp.deadline).toLocaleDateString()}
                  </div>
                </div>
              </div>

              {/* Detail Body */}
              <div className="p-8 space-y-8">
                <section>
                  <h3 className="font-display text-lg font-semibold text-navy mb-3">
                    About the Opportunity
                  </h3>
                  <div className="prose prose-sm max-w-none text-muted-foreground leading-relaxed whitespace-pre-wrap">
                    <p>{selectedOpp.description}</p>
                  </div>
                </section>

                {selectedOpp.eligibility_criteria && (
                  <section>
                    <h3 className="font-display text-lg font-semibold text-navy mb-3">
                      Eligibility Criteria
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">
                      {selectedOpp.eligibility_criteria}
                    </p>
                  </section>
                )}

                <section className="bg-navy/5 rounded-xl p-6 border border-navy/10">
                  <div className="flex items-start gap-4">
                    <div className="grid size-10 shrink-0 place-items-center rounded-full bg-navy text-white">
                      <Building2 className="size-5" />
                    </div>
                    <div>
                      <h4 className="font-display font-semibold text-navy">
                        About {selectedOpp.complementor_profiles?.organization_name}
                      </h4>
                      <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
                        {complementorDescriptor(selectedOpp.complementor_profiles ?? {})} in the
                        YERH ecosystem
                        {selectedOpp.complementor_profiles?.sector_focus?.length
                          ? ` focused on ${selectedOpp.complementor_profiles.sector_focus.join(", ")}.`
                          : "."}
                      </p>
                    </div>
                  </div>
                </section>
              </div>
            </div>
          ) : (
            <div className="flex-1 grid place-items-center text-center p-8">
              <div>
                <Briefcase className="mx-auto size-12 text-muted-foreground/30 mb-4" />
                <h3 className="font-display text-lg font-semibold text-navy">
                  No opportunity selected
                </h3>
                <p className="text-muted-foreground mt-2">
                  Select an opportunity from the list to view details.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Application Dialog Overlay */}
      <ApplicationOverlay
        opportunity={selectedOpp ?? null}
        open={isApplyOpen}
        onOpenChange={setIsApplyOpen}
      />
    </AppShell>
  );
}
