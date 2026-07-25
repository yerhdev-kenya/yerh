import { useState } from "react";
import { AppShell } from "@/components/yerh/AppShell";
import { Button } from "@/components/ui/button";
import { PremiumCard, Pill, DynamicActionButton } from "@/components/yerh/ui-bits";
import { OPPORTUNITIES, COMPLEMENTOR_PROFILES, APPLICATIONS } from "@/app/mock-data";
import { Building2, Search, Target, Users, MapPin, Briefcase, Calendar, CheckCircle2, XCircle, ArrowRight, Plus } from "lucide-react";
import { Link } from "react-router-dom";

export default function ComplementorDashboard() {
  const [activeTab, setActiveTab] = useState<"opportunities" | "applications" | "profile">("opportunities");
  const profile = COMPLEMENTOR_PROFILES[0];
  const myOpportunities = OPPORTUNITIES; // For MVP, assuming all belong to this complementor

  return (
    <AppShell 
      title={`Dashboard - ${profile.organization}`}
      subtitle="Manage your opportunities, track applications, and discover high-potential youth ventures."
    >
      <div className="flex flex-col lg:flex-row gap-6 mb-8">
        <PremiumCard className="flex-1 p-6 lg:p-8 bg-navy text-white border-transparent shadow-lg">
          <div className="flex items-center gap-4 mb-4">
            <div className="grid size-12 place-items-center rounded-xl bg-white/10">
              <Briefcase className="size-6 text-gold" />
            </div>
            <div>
              <p className="text-sm text-white/60">Active Opportunities</p>
              <h3 className="text-3xl font-bold">{myOpportunities.filter(o => o.status === "Open").length}</h3>
            </div>
          </div>
        </PremiumCard>
        
        <PremiumCard className="flex-1 p-6 lg:p-8 shadow-sm border-border/50">
          <div className="flex items-center gap-4 mb-4">
            <div className="grid size-12 place-items-center rounded-xl bg-emerald-50">
              <Users className="size-6 text-emerald-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Applicants</p>
              <h3 className="text-3xl font-bold text-navy">{APPLICATIONS.length}</h3>
            </div>
          </div>
        </PremiumCard>

        <PremiumCard className="flex-1 p-6 lg:p-8 shadow-sm border-border/50">
          <div className="flex items-center gap-4 mb-4">
            <div className="grid size-12 place-items-center rounded-xl bg-gold/10">
              <Target className="size-6 text-gold-foreground" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Ventures Matched</p>
              <h3 className="text-3xl font-bold text-navy">{APPLICATIONS.filter(a => a.status === "Matched").length}</h3>
            </div>
          </div>
        </PremiumCard>
      </div>

      <div className="flex items-center justify-between mb-6 border-b border-border pb-4">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setActiveTab("opportunities")}
            className={`font-medium pb-4 -mb-[17px] transition-colors ${activeTab === "opportunities" ? "text-navy border-b-2 border-navy" : "text-muted-foreground hover:text-navy"}`}
          >
            My Opportunities
          </button>
          <button 
            onClick={() => setActiveTab("applications")}
            className={`font-medium pb-4 -mb-[17px] transition-colors ${activeTab === "applications" ? "text-navy border-b-2 border-navy" : "text-muted-foreground hover:text-navy"}`}
          >
            Incoming Applications
          </button>
          <button 
            onClick={() => setActiveTab("profile")}
            className={`font-medium pb-4 -mb-[17px] transition-colors ${activeTab === "profile" ? "text-navy border-b-2 border-navy" : "text-muted-foreground hover:text-navy"}`}
          >
            Organization Profile
          </button>
        </div>
        <Link to="/venture-discovery">
          <Button variant="outline" className="border-gold text-navy hover:bg-gold/10 gap-2 font-semibold">
            <Search className="size-4" />
            Discover Ventures
          </Button>
        </Link>
      </div>

      {activeTab === "opportunities" && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="font-display text-xl font-bold text-navy">Manage Opportunities</h3>
            <DynamicActionButton className="gap-2">
              <Plus className="size-4" />
              Post New
            </DynamicActionButton>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {myOpportunities.map(opp => (
              <PremiumCard key={opp.id} className="flex flex-col p-6 lg:p-8 border-border/60 shadow-sm">
                <div className="flex justify-between items-start gap-4 mb-5">
                  <div className="flex-1 min-w-0">
                    <Pill className="mb-3 bg-slate-100 text-navy font-semibold">{opp.type}</Pill>
                    <h4 className="font-display text-xl font-bold text-navy leading-tight break-words">{opp.title}</h4>
                  </div>
                  <div className={`shrink-0 text-[10px] uppercase tracking-wider font-bold px-2.5 py-1 rounded-sm ${opp.status === "Open" ? "bg-emerald-100 text-emerald-700" : "bg-muted text-muted-foreground"}`}>
                    {opp.status}
                  </div>
                </div>
                
                <div className="space-y-3 text-sm font-medium text-muted-foreground mb-8">
                  <div className="flex items-center gap-2"><MapPin className="size-4 text-gold" /> {opp.location}</div>
                  <div className="flex items-center gap-2"><Calendar className="size-4 text-gold" /> Deadline: {opp.deadline}</div>
                </div>
                
                <div className="mt-auto pt-5 border-t border-border flex justify-between items-center">
                  <div className="text-sm font-bold text-navy bg-slate-100 px-3 py-1 rounded-full">
                    {APPLICATIONS.filter(a => a.opportunityId === opp.id).length} Applicants
                  </div>
                  <Button variant="outline" size="sm" className="font-semibold hover:bg-slate-100" onClick={() => setActiveTab("applications")}>
                    View Candidates
                  </Button>
                </div>
              </PremiumCard>
            ))}
          </div>
        </div>
      )}

      {activeTab === "applications" && (
        <div className="space-y-6">
          <h3 className="font-display text-xl font-bold text-navy">Applicant Pipeline</h3>
          
          <div className="bg-white rounded-xl border border-border overflow-hidden">
            <table className="w-full text-sm text-left">
              <thead className="bg-surface text-navy font-semibold border-b border-border">
                <tr>
                  <th className="px-6 py-4">Venture</th>
                  <th className="px-6 py-4">Opportunity</th>
                  <th className="px-6 py-4">Applicant</th>
                  <th className="px-6 py-4">Applied</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {APPLICATIONS.map(app => {
                  const opp = myOpportunities.find(o => o.id === app.opportunityId);
                  return (
                    <tr key={app.id} className="hover:bg-navy/5 transition-colors">
                      <td className="px-6 py-4 font-medium text-navy">
                        <Link to={`/marketplace/venture/${app.ventureId}`} className="hover:text-gold transition-colors">{app.ventureName}</Link>
                      </td>
                      <td className="px-6 py-4 text-muted-foreground">{opp?.title}</td>
                      <td className="px-6 py-4 text-muted-foreground">{app.applicantName}</td>
                      <td className="px-6 py-4 text-muted-foreground">{app.appliedDate}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2 py-1 rounded-sm text-xs font-medium
                          ${app.status === 'Pending' ? 'bg-amber-100 text-amber-700' : 
                            app.status === 'Shortlisted' ? 'bg-blue-100 text-blue-700' :
                            app.status === 'Matched' ? 'bg-emerald-100 text-emerald-700' :
                            'bg-red-100 text-red-700'
                          }
                        `}>
                          {app.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right space-x-2">
                        <Button variant="ghost" size="sm" className="h-8 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"><CheckCircle2 className="size-4 mr-1"/> Accept</Button>
                        <Button variant="ghost" size="sm" className="h-8 text-red-600 hover:text-red-700 hover:bg-red-50"><XCircle className="size-4 mr-1"/> Reject</Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === "profile" && (
        <div className="max-w-3xl space-y-6">
          <h3 className="font-display text-xl font-bold text-navy mb-4">Organization Profile</h3>
          
          <PremiumCard>
            <div className="flex items-start gap-6">
              <div className="grid size-20 shrink-0 place-items-center rounded-xl bg-navy text-white text-3xl font-display font-bold">
                {profile.organization.charAt(0)}
              </div>
              <div className="flex-1 space-y-4">
                <div>
                  <h4 className="text-2xl font-bold text-navy">{profile.organization}</h4>
                  <p className="text-muted-foreground">{profile.type}</p>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Website</label>
                    <p className="font-medium text-navy">{profile.website}</p>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Contact</label>
                    <p className="font-medium text-navy">{profile.contactEmail}</p>
                  </div>
                  <div className="col-span-2">
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Sectors of Interest</label>
                    <div className="flex gap-2 mt-1">
                      {profile.focusSectors.map(s => <Pill key={s} className="bg-navy/5 text-navy">{s}</Pill>)}
                    </div>
                  </div>
                  <div className="col-span-2">
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Support Offered</label>
                    <div className="flex gap-2 mt-1">
                      {profile.supportOffered.map(s => <Pill key={s} className="bg-gold/10 text-gold-foreground border border-gold/20">{s}</Pill>)}
                    </div>
                  </div>
                </div>
                
                <div className="pt-4 mt-4 border-t border-border">
                  <Button variant="outline">Edit Profile</Button>
                </div>
              </div>
            </div>
          </PremiumCard>
        </div>
      )}

    </AppShell>
  );
}
