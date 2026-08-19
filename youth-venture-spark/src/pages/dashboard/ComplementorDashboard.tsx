import { useState, type FormEvent } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  PremiumCard,
  Pill,
  DynamicActionButton,
  EmptyHint,
  NextActionsCard,
  type NextAction,
} from "@/components/shared";
import {
  Search,
  Target,
  Users,
  Calendar,
  CheckCircle2,
  XCircle,
  Plus,
  X,
  Star,
  ChevronDown,
  ChevronUp,
  Briefcase,
} from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import {
  useMyComplementorProfile,
  useCreateComplementorProfile,
  useMyOpportunities,
  useCreateOpportunity,
  useOpportunityApplications,
  useUpdateApplicationStatus,
  useRevealApplicantContact,
  type OpportunityApplicationWithParties,
} from "@/hooks/useComplementors";
import type {
  ComplementorProfile,
  ComplementorProfileInsert,
  Opportunity,
  OpportunityInsert,
  OpportunityApplication,
} from "@/lib/rows";
import { COMPLEMENTOR_ORG_TYPES } from "@/config/apply-content";

const COMPLEMENTOR_TYPES: { value: "investor" | "partner"; label: string }[] = [
  { value: "investor", label: "Investor" },
  { value: "partner", label: "Partner" },
];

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

function statusToneClass(status: string) {
  switch (status) {
    case "shortlisted":
      return "bg-blue-100 text-blue-700";
    case "awarded":
      return "bg-emerald-100 text-emerald-700";
    case "rejected":
      return "bg-red-100 text-red-700";
    case "under_review":
      return "bg-purple-100 text-purple-700";
    default:
      return "bg-amber-100 text-amber-700";
  }
}

/** COM-005: reveals the applicant's phone once they've shared it — gated server-side. */
function ContactCell({ app }: { app: OpportunityApplicationWithParties }) {
  const reveal = useRevealApplicantContact();
  const [phone, setPhone] = useState<string | null>(null);

  if (!app.contact_shared_at) {
    return <span className="text-xs text-muted-foreground">Not shared</span>;
  }
  if (phone) {
    return <span className="text-sm font-medium text-navy">{phone}</span>;
  }
  return (
    <Button
      variant="ghost"
      size="sm"
      className="h-7 text-xs text-navy hover:bg-navy/5"
      disabled={reveal.isPending}
      onClick={() =>
        reveal.mutate(app.id, {
          onSuccess: (value) => setPhone(value || "—"),
          onError: (err) =>
            toast.error(err instanceof Error ? err.message : "Could not reveal contact."),
        })
      }
    >
      {reveal.isPending ? "Revealing…" : "Reveal contact"}
    </Button>
  );
}

/** Applicant pipeline for a single opportunity, loaded only when its card is expanded. */
function ApplicantsPanel({ opportunity }: { opportunity: Opportunity }) {
  const { data: applications, isLoading } = useOpportunityApplications(opportunity.id);
  const updateStatus = useUpdateApplicationStatus();

  const apps = applications ?? [];

  function setStatus(id: string, status: OpportunityApplication["status"]) {
    updateStatus.mutate(
      { id, status },
      {
        onSuccess: () => toast.success("Application updated."),
        onError: (err) =>
          toast.error(err instanceof Error ? err.message : "Could not update this application."),
      },
    );
  }

  if (isLoading) return <p className="text-sm text-muted-foreground py-4">Loading applicants...</p>;
  if (apps.length === 0) return <EmptyHint>No applications yet for this opportunity.</EmptyHint>;

  return (
    <div className="bg-white rounded-xl border border-border overflow-x-auto mt-4">
      <table className="w-full text-sm text-left">
        <thead className="bg-surface text-navy font-semibold border-b border-border">
          <tr>
            <th className="px-4 py-3">Venture</th>
            <th className="px-4 py-3">Applicant</th>
            <th className="px-4 py-3">Contact</th>
            <th className="px-4 py-3">Applied</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {apps.map((app) => (
            <tr key={app.id} className="hover:bg-navy/5 transition-colors">
              <td className="px-4 py-3 font-medium text-navy whitespace-nowrap">
                <Link
                  to={`/marketplace/venture/${app.venture_id}`}
                  className="hover:text-gold transition-colors"
                >
                  {app.ventures?.business_name ?? "—"}
                </Link>
              </td>
              <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">
                {app.applicant?.full_name ?? "—"}
              </td>
              <td className="px-4 py-3 whitespace-nowrap">
                <ContactCell app={app} />
              </td>
              <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">
                {new Date(app.applied_at).toLocaleDateString()}
              </td>
              <td className="px-4 py-3">
                <span
                  className={`inline-flex items-center px-2 py-1 rounded-sm text-xs font-medium capitalize ${statusToneClass(app.status)}`}
                >
                  {app.status.replace(/_/g, " ")}
                </span>
              </td>
              <td className="px-4 py-3 text-right whitespace-nowrap">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                  disabled={updateStatus.isPending}
                  onClick={() => setStatus(app.id, "shortlisted")}
                >
                  <Star className="size-4 mr-1" /> Shortlist
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
                  disabled={updateStatus.isPending}
                  onClick={() => setStatus(app.id, "awarded")}
                >
                  <CheckCircle2 className="size-4 mr-1" /> Accept
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                  disabled={updateStatus.isPending}
                  onClick={() => setStatus(app.id, "rejected")}
                >
                  <XCircle className="size-4 mr-1" /> Reject
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function ComplementorDashboard() {
  const { data: profile, isLoading: profileLoading } = useMyComplementorProfile();
  const createProfile = useCreateComplementorProfile();

  const [profileForm, setProfileForm] = useState({
    organization_name: "",
    complementor_type: "" as "" | "investor" | "partner",
    org_type: "",
    sector_focus: [] as string[],
    sectorInput: "",
    contact_person: "",
    website_url: "",
    eligibility_criteria: "",
  });

  function addSector() {
    const v = profileForm.sectorInput.trim();
    if (!v) return;
    setProfileForm((f) =>
      f.sector_focus.includes(v)
        ? { ...f, sectorInput: "" }
        : { ...f, sector_focus: [...f.sector_focus, v], sectorInput: "" },
    );
  }

  function removeSector(s: string) {
    setProfileForm((f) => ({ ...f, sector_focus: f.sector_focus.filter((x) => x !== s) }));
  }

  function submitProfile(e: FormEvent) {
    e.preventDefault();
    if (
      !profileForm.organization_name.trim() ||
      !profileForm.complementor_type ||
      !profileForm.org_type ||
      !profileForm.contact_person.trim() ||
      profileForm.sector_focus.length === 0
    ) {
      toast.error(
        "Organization name, Investor/Partner, type, contact person and at least one sector are required.",
      );
      return;
    }
    const payload: Omit<ComplementorProfileInsert, "user_id"> = {
      organization_name: profileForm.organization_name.trim(),
      complementor_type: profileForm.complementor_type || null,
      org_type: profileForm.org_type,
      sector_focus: profileForm.sector_focus,
      contact_person: profileForm.contact_person.trim(),
      website_url: profileForm.website_url.trim() || null,
      eligibility_criteria: profileForm.eligibility_criteria.trim() || null,
    };
    createProfile.mutate(payload, {
      onSuccess: () =>
        toast.success("Profile submitted. It will appear once an admin approves it."),
      onError: (err) =>
        toast.error(
          err instanceof Error ? err.message : "Could not create your organization profile.",
        ),
    });
  }

  if (profileLoading) {
    return (
      <AppShell title="Complementor Dashboard">
        <p className="text-sm text-muted-foreground">Loading your profile...</p>
      </AppShell>
    );
  }

  if (!profile) {
    return (
      <AppShell
        title="Become a Complementor"
        subtitle="Set up your organization profile to start posting opportunities and discovering youth-led ventures."
      >
        <div className="max-w-2xl">
          <PremiumCard className="p-6 lg:p-8">
            <form onSubmit={submitProfile} className="space-y-5">
              <div className="grid gap-2">
                <Label htmlFor="organization_name">Organization Name</Label>
                <Input
                  id="organization_name"
                  value={profileForm.organization_name}
                  onChange={(e) =>
                    setProfileForm((f) => ({ ...f, organization_name: e.target.value }))
                  }
                  placeholder="e.g. KCB Foundation"
                  required
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="complementor_type">You are joining as</Label>
                <Select
                  value={profileForm.complementor_type}
                  onValueChange={(v) =>
                    setProfileForm((f) => ({
                      ...f,
                      complementor_type: v as "investor" | "partner",
                      // The two entities pick from different lists.
                      org_type: "",
                    }))
                  }
                >
                  <SelectTrigger id="complementor_type">
                    <SelectValue placeholder="Investor or Partner" />
                  </SelectTrigger>
                  <SelectContent>
                    {COMPLEMENTOR_TYPES.map((t) => (
                      <SelectItem key={t.value} value={t.value}>
                        {t.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="org_type">Organization Type</Label>
                <Select
                  value={profileForm.org_type}
                  disabled={!profileForm.complementor_type}
                  onValueChange={(v) => setProfileForm((f) => ({ ...f, org_type: v }))}
                >
                  <SelectTrigger id="org_type">
                    <SelectValue
                      placeholder={
                        profileForm.complementor_type
                          ? "Select a type"
                          : "Choose Investor or Partner first"
                      }
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {(profileForm.complementor_type
                      ? COMPLEMENTOR_ORG_TYPES[profileForm.complementor_type]
                      : []
                    ).map((t) => (
                      <SelectItem key={t} value={t}>
                        {t}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="contact_person">Contact Person</Label>
                <Input
                  id="contact_person"
                  value={profileForm.contact_person}
                  onChange={(e) =>
                    setProfileForm((f) => ({ ...f, contact_person: e.target.value }))
                  }
                  placeholder="Full name of the primary contact"
                  required
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="website_url">Website (Optional)</Label>
                <Input
                  id="website_url"
                  type="url"
                  value={profileForm.website_url}
                  onChange={(e) => setProfileForm((f) => ({ ...f, website_url: e.target.value }))}
                  placeholder="https://..."
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="sector_focus">Sectors of Interest</Label>
                <div className="flex gap-2">
                  <Input
                    id="sector_focus"
                    value={profileForm.sectorInput}
                    onChange={(e) => setProfileForm((f) => ({ ...f, sectorInput: e.target.value }))}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addSector();
                      }
                    }}
                    placeholder="e.g. AgriTech — press Enter to add"
                  />
                  <Button type="button" variant="outline" onClick={addSector}>
                    Add
                  </Button>
                </div>
                {profileForm.sector_focus.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-1">
                    {profileForm.sector_focus.map((s) => (
                      <Pill key={s} tone="navy" className="flex items-center gap-1.5">
                        {s}
                        <button
                          type="button"
                          onClick={() => removeSector(s)}
                          className="hover:text-gold"
                        >
                          <X className="size-3" />
                        </button>
                      </Pill>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid gap-2">
                <Label htmlFor="eligibility_criteria">
                  General Eligibility Criteria (Optional)
                </Label>
                <Textarea
                  id="eligibility_criteria"
                  value={profileForm.eligibility_criteria}
                  onChange={(e) =>
                    setProfileForm((f) => ({ ...f, eligibility_criteria: e.target.value }))
                  }
                  placeholder="What kind of ventures do you typically support?"
                  className="h-24"
                />
              </div>

              <p className="text-xs text-muted-foreground">
                Your profile starts as <strong>pending</strong> and becomes visible to founders once
                a YERH admin approves it.
              </p>

              <DynamicActionButton
                type="submit"
                loading={createProfile.isPending}
                disabled={createProfile.isPending}
                className="w-full"
              >
                Submit Organization Profile
              </DynamicActionButton>
            </form>
          </PremiumCard>
        </div>
      </AppShell>
    );
  }

  return <ApprovedComplementorView profile={profile} />;
}

function ApprovedComplementorView({ profile }: { profile: ComplementorProfile }) {
  const [activeTab, setActiveTab] = useState<"opportunities" | "profile">("opportunities");
  const [showPostForm, setShowPostForm] = useState(false);
  const [expandedOpportunityId, setExpandedOpportunityId] = useState<string | null>(null);

  const { data: opportunities, isLoading: opportunitiesLoading } = useMyOpportunities();
  const createOpportunity = useCreateOpportunity();

  const [oppForm, setOppForm] = useState({
    title: "",
    description: "",
    eligibility_criteria: "",
    deadline: "",
    opportunity_type: "grant",
  });

  function submitOpportunity(e: FormEvent) {
    e.preventDefault();
    if (!oppForm.title.trim() || !oppForm.description.trim() || !oppForm.deadline) {
      toast.error("Title, description, and deadline are required.");
      return;
    }
    const payload: OpportunityInsert = {
      complementor_id: profile.id,
      title: oppForm.title.trim(),
      description: oppForm.description.trim(),
      eligibility_criteria: oppForm.eligibility_criteria.trim() || null,
      deadline: new Date(oppForm.deadline).toISOString(),
      opportunity_type: oppForm.opportunity_type,
    };
    createOpportunity.mutate(payload, {
      onSuccess: () => {
        toast.success("Opportunity submitted for approval.");
        setOppForm({
          title: "",
          description: "",
          eligibility_criteria: "",
          deadline: "",
          opportunity_type: "grant",
        });
        setShowPostForm(false);
      },
      onError: (err) =>
        toast.error(err instanceof Error ? err.message : "Could not post this opportunity."),
    });
  }

  const opportunityList = opportunities ?? [];
  const openCount = opportunityList.filter(
    (o) => o.approval_status === "approved" && new Date(o.deadline) > new Date(),
  ).length;

  const nextActions = [
    opportunityList.length === 0 && {
      key: "post-opportunity",
      icon: <Plus className="size-5" />,
      title: "Post your first opportunity",
      description: "Grants, calls for applications or an incubation slot — get discovered.",
      onClick: () => {
        setActiveTab("opportunities");
        setShowPostForm(true);
      },
    },
    profile.approval_status === "approved" && {
      key: "discover",
      icon: <Search className="size-5" />,
      title: "Discover ventures",
      description: "Browse founders whose sector focus matches yours.",
      to: "/venture-discovery",
    },
  ].filter(Boolean) as NextAction[];

  return (
    <AppShell
      title={`Dashboard - ${profile.organization_name}`}
      subtitle="Manage your opportunities, track applications, and discover high-potential youth ventures."
    >
      {profile.approval_status !== "approved" && (
        <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-800">
          Your organization profile is{" "}
          <strong className="capitalize">{profile.approval_status}</strong>.{" "}
          {profile.approval_status === "pending"
            ? "An admin needs to approve it before your opportunities become publicly visible."
            : "Contact YERH support for details."}
        </div>
      )}

      <NextActionsCard actions={nextActions} />

      <div className="flex flex-col lg:flex-row gap-6 mb-8">
        <PremiumCard className="flex-1 p-6 lg:p-8 bg-navy text-white border-transparent shadow-lg">
          <div className="flex items-center gap-4 mb-4">
            <div className="grid size-12 place-items-center rounded-xl bg-white/10">
              <Briefcase className="size-6 text-gold" />
            </div>
            <div>
              <p className="text-sm text-white/60">Open Opportunities</p>
              <h3 className="text-3xl font-bold">{openCount}</h3>
            </div>
          </div>
        </PremiumCard>

        <PremiumCard className="flex-1 p-6 lg:p-8 shadow-sm border-border/50">
          <div className="flex items-center gap-4 mb-4">
            <div className="grid size-12 place-items-center rounded-xl bg-emerald-50">
              <Users className="size-6 text-emerald-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Opportunities Posted</p>
              <h3 className="text-3xl font-bold text-navy">{opportunityList.length}</h3>
            </div>
          </div>
        </PremiumCard>

        <PremiumCard className="flex-1 p-6 lg:p-8 shadow-sm border-border/50">
          <div className="flex items-center gap-4 mb-4">
            <div className="grid size-12 place-items-center rounded-xl bg-gold/10">
              <Target className="size-6 text-gold-foreground" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Sectors of Interest</p>
              <h3 className="text-lg font-bold text-navy">{profile.sector_focus.length}</h3>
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
            onClick={() => setActiveTab("profile")}
            className={`font-medium pb-4 -mb-[17px] transition-colors ${activeTab === "profile" ? "text-navy border-b-2 border-navy" : "text-muted-foreground hover:text-navy"}`}
          >
            Organization Profile
          </button>
        </div>
        <Link to="/venture-discovery">
          <Button
            variant="outline"
            className="border-gold text-navy hover:bg-gold/10 gap-2 font-semibold"
          >
            <Search className="size-4" />
            Discover Ventures
          </Button>
        </Link>
      </div>

      {activeTab === "opportunities" && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="font-display text-xl font-bold text-navy">Manage Opportunities</h3>
            <DynamicActionButton className="gap-2" onClick={() => setShowPostForm((v) => !v)}>
              <Plus className="size-4" />
              {showPostForm ? "Close" : "Post New"}
            </DynamicActionButton>
          </div>

          {showPostForm && (
            <PremiumCard className="p-6 lg:p-8">
              <form onSubmit={submitOpportunity} className="space-y-5">
                <div className="grid gap-2">
                  <Label htmlFor="opp_title">Title</Label>
                  <Input
                    id="opp_title"
                    value={oppForm.title}
                    onChange={(e) => setOppForm((f) => ({ ...f, title: e.target.value }))}
                    placeholder="e.g. Youth AgriTech Grant 2026"
                    required
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="opp_type">Opportunity Type</Label>
                  <Select
                    value={oppForm.opportunity_type}
                    onValueChange={(v) => setOppForm((f) => ({ ...f, opportunity_type: v }))}
                  >
                    <SelectTrigger id="opp_type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {OPPORTUNITY_TYPES.map((t) => (
                        <SelectItem key={t.value} value={t.value}>
                          {t.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="opp_description">Description</Label>
                  <Textarea
                    id="opp_description"
                    value={oppForm.description}
                    onChange={(e) => setOppForm((f) => ({ ...f, description: e.target.value }))}
                    placeholder="What is this opportunity about?"
                    className="h-28"
                    required
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="opp_eligibility">Eligibility Criteria (Optional)</Label>
                  <Textarea
                    id="opp_eligibility"
                    value={oppForm.eligibility_criteria}
                    onChange={(e) =>
                      setOppForm((f) => ({ ...f, eligibility_criteria: e.target.value }))
                    }
                    placeholder="Who should apply?"
                    className="h-20"
                  />
                </div>

                <div className="grid gap-2 max-w-xs">
                  <Label htmlFor="opp_deadline">Application Deadline</Label>
                  <Input
                    id="opp_deadline"
                    type="date"
                    value={oppForm.deadline}
                    onChange={(e) => setOppForm((f) => ({ ...f, deadline: e.target.value }))}
                    required
                  />
                </div>

                <p className="text-xs text-muted-foreground">
                  New opportunities start as <strong>pending</strong> and become visible to founders
                  once approved by a YERH admin.
                </p>

                <DynamicActionButton
                  type="submit"
                  loading={createOpportunity.isPending}
                  disabled={createOpportunity.isPending}
                >
                  Submit Opportunity
                </DynamicActionButton>
              </form>
            </PremiumCard>
          )}

          {opportunitiesLoading && (
            <p className="text-sm text-muted-foreground">Loading your opportunities...</p>
          )}

          {!opportunitiesLoading && opportunityList.length === 0 && (
            <EmptyHint>You haven't posted any opportunities yet.</EmptyHint>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {opportunityList.map((opp) => {
              const isExpanded = expandedOpportunityId === opp.id;
              const isPastDeadline = new Date(opp.deadline) < new Date();
              return (
                <PremiumCard
                  key={opp.id}
                  className="flex flex-col p-6 lg:p-8 border-border/60 shadow-sm lg:col-span-1"
                >
                  <div className="flex justify-between items-start gap-4 mb-5">
                    <div className="flex-1 min-w-0">
                      <Pill className="mb-3 bg-slate-100 text-navy font-semibold">
                        {typeLabel(opp.opportunity_type)}
                      </Pill>
                      <h4 className="font-display text-xl font-bold text-navy leading-tight break-words">
                        {opp.title}
                      </h4>
                    </div>
                    <div
                      className={`shrink-0 text-[10px] uppercase tracking-wider font-bold px-2.5 py-1 rounded-sm capitalize ${
                        opp.approval_status === "approved" && !isPastDeadline
                          ? "bg-emerald-100 text-emerald-700"
                          : opp.approval_status === "pending"
                            ? "bg-amber-100 text-amber-700"
                            : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {isPastDeadline ? "Closed" : opp.approval_status}
                    </div>
                  </div>

                  <div className="space-y-3 text-sm font-medium text-muted-foreground mb-8">
                    <div className="flex items-center gap-2">
                      <Calendar className="size-4 text-gold" /> Deadline:{" "}
                      {new Date(opp.deadline).toLocaleDateString()}
                    </div>
                  </div>

                  <div className="mt-auto pt-5 border-t border-border flex justify-between items-center">
                    <Button
                      variant="outline"
                      size="sm"
                      className="font-semibold hover:bg-slate-100 gap-1.5"
                      onClick={() => setExpandedOpportunityId(isExpanded ? null : opp.id)}
                    >
                      {isExpanded ? (
                        <ChevronUp className="size-4" />
                      ) : (
                        <ChevronDown className="size-4" />
                      )}
                      {isExpanded ? "Hide Candidates" : "View Candidates"}
                    </Button>
                  </div>

                  {isExpanded && <ApplicantsPanel opportunity={opp} />}
                </PremiumCard>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === "profile" && (
        <div className="max-w-3xl space-y-6">
          <h3 className="font-display text-xl font-bold text-navy mb-4">Organization Profile</h3>

          <PremiumCard>
            <div className="flex items-start gap-6">
              <div className="grid size-20 shrink-0 place-items-center rounded-xl bg-navy text-white text-3xl font-display font-bold">
                {profile.organization_name.charAt(0)}
              </div>
              <div className="flex-1 space-y-4">
                <div>
                  <h4 className="text-2xl font-bold text-navy">{profile.organization_name}</h4>
                  <p className="text-muted-foreground">
                    {profile.org_type}
                    {profile.complementor_type
                      ? ` · ${profile.complementor_type === "investor" ? "Investor" : "Partner"}`
                      : ""}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Website
                    </label>
                    <p className="font-medium text-navy">{profile.website_url || "—"}</p>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Contact Person
                    </label>
                    <p className="font-medium text-navy">{profile.contact_person}</p>
                  </div>
                  <div className="col-span-2">
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Sectors of Interest
                    </label>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {profile.sector_focus.map((s) => (
                        <Pill key={s} className="bg-navy/5 text-navy">
                          {s}
                        </Pill>
                      ))}
                    </div>
                  </div>
                  {profile.eligibility_criteria && (
                    <div className="col-span-2">
                      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                        Eligibility Criteria
                      </label>
                      <p className="text-sm text-navy/80 mt-1 leading-relaxed">
                        {profile.eligibility_criteria}
                      </p>
                    </div>
                  )}
                </div>

                <div className="pt-4 mt-4 border-t border-border text-xs text-muted-foreground">
                  Approval status:{" "}
                  <span className="font-semibold capitalize text-navy">
                    {profile.approval_status}
                  </span>
                </div>
              </div>
            </div>
          </PremiumCard>
        </div>
      )}
    </AppShell>
  );
}
