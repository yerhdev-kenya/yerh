import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Loader2, ExternalLink } from "lucide-react";
import { Link } from "react-router-dom";

interface OpportunityCaptureDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  opportunity: any;
}

export function OpportunityCaptureDialog({
  open,
  onOpenChange,
  opportunity,
}: OpportunityCaptureDialogProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !consent) {
      setError("Please fill out all fields and accept the privacy policy.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/capture-opportunity-interest`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          },
          body: JSON.stringify({
            name,
            email,
            opportunity_id: opportunity.id,
            consent,
            honeypot,
          }),
        },
      );

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to submit");
      }

      // If token provided, we could store it in localStorage or cookies for future visits
      if (data.token) {
        localStorage.setItem(`yerh_lead_token_${opportunity.id}`, data.token);
      }

      setIsSuccess(true);

      // If gate_details or gate_apply_only is true, we should redirect them to the actual link after success.
      // Wait a moment so they see success.
      setTimeout(() => {
        if (opportunity.external_url) {
          window.open(opportunity.external_url, "_blank");
        }
        onOpenChange(false);
        setIsSuccess(false); // reset for next time
      }, 1500);
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl text-navy">
            {opportunity?.capture_mode === "gate_apply_only"
              ? "Register to Apply"
              : "Get Updates & Details"}
          </DialogTitle>
          <DialogDescription>
            Enter your details below to access the full application link and receive future updates
            about this opportunity.
          </DialogDescription>
        </DialogHeader>

        {isSuccess ? (
          <div className="py-8 text-center text-emerald-600">
            <div className="size-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-4">
              <svg className="size-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
            <h3 className="text-xl font-bold mb-2">Success!</h3>
            <p className="text-muted-foreground">
              {opportunity?.external_url
                ? "Redirecting to application..."
                : "Your interest has been recorded."}
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 py-4">
            {error && (
              <div className="p-3 text-sm text-rose-600 bg-rose-50 rounded-lg">{error}</div>
            )}

            <div style={{ display: "none" }}>
              <input
                type="text"
                name="honeypot"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="name" className="text-sm font-semibold text-navy">
                Full Name
              </label>
              <input
                id="name"
                required
                className="w-full px-3 py-2 border border-border rounded-md outline-none focus:ring-2 focus:ring-gold"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-semibold text-navy">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                required
                className="w-full px-3 py-2 border border-border rounded-md outline-none focus:ring-2 focus:ring-gold"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="flex items-start gap-3 mt-4">
              <input
                id="consent"
                type="checkbox"
                required
                className="mt-1 h-4 w-4 rounded border-gray-300 text-gold focus:ring-gold"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
              />
              <label htmlFor="consent" className="text-xs text-muted-foreground leading-relaxed">
                I agree to the{" "}
                <Link
                  to="/privacy"
                  className="text-navy font-semibold hover:underline"
                  target="_blank"
                >
                  Privacy Policy
                </Link>{" "}
                and consent to YERH processing my details to send updates about this and similar
                opportunities.
              </label>
            </div>

            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-11 bg-navy hover:bg-navy/90 text-white font-bold mt-6"
            >
              {isSubmitting ? (
                <Loader2 className="size-5 animate-spin mx-auto" />
              ) : (
                <>
                  Continue <ExternalLink className="ml-2 size-4" />
                </>
              )}
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
