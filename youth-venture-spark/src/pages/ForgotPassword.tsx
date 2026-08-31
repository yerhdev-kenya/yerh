import { useState } from "react";
import { Link } from "react-router-dom";
import { Logo } from "@/components/yerh/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/lib/client";
import { CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

export default function ForgotPassword() {
  const [sent, setSent] = useState(false);
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) throw error;
      setSent(true);
    } catch (err) {
      toast.error("Couldn't send reset link", { description: (err as Error).message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface">
      <header className="border-b border-border bg-background">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 lg:px-8">
          <Link to="/">
            <Logo />
          </Link>
          <Link to="/login" className="text-sm text-muted-foreground">
            Back to sign in
          </Link>
        </div>
      </header>

      <div className="mx-auto mt-20 max-w-md px-4">
        <div className="card-soft p-8">
          {sent ? (
            <div className="text-center">
              <CheckCircle2 className="mx-auto size-10 text-gold" />
              <h1 className="mt-4 font-display text-2xl font-bold text-navy">Check your inbox</h1>
              <p className="mt-2 text-sm text-muted-foreground">
                If an account exists for <b>{email}</b>, we've sent a password reset link.
              </p>
              <Link to="/login">
                <Button className="mt-6 w-full bg-navy text-navy-foreground hover:bg-navy/90">
                  Back to sign in
                </Button>
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <h1 className="font-display text-2xl font-bold text-navy">Reset your password</h1>
              <p className="mt-2 text-sm text-muted-foreground">
                Enter your email and we'll send you a reset link.
              </p>
              <div className="mt-6 space-y-3">
                <Label htmlFor="em">Email</Label>
                <Input
                  id="em"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <Button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-navy text-navy-foreground hover:bg-navy/90"
                >
                  {submitting ? "Sending…" : "Send reset link"}
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
