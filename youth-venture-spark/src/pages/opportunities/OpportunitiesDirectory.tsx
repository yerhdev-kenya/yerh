import { useState } from "react";
import { AppShell } from "@/components/yerh/AppShell";
import { PremiumCard, Pill, DynamicActionButton } from "@/components/yerh/ui-bits";
import { OPPORTUNITIES, type Opportunity } from "@/app/mock-data";
import { ApplicationOverlay } from "./ApplicationOverlay";
import { Briefcase, Calendar, MapPin, Building2, Banknote, ArrowRight, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Complementors Gateway (LinkedIn Jobs-Board Style)                 */
/* ------------------------------------------------------------------ */

export default function OpportunitiesDirectory() {
  const [selectedOpp, setSelectedOpp] = useState<Opportunity | null>(OPPORTUNITIES[0] || null);
  const [isApplyOpen, setIsApplyOpen] = useState(false);

  const getOppColor = (type: string) => {
    switch(type) {
      case "Grant": return "bg-emerald-100 text-emerald-700";
      case "Incubation": return "bg-blue-100 text-blue-700";
      case "Competition": return "bg-purple-100 text-purple-700";
      default: return "bg-gold/15 text-gold-foreground";
    }
  };

  return (
    <AppShell 
      title="Opportunities & Funding" 
      subtitle="Connect with ecosystem complementors and unlock resources for your venture."
    >
      <div className="flex flex-col md:flex-row gap-6 h-[calc(100vh-140px)] -mx-4 px-4 sm:mx-0 sm:px-0">
        
        {/* LEFT PANE: Opportunities List */}
        <div className="md:w-5/12 lg:w-1/3 flex flex-col h-full bg-surface border border-border rounded-xl overflow-hidden shadow-sm shrink-0">
          <div className="p-4 border-b border-border bg-background">
            <h3 className="font-display font-semibold text-navy">Recommended for you</h3>
            <p className="text-xs text-muted-foreground mt-1">Based on your stage (Validation)</p>
          </div>
          
          <div className="flex-1 overflow-y-auto p-2 space-y-2">
            {OPPORTUNITIES.map(opp => (
              <button
                key={opp.id}
                onClick={() => setSelectedOpp(opp)}
                className={cn(
                  "w-full text-left p-4 rounded-lg transition-all duration-200 border",
                  selectedOpp?.id === opp.id 
                    ? "bg-white border-gold/40 shadow-sm ring-1 ring-gold/10" 
                    : "bg-transparent border-transparent hover:bg-white hover:border-border hover:shadow-sm"
                )}
              >
                <div className="flex items-start gap-3">
                  <div className="grid size-10 shrink-0 place-items-center rounded-md bg-navy/5">
                    <Building2 className="size-5 text-navy" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-display font-semibold text-navy truncate">{opp.title}</h4>
                    <p className="text-sm text-muted-foreground truncate">{opp.provider}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className={cn("text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-sm", getOppColor(opp.type))}>
                        {opp.type}
                      </span>
                      <span className="text-xs text-muted-foreground ml-auto">{opp.location}</span>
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
                
                <h2 className="mt-6 font-display text-2xl font-bold text-navy">{selectedOpp.title}</h2>
                <div className="text-lg text-muted-foreground mt-1">{selectedOpp.provider}</div>
                
                <div className="flex flex-wrap items-center gap-x-6 gap-y-3 mt-6 text-sm font-medium text-navy/80">
                  <div className="flex items-center gap-2">
                    <MapPin className="size-4 text-gold" />
                    {selectedOpp.location}
                  </div>
                  <div className="flex items-center gap-2">
                    <Banknote className="size-4 text-gold" />
                    {selectedOpp.amount}
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="size-4 text-gold" />
                    Deadline: {selectedOpp.deadline}
                  </div>
                </div>
              </div>

              {/* Detail Body */}
              <div className="p-8 space-y-8">
                <section>
                  <h3 className="font-display text-lg font-semibold text-navy mb-3">About the Opportunity</h3>
                  <div className="prose prose-sm max-w-none text-muted-foreground leading-relaxed">
                    <p>{selectedOpp.description}</p>
                  </div>
                </section>

                <section>
                  <h3 className="font-display text-lg font-semibold text-navy mb-3">Requirements & Eligibility</h3>
                  <ul className="space-y-3">
                    {selectedOpp.requirements.map((req, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                        <CheckCircle2 className="size-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span className="leading-relaxed">{req}</span>
                      </li>
                    ))}
                  </ul>
                </section>

                <section className="bg-navy/5 rounded-xl p-6 border border-navy/10">
                  <div className="flex items-start gap-4">
                    <div className="grid size-10 shrink-0 place-items-center rounded-full bg-navy text-white">
                      <Building2 className="size-5" />
                    </div>
                    <div>
                      <h4 className="font-display font-semibold text-navy">About {selectedOpp.provider}</h4>
                      <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
                        An active complementor in the YERH ecosystem dedicated to supporting youth-led ventures through financial and technical resources.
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
                <h3 className="font-display text-lg font-semibold text-navy">No opportunity selected</h3>
                <p className="text-muted-foreground mt-2">Select an opportunity from the list to view details.</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Application Dialog Overlay */}
      <ApplicationOverlay 
        opportunity={selectedOpp} 
        open={isApplyOpen} 
        onOpenChange={setIsApplyOpen} 
      />
    </AppShell>
  );
}
