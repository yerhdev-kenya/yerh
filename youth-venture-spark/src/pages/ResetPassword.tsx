import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Logo } from "@/components/yerh/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/lib/client";
import { CheckCircle2, AlertTriangle } from "lucide-react";
import { toast } from "sonner";

type Status = "checking" | "ready" | "invalid" | "done";

export default function ResetPassword() {
  const navigate = useNavigate();
  const [status, setStatus] = useState<Status>("checking");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // The recovery link lands here with tokens in the URL hash (or ?code= for PKCE).
  // supabase-js exchanges them automatically and emits PASSWORD_RECOVERY / SIGNED_IN.
  useEffect(() => {
    let active = true;

    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const query = new URLSearchParams(window.location.search);
    const linkError = hash.get("error_description") || query.get("error_description");
    if (linkError) {
      if (active) {
        setError(linkError);
        setStatus("invalid");
      }
      return;
    }

    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event === "PASSWORD_RECOVERY" || (session && event === "SIGNED_IN")) {
        setStatus("ready");
      }
    });

    // Fallback: a session may already be established by the time we subscribe.
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!active) return;
      setStatus((s) => (s === "checking" ? (session ? "ready" : "invalid") : s));
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setSubmitting(true);
    try {
      // Recovery sessions are exempt from the current-password requirement.
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) throw updateError;
      await supabase.auth.signOut();
      setStatus("done");
      toast.success("Password updated. Please sign in with your new password.");
    } catch (err) {
      const message = (err as Error).message || "Couldn't update your password.";
      setError(message);
      toast.error(message);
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
          {status === "checking" && (
            <p className="text-center text-sm text-muted-foreground">Verifying your reset link…</p>
          )}

          {status === "invalid" && (
            <div className="text-center">
              <AlertTriangle className="mx-auto size-10 text-destructive" />
              <h1 className="mt-4 font-display text-2xl font-bold text-navy">
                This link is no longer valid
              </h1>
              <p className="mt-2 text-sm text-muted-foreground">
                {error ??
                  "Password reset links expire after a short while or can only be used once."}
              </p>
              <Link to="/forgot-password">
                <Button className="mt-6 w-full bg-navy text-navy-foreground hover:bg-navy/90">
                  Request a new link
                </Button>
              </Link>
            </div>
          )}

          {status === "done" && (
            <div className="text-center">
              <CheckCircle2 className="mx-auto size-10 text-gold" />
              <h1 className="mt-4 font-display text-2xl font-bold text-navy">Password updated</h1>
              <p className="mt-2 text-sm text-muted-foreground">
                You can now sign in with your new password.
              </p>
              <Button
                onClick={() => navigate("/login")}
                className="mt-6 w-full bg-navy text-navy-foreground hover:bg-navy/90"
              >
                Go to sign in
              </Button>
            </div>
          )}

          {status === "ready" && (
            <form onSubmit={handleSubmit}>
              <h1 className="font-display text-2xl font-bold text-navy">Set a new password</h1>
              <p className="mt-2 text-sm text-muted-foreground">
                Choose a password you haven't used before.
              </p>
              <div className="mt-6 space-y-3">
                <Label htmlFor="pw">New password</Label>
                <Input
                  id="pw"
                  type="password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <Label htmlFor="pw2">Confirm new password</Label>
                <Input
                  id="pw2"
                  type="password"
                  autoComplete="new-password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  required
                />
                {error && <p className="text-sm text-destructive">{error}</p>}
                <Button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-navy text-navy-foreground hover:bg-navy/90"
                >
                  {submitting ? "Updating…" : "Update password"}
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
