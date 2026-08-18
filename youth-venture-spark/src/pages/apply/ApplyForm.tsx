import { useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { Navbar as PublicNav, Footer as PublicFooter } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/app/auth-context";
import { useSubmitRoleApplication } from "@/hooks/useRoleApplications";
import { APPLICATION_CONFIG, type ApplicationType } from "@/config/roles";
import { APPLY_CONTENT } from "@/config/apply-content";
import { ArrowLeft, Send } from "lucide-react";
import { toast } from "sonner";

const VALID: ApplicationType[] = ["founder", "mentor", "investor", "partner"];

export default function ApplyForm() {
  const { type } = useParams<{ type: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const submit = useSubmitRoleApplication();

  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  if (!type || !VALID.includes(type as ApplicationType)) {
    return <Navigate to="/apply" replace />;
  }
  if (!user) {
    return <Navigate to="/login" state={{ from: `/apply/${type}/form` }} replace />;
  }

  const applicationType = type as ApplicationType;
  const config = APPLICATION_CONFIG[applicationType];
  const content = APPLY_CONTENT[applicationType];

  const set = (name: string, value: string) => {
    setAnswers((a) => ({ ...a, [name]: value }));
    if (errors[name]) setErrors((e) => ({ ...e, [name]: "" }));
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

    try {
      await submit.mutateAsync({ type: applicationType, answers });
      toast.success("Application submitted", {
        description: "A YERH administrator will review it and you'll be notified of the decision.",
      });
      navigate("/apply");
    } catch (err) {
      toast.error("Couldn't submit your application", { description: (err as Error).message });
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
        </div>

        <form onSubmit={handleSubmit} className="card-soft mt-8 space-y-5 p-6">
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
              <Send className="size-4" /> {submit.isPending ? "Submitting…" : "Submit application"}
            </Button>
            <p className="mt-3 text-center text-xs text-muted-foreground">
              You'll be notified once a YERH administrator reviews your application.
            </p>
          </div>
        </form>
      </main>

      <PublicFooter />
    </div>
  );
}
