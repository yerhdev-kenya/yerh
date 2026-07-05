import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth, type UserRole } from "@/app/auth-context";
import { Logo } from "@/components/yerh/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Pill } from "@/components/yerh/ui-bits";

export default function Login() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("you@yerh.africa");
  const [pwd, setPwd] = useState("demo1234");
  const [role, setRole] = useState<UserRole>("entrepreneur");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    signIn(email, role);
    navigate(role === "admin" ? "/admin/analytics" : role === "mentor" ? "/mentor" : "/dashboard");
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="flex flex-col bg-background p-8 lg:p-12">
        <Link to="/">
          <Logo />
        </Link>
        <div className="my-auto mx-auto w-full max-w-sm">
          <Pill tone="gold">Welcome back</Pill>
          <h1 className="mt-4 font-display text-3xl font-bold text-navy">Sign in to YERH</h1>
          <p className="mt-2 text-sm text-muted-foreground">Continue building your enterprise.</p>

          <form onSubmit={submit} className="mt-8 space-y-4">
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div>
              <div className="flex items-center justify-between">
                <Label htmlFor="pwd">Password</Label>
                <Link to="/forgot-password" className="text-xs text-navy hover:underline">
                  Forgot password?
                </Link>
              </div>
              <Input
                id="pwd"
                type="password"
                value={pwd}
                onChange={(e) => setPwd(e.target.value)}
                required
              />
            </div>
            <div>
              <Label>Sign in as (demo)</Label>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {(["entrepreneur", "mentor", "admin"] as UserRole[]).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRole(r)}
                    className={`rounded-md border px-3 py-2 text-xs font-medium capitalize transition ${
                      role === r
                        ? "border-gold bg-gold/10 text-navy"
                        : "border-border text-muted-foreground hover:border-navy/30"
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
            <Button type="submit" className="w-full bg-navy text-navy-foreground hover:bg-navy/90">
              Sign in
            </Button>
            <p className="text-center text-sm text-muted-foreground">
              No account?{" "}
              <Link to="/register" className="font-medium text-navy hover:underline">
                Create one
              </Link>
            </p>
          </form>
        </div>
      </div>
      <div className="relative hidden overflow-hidden bg-navy text-navy-foreground lg:block">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,oklch(0.74_0.13_78_/_0.2),transparent_60%)]" />
        <div className="relative z-10 flex h-full flex-col justify-between p-12">
          <div className="text-sm uppercase tracking-widest text-gold">YERH · Member Portal</div>
          <div>
            <h2 className="font-display text-4xl font-bold">
              Built for founders. Backed by institutions.
            </h2>
            <p className="mt-4 max-w-md text-navy-foreground/70">
              Pick up where you left off — your courses, your projects, your mentor sessions.
            </p>
            <div className="mt-10 grid max-w-md grid-cols-3 gap-4">
              <Stat n="12k+" l="Founders" />
              <Stat n="240+" l="Mentors" />
              <Stat n="38" l="Partners" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Stat({ n, l }: { n: string; l: string }) {
  return (
    <div className="rounded-lg border border-white/10 bg-white/5 p-3">
      <div className="font-display text-xl font-bold text-gold">{n}</div>
      <div className="text-xs text-navy-foreground/70">{l}</div>
    </div>
  );
}
