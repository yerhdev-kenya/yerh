import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { Navbar as PublicNav, Footer as PublicFooter } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/shared";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/app/auth-context";
import { useSubmitRoleApplication } from "@/hooks/useRoleApplications";
import { useGroups } from "@/hooks/useGroups";
import { APPLICATION_CONFIG, type ApplicationType } from "@/config/roles";
import { APPLY_CONTENT } from "@/config/apply-content";
import { ArrowLeft, Send, CheckCircle2, ChevronDown } from "lucide-react";
import { FakePaymentModal } from "@/components/yerh/FakePaymentModal";
import { toast } from "sonner";

const VALID: ApplicationType[] = ["founder", "mentor", "investor", "partner"];

/** UX-006: autosave for a long, free-text-heavy form — a lost draft here means redoing 6-8 fields. */
function draftKey(applicationType: ApplicationType, userId: string) {
  return `yerh:apply-draft:${applicationType}:${userId}`;
}

export default function ApplyForm() {
  const { type } = useParams<{ type: string }>();
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const submit = useSubmitRoleApplication();
  const { getOpenGroups, getCategories, applyToGroup } = useGroups();
  const { data: openGroups = [] } = getOpenGroups;
  const { data: categories = [] } = getCategories;

  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("");
  const [selectedParentId, setSelectedParentId] = useState<string>("");
  const [selectedChildId, setSelectedChildId] = useState<string>("");

  const finalGroupId = selectedChildId || selectedParentId || undefined;

  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [lastSavedAt, setLastSavedAt] = useState<number | null>(null);
  const [showPayment, setShowPayment] = useState(false);
  const restoredRef = useRef(false);

  const validType = !!type && VALID.includes(type as ApplicationType);

  // Restore a draft once, on mount — before the save effect below can run.
  useEffect(() => {
    if (!validType || !user || restoredRef.current) return;
    restoredRef.current = true;
    const saved = localStorage.getItem(draftKey(type as ApplicationType, user.id));
    if (!saved) return;
    try {
      setAnswers(JSON.parse(saved));
      setLastSavedAt(Date.now());
    } catch {
      localStorage.removeItem(draftKey(type as ApplicationType, user.id));
    }
  }, [validType, user, type]);

  // Autosave — restoredRef guards this from firing before the restore above.
  useEffect(() => {
    if (!validType || !user || !restoredRef.current) return;
    if (Object.keys(answers).length === 0) return;
    localStorage.setItem(draftKey(type as ApplicationType, user.id), JSON.stringify(answers));
    setLastSavedAt(Date.now());
  }, [answers, validType, user, type]);

  if (loading) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center">
        <div className="size-8 border-4 border-navy/20 border-t-gold rounded-full animate-spin" />
      </div>
    );
  }

  if (!type || !VALID.includes(type as ApplicationType)) {
    return <Navigate to="/apply" replace />;
  }
  if (!user) {
    return <Navigate to="/login" state={{ from: `/apply/${type}/form` }} replace />;
  }

  if (user.role !== "guest_public" && !user.isPlatformAdmin) {
    return <Navigate to={`/apply/${type}`} replace />;
  }

  const applicationType = type as ApplicationType;
  const config = APPLICATION_CONFIG[applicationType];
  const content = APPLY_CONTENT[applicationType];
  const requiredFields = content.fields.filter((f) => f.required);
  const requiredDone = requiredFields.filter((f) => answers[f.name]?.trim()).length;
  const progressPct = requiredFields.length
    ? Math.round((requiredDone / requiredFields.length) * 100)
    : 100;

  const set = (name: string, value: string) => {
    setAnswers((a) => ({ ...a, [name]: value }));
    if (errors[name]) setErrors((e) => ({ ...e, [name]: "" }));
  };

  const doSubmit = async (extraAnswers?: Record<string, unknown>) => {
    try {
      if (finalGroupId && user) {
        await applyToGroup.mutateAsync({ groupId: finalGroupId, userId: user.id });
      }
      const finalAnswers = extraAnswers ? { ...answers, ...extraAnswers } : answers;
      await submit.mutateAsync({ type: applicationType, answers: finalAnswers });
      localStorage.removeItem(draftKey(applicationType, user.id));
      if (applicationType === "founder") {
        localStorage.setItem("has_paid_admission", "true");
        localStorage.setItem(`has_paid_admission_${user.id}`, "true");
      }
      toast.success("Application submitted", {
        description: "A YERH administrator will review it and you'll be notified of the decision.",
      });
      navigate("/apply");
    } catch (err) {
      toast.error("Couldn't submit your application", { description: (err as Error).message });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const nextErrors: Record<string, string> = {};
    for (const field of content.fields) {
      if (field.required && !answers[field.name]?.trim()) {
        nextErrors[field.name] = "This field is required.";
      }
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      toast.error("Please fill in the required fields.");
      return;
    }

    if (applicationType === "founder") {
      setShowPayment(true);
    } else {
      doSubmit();
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <PublicNav />

      <main className="mx-auto max-w-2xl px-4 py-14 lg:px-8">
        <Link
          to={`/apply/${applicationType}`}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition hover:text-navy"
        >
          <ArrowLeft className="size-4" /> Back
        </Link>

        <div className="mt-6">
          <div className="text-xs font-semibold uppercase tracking-widest text-gold">
            {config.label} application
          </div>
          <h1 className="mt-2 font-display text-3xl font-bold text-navy">{content.ctaLabel}</h1>
          <p className="mt-2 text-muted-foreground">{content.formIntro}</p>

          <div className="mt-5 flex items-center gap-3">
            <div className="flex-1">
              <Progress value={progressPct} tone="gold" />
            </div>
            <span className="whitespace-nowrap text-xs font-medium text-muted-foreground">
              {requiredDone} of {requiredFields.length} required fields
            </span>
          </div>
          {lastSavedAt && (
            <div className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
              <CheckCircle2 className="size-3.5 text-emerald-600" />
              Draft saved — pick up where you left off if you come back later.
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="card-soft mt-8 space-y-5 p-6">
          {applicationType === "founder" && (
            <div className="space-y-4 mb-6 border-b border-border pb-6">
              <Label className="text-navy font-bold text-base">
                Applying for a specific Institution or Cohort? (Optional)
              </Label>

              <div className="space-y-2">
                <Label className="text-xs">Category</Label>
                <div className="relative">
                  <select
                    className="w-full appearance-none rounded-md border border-input bg-white px-3 py-3 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                    value={selectedCategoryId}
                    onChange={(e) => {
                      setSelectedCategoryId(e.target.value);
                      setSelectedParentId("");
                      setSelectedChildId("");
                    }}
                  >
                    <option value="">None (Independent)</option>
                    {categories.map((c: any) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-3 top-3.5 size-4 text-muted-foreground pointer-events-none" />
                </div>
              </div>

              {selectedCategoryId &&
                openGroups.filter(
                  (g: any) => g.category_id === selectedCategoryId && !g.parent_group_id,
                ).length > 0 && (
                  <div className="space-y-2">
                    <Label className="text-xs">Institution / Hub</Label>
                    <div className="relative">
                      <select
                        className="w-full appearance-none rounded-md border border-input bg-white px-3 py-3 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                        value={selectedParentId}
                        onChange={(e) => {
                          setSelectedParentId(e.target.value);
                          setSelectedChildId("");
                        }}
                      >
                        <option value="">Select...</option>
                        {openGroups
                          .filter(
                            (g: any) => g.category_id === selectedCategoryId && !g.parent_group_id,
                          )
                          .map((g: any) => (
                            <option key={g.id} value={g.id}>
                              {g.name}
                            </option>
                          ))}
                      </select>
                      <ChevronDown className="absolute right-3 top-3.5 size-4 text-muted-foreground pointer-events-none" />
                    </div>
                  </div>
                )}

              {selectedParentId &&
                openGroups.filter((g: any) => g.parent_group_id === selectedParentId).length >
                  0 && (
                  <div className="space-y-2">
                    <Label className="text-xs">Specific Club (Optional)</Label>
                    <div className="relative">
                      <select
                        className="w-full appearance-none rounded-md border border-input bg-white px-3 py-3 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                        value={selectedChildId}
                        onChange={(e) => setSelectedChildId(e.target.value)}
                      >
                        <option value="">No specific club</option>
                        {openGroups
                          .filter((g: any) => g.parent_group_id === selectedParentId)
                          .map((g: any) => (
                            <option key={g.id} value={g.id}>
                              {g.name}
                            </option>
                          ))}
                      </select>
                      <ChevronDown className="absolute right-3 top-3.5 size-4 text-muted-foreground pointer-events-none" />
                    </div>
                  </div>
                )}
            </div>
          )}
          {content.fields.map((field) => (
            <div key={field.name}>
              <Label htmlFor={field.name}>
                {field.label} {field.required && <span className="text-rose-500">*</span>}
              </Label>

              {field.type === "textarea" ? (
                <Textarea
                  id={field.name}
                  rows={3}
                  value={answers[field.name] ?? ""}
                  onChange={(e) => set(field.name, e.target.value)}
                  placeholder={field.placeholder}
                  className={`mt-1.5 ${errors[field.name] ? "border-rose-400" : ""}`}
                />
              ) : field.type === "select" ? (
                <Select value={answers[field.name] ?? ""} onValueChange={(v) => set(field.name, v)}>
                  <SelectTrigger
                    className={`mt-1.5 ${errors[field.name] ? "border-rose-400" : ""}`}
                  >
                    <SelectValue placeholder="Choose one" />
                  </SelectTrigger>
                  <SelectContent>
                    {(field.options ?? []).map((opt) => (
                      <SelectItem key={opt} value={opt}>
                        {opt}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : (
                <Input
                  id={field.name}
                  type={field.type === "number" ? "number" : "text"}
                  min={field.type === "number" ? 0 : undefined}
                  value={answers[field.name] ?? ""}
                  onChange={(e) => set(field.name, e.target.value)}
                  placeholder={field.placeholder}
                  className={`mt-1.5 ${errors[field.name] ? "border-rose-400" : ""}`}
                />
              )}

              {field.helper && !errors[field.name] && (
                <p className="mt-1 text-xs text-muted-foreground">{field.helper}</p>
              )}
              {errors[field.name] && (
                <p className="mt-1 text-xs font-medium text-rose-600">{errors[field.name]}</p>
              )}
            </div>
          ))}

          <div className="border-t border-border pt-5">
            <Button
              type="submit"
              disabled={submit.isPending}
              className="w-full bg-navy text-navy-foreground hover:bg-navy/90"
            >
              <Send className="size-4" />{" "}
              {submit.isPending
                ? "Submitting..."
                : applicationType === "founder"
                  ? "Register"
                  : "Submit application"}
            </Button>
            <p className="mt-3 text-center text-xs text-muted-foreground">
              You'll be notified once a YERH administrator reviews your application.
            </p>
          </div>
        </form>

        <FakePaymentModal
          open={showPayment}
          onOpenChange={setShowPayment}
          price={100}
          currency="KES"
          itemName="Founder Admission Fee"
          configKey="registration_payment_config"
          onSuccess={() => {
            if (user) {
              localStorage.setItem("has_paid_admission", "true");
              localStorage.setItem(`has_paid_admission_${user.id}`, "true");
            }
            setShowPayment(false);
            doSubmit({ admission_fee_paid: true, admission_fee_amount: 100 });
          }}
        />
      </main>

      <PublicFooter />
    </div>
  );
}
