import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  DynamicActionButton,
  ImageUploadField,
  MultiImageUploadField,
  PaymentModal,
} from "@/components/shared";
import { useCreateVenture, useCreateListing } from "@/hooks/useMarketplace";
import { toast } from "sonner";
import type { FormEvent } from "react";
import { useQueries } from "@tanstack/react-query";
import { AppShell } from "@/components/layout/AppShell";
import { Pill, Progress, EmptyHint } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/app/auth-context";
import { useMyVentures } from "@/hooks/useMarketplace";
import { useMyMentorshipMatches } from "@/hooks/useMentorship";
import { useIncubationPrograms, useIncubationMilestones } from "@/hooks/useIncubation";
import { supabase } from "@/lib/client";
import type { IncubationSubmission } from "@/lib/rows";
import { Plus, Search, FolderKanban, Rocket, Sparkles } from "lucide-react";
import { useMyRoleApplications } from "@/hooks/useRoleApplications";
import { parseFounderApplication } from "@/lib/application-to-venture";

const SECTOR_OPTIONS = [
  "Technology & Digital",
  "Agriculture & Agribusiness",
  "Creative & Media",
  "Manufacturing",
  "Retail & Commerce",
  "Health",
  "Education",
  "Energy & Environment",
  "Financial Services",
  "Transport & Logistics",
  "Tourism & Hospitality",
  "Services",
  "Other",
];
const STAGE_OPTIONS = [
  { value: "idea", label: "Idea" },
  { value: "validation", label: "Validation" },
  { value: "mvp", label: "MVP" },
  { value: "early_growth", label: "Early Growth" },
  { value: "scaling", label: "Scaling" },
];

export default function Projects() {
  const { user } = useAuth();
  const [q, setQ] = useState("");
  const [stage, setStage] = useState<string>("All");

  const { data: ventures, isLoading } = useMyVentures();
  const { data: matches } = useMyMentorshipMatches();
  const { data: programs } = useIncubationPrograms();
  const program = programs?.[0];
  const { data: milestones } = useIncubationMilestones(program?.id);

  const submissionQueries = useQueries({
    queries: (ventures ?? []).map((v) => ({
      queryKey: ["incubation_submissions", v.id],
      queryFn: async (): Promise<IncubationSubmission[]> => {
        const { data, error } = await supabase
          .from("incubation_submissions")
          .select("*")
          .eq("venture_id", v.id);
        if (error) throw error;
        return data ?? [];
      },
      enabled: !!v.id,
    })),
  });

  const stages = ["All", ...Array.from(new Set((ventures ?? []).map((v) => v.stage)))];
  const filtered = (ventures ?? []).filter(
    (v) =>
      (stage === "All" || v.stage === stage) &&
      v.business_name.toLowerCase().includes(q.toLowerCase()),
  );

  return (
    <AppShell
      title="Projects"
      subtitle="Your venture workspaces — from idea to incubation."
      actions={<CreateVentureDialog />}
    >
      <div className="card-soft mb-6 flex flex-wrap items-center gap-3 p-3">
        <div className="relative flex-1 min-w-60">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search your ventures…"
            className="pl-9"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {stages.map((s) => (
            <button
              key={s}
              onClick={() => setStage(s)}
              className={`rounded-full border px-3 py-1 text-xs capitalize transition ${
                stage === s
                  ? "border-gold bg-gold/15 text-navy"
                  : "border-border text-muted-foreground hover:border-navy/30"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {isLoading && <div className="text-sm text-muted-foreground">Loading your ventures…</div>}

      {!isLoading && filtered.length === 0 && (
        <EmptyHint>
          {ventures && ventures.length === 0 ? (
            <>
              You don't have a venture profile yet.{" "}
              <Link to="/marketplace" className="font-medium text-navy underline">
                Create one on the marketplace
              </Link>{" "}
              to get started.
            </>
          ) : (
            "No ventures match your search."
          )}
        </EmptyHint>
      )}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((v) => {
          const idx = (ventures ?? []).findIndex((x) => x.id === v.id);
          const submissions = submissionQueries[idx]?.data ?? [];
          const match = matches?.find(
            (m) =>
              m.venture_id === v.id &&
              m.mentee_id === user?.id &&
              m.pathway === "virtual_incubation",
          );
          const total = milestones?.length ?? 0;
          const complete = submissions.filter((s) => s.status === "complete").length;
          const inIncubation =
            !!match && (match.status === "active" || match.status === "completed") && total > 0;

          return (
            <Link
              to={`/projects/${v.id}`}
              key={v.id}
              className="card-soft block p-5 transition hover:shadow-elevated"
            >
              <div className="grid size-10 place-items-center rounded-md bg-accent text-navy">
                <FolderKanban className="size-5" />
              </div>
              <div className="mt-4 flex items-center gap-2">
                <h3 className="font-display text-lg font-semibold text-navy">{v.business_name}</h3>
                <Pill tone="gold" className="capitalize">
                  {v.stage}
                </Pill>
              </div>
              <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                {v.description ?? v.sector}
              </p>

              {inIncubation ? (
                <div className="mt-4 flex items-center gap-3">
                  <div className="flex-1">
                    <Progress value={(complete / total) * 100} />
                  </div>
                  <div className="text-sm font-semibold text-navy">
                    {complete} of {total}
                  </div>
                </div>
              ) : match?.status === "pending" ? (
                <div className="mt-4 inline-flex items-center gap-1 text-xs text-muted-foreground">
                  <Rocket className="size-3.5" /> Incubation request pending
                </div>
              ) : (
                <div className="mt-4 text-xs text-muted-foreground">
                  Not enrolled in the incubation pathway
                </div>
              )}
            </Link>
          );
        })}
      </div>
    </AppShell>
  );
}

function CreateVentureDialog() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [hasPaid, setHasPaid] = useState(
    () => localStorage.getItem("has_paid_marketplace_fast_track") === "true",
  );

  const { data: roleApps = [] } = useMyRoleApplications();
  const { data: myVentures = [] } = useMyVentures();
  const founderApp = roleApps.find(
    (a) => a.applied_role === "youth_entrepreneur" || (a.answers as any)?.venture_name,
  );
  const parsedApp = parseFounderApplication(founderApp, user?.profile);

  const handleOpenAttempt = (isOpen: boolean) => {
    // Approved youth entrepreneurs don't get blocked by payment to create their initial venture
    if (isOpen && user?.role !== "youth_entrepreneur" && !hasPaid) {
      setShowPayment(true);
      return;
    }
    setOpen(isOpen);
  };

  const handlePaymentSuccess = () => {
    localStorage.setItem("has_paid_marketplace_fast_track", "true");
    setHasPaid(true);
    setShowPayment(false);
    setOpen(true);
  };

  const createVenture = useCreateVenture();
  const createListing = useCreateListing();

  const [form, setForm] = useState({
    business_name: "",
    sector: SECTOR_OPTIONS[0],
    stage: STAGE_OPTIONS[0].value,
    location: "",
    description: "",
    website_url: "",
    logo_url: "",
    // Optional product fields
    add_product: false,
    product_title: "",
    product_category: SECTOR_OPTIONS[0],
    product_description: "",
    product_price: "",
    product_images: [] as string[],
  });

  const [hasInitialized, setHasInitialized] = useState(false);

  // Pre-fill from application answers on first venture
  useState(() => {
    if (parsedApp && myVentures.length === 0 && !hasInitialized) {
      setForm((f) => ({
        ...f,
        business_name: parsedApp.businessName || f.business_name,
        sector: parsedApp.sector || f.sector,
        stage: parsedApp.stage || f.stage,
        description: parsedApp.description || f.description,
        location: parsedApp.location || f.location,
      }));
      setHasInitialized(true);
    }
  });

  const update = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.business_name.trim()) return toast.error("Venture name is required.");

    try {
      const venture = await createVenture.mutateAsync({
        business_name: form.business_name.trim(),
        sector: form.sector,
        stage: form.stage,
        location: form.location.trim() || null,
        description: form.description.trim() || null,
        website_url: form.website_url.trim() || null,
        logo_url: form.logo_url || null,
      });

      if (form.add_product && form.product_title.trim()) {
        await createListing.mutateAsync({
          venture_id: venture.id,
          title: form.product_title.trim(),
          category: form.product_category,
          description: form.product_description.trim() || null,
          price_indicator: form.product_price.trim() || null,
          image_urls: form.product_images.length > 0 ? form.product_images : null,
        });
      }

      toast.success("Venture created successfully!");
      setOpen(false);
      setForm({
        business_name: "",
        sector: SECTOR_OPTIONS[0],
        stage: STAGE_OPTIONS[0].value,
        location: "",
        description: "",
        website_url: "",
        logo_url: "",
        add_product: false,
        product_title: "",
        product_category: SECTOR_OPTIONS[0],
        product_description: "",
        product_price: "",
        product_images: [] as string[],
      });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create venture.");
    }
  };

  return (
    <>
      <PaymentModal
        isOpen={showPayment}
        title="Marketplace Access Fee"
        description="To create venture profiles and list products on the marketplace, a one-time fast-track fee of 1,000 KES is required if you haven't completed the virtual incubation pathway."
        amount={1000}
        onSuccess={handlePaymentSuccess}
        onCancel={() => setShowPayment(false)}
      />
      <Dialog open={open} onOpenChange={handleOpenAttempt}>
        <DialogTrigger asChild>
          <Button size="sm" className="bg-navy text-navy-foreground hover:bg-navy/90 rounded-sm">
            <Plus className="size-4 mr-2" /> New venture
          </Button>
        </DialogTrigger>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl rounded-sm">
          <DialogHeader>
            <DialogTitle>Create New Venture</DialogTitle>
            <DialogDescription>
              Add a new venture to your portfolio. You can also add a product listing right away.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 mt-4">
            {parsedApp && myVentures.length === 0 && (
              <div className="rounded-md bg-gold/10 border border-gold/30 p-3 text-xs text-navy flex items-center gap-2">
                <Sparkles className="size-4 text-gold shrink-0" />
                <span>Pre-filled from your entrepreneur application. Upload a logo and confirm to create your venture!</span>
              </div>
            )}

            <div className="space-y-1">
              <Label>Venture Logo / Image</Label>
              <ImageUploadField
                label="Venture Logo"
                value={form.logo_url}
                onChange={(url) => update({ logo_url: url || "" })}
                hint="Upload a square logo or image (PNG, JPG)"
              />
            </div>

            <div className="space-y-1">
              <Label>Business Name</Label>
              <Input
                required
                value={form.business_name}
                onChange={(e) => update({ business_name: e.target.value })}
              />
            </div>

            <div className="space-y-1">
              <Label>Location / County</Label>
              <Input
                value={form.location}
                onChange={(e) => update({ location: e.target.value })}
                placeholder="e.g. Nairobi, Kiambu, Mombasa..."
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <Label>Sector</Label>
                <Select value={form.sector} onValueChange={(val) => update({ sector: val })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SECTOR_OPTIONS.map((s) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label>Stage</Label>
                <Select value={form.stage} onValueChange={(val) => update({ stage: val })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STAGE_OPTIONS.map((s) => (
                      <SelectItem key={s.value} value={s.value}>
                        {s.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1">
              <Label>Description</Label>
              <Textarea
                value={form.description}
                onChange={(e) => update({ description: e.target.value })}
                rows={3}
              />
            </div>

            <div className="pt-4 border-t border-border mt-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.add_product}
                  onChange={(e) => update({ add_product: e.target.checked })}
                  className="rounded border-border text-gold focus:ring-gold"
                />
                <span className="text-sm font-medium text-navy">
                  Also add a product listing for this venture
                </span>
              </label>
            </div>

            {form.add_product && (
              <div className="space-y-4 bg-muted/30 p-4 rounded-sm border border-border">
                <div className="space-y-1">
                  <Label>Product Title</Label>
                  <Input
                    required
                    value={form.product_title}
                    onChange={(e) => update({ product_title: e.target.value })}
                  />
                </div>
                <div className="space-y-1">
                  <Label>Product Description</Label>
                  <Textarea
                    value={form.product_description}
                    onChange={(e) => update({ product_description: e.target.value })}
                    rows={2}
                  />
                </div>
                <div className="space-y-1">
                  <MultiImageUploadField
                    label="Product Images"
                    scope="marketplace"
                    urls={form.product_images}
                    onChange={(urls) => update({ product_images: urls })}
                  />
                </div>
              </div>
            )}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                className="rounded-sm"
              >
                Cancel
              </Button>
              <DynamicActionButton
                type="submit"
                disabled={createVenture.isPending || createListing.isPending}
                className="rounded-sm"
              >
                {createVenture.isPending ? "Saving..." : "Create Venture"}
              </DynamicActionButton>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
