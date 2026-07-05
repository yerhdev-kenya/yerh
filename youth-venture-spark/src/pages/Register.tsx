import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth, type UserRole } from "@/app/auth-context";
import { Logo } from "@/components/yerh/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ENTREPRENEUR_CATEGORIES, AGE_GROUPS } from "@/app/mock-data";

export default function Register() {
  const { signIn, updateUser } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    ageGroup: AGE_GROUPS[1],
    institution: "",
    category: ENTREPRENEUR_CATEGORIES[0],
    role: "entrepreneur" as UserRole,
  });

  function submit(e: React.FormEvent) {
    e.preventDefault();
    signIn(form.email || "new@yerh.africa", form.role);
    updateUser({
      name: form.name || "YERH Member",
      phone: form.phone,
      ageGroup: form.ageGroup,
      institution: form.institution,
      category: form.category,
      onboarded: false,
    });
    navigate("/onboarding");
  }

  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  return (
    <div className="min-h-screen bg-surface">
      <header className="border-b border-border bg-background">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 lg:px-8">
          <Link to="/">
            <Logo />
          </Link>
          <Link to="/login" className="text-sm text-muted-foreground hover:text-navy">
            Already a member? <span className="font-medium text-navy">Sign in</span>
          </Link>
        </div>
      </header>
      <div className="mx-auto max-w-3xl px-4 py-12 lg:px-8">
        <h1 className="font-display text-3xl font-bold text-navy">Create your YERH account</h1>
        <p className="mt-2 text-muted-foreground">
          Tell us a little about you — it takes about 60 seconds.
        </p>

        <form onSubmit={submit} className="card-soft mt-8 grid gap-5 p-6 md:grid-cols-2">
          <Field label="Full name">
            <Input value={form.name} onChange={(e) => set("name", e.target.value)} required />
          </Field>
          <Field label="Email">
            <Input
              type="email"
              value={form.email}
              onChange={(e) => set("email", e.target.value)}
              required
            />
          </Field>
          <Field label="Phone">
            <Input
              value={form.phone}
              onChange={(e) => set("phone", e.target.value)}
              placeholder="+254…"
            />
          </Field>
          <Field label="Age group">
            <select
              value={form.ageGroup}
              onChange={(e) => set("ageGroup", e.target.value)}
              className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
            >
              {AGE_GROUPS.map((a) => (
                <option key={a}>{a}</option>
              ))}
            </select>
          </Field>
          <Field label="Institution / Organization">
            <Input
              value={form.institution}
              onChange={(e) => set("institution", e.target.value)}
              placeholder="University, school, company…"
            />
          </Field>
          <Field label="Entrepreneur category">
            <select
              value={form.category}
              onChange={(e) => set("category", e.target.value)}
              className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
            >
              {ENTREPRENEUR_CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </Field>
          <Field label="I'm joining as" full>
            <div className="grid grid-cols-3 gap-2">
              {(["entrepreneur", "mentor", "admin"] as UserRole[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => set("role", r)}
                  className={`rounded-md border px-3 py-2 text-sm font-medium capitalize transition ${
                    form.role === r
                      ? "border-gold bg-gold/10 text-navy"
                      : "border-border text-muted-foreground hover:border-navy/30"
                  }`}
                >
                  {r === "entrepreneur" ? "Youth / Student" : r}
                </button>
              ))}
            </div>
          </Field>
          <div className="md:col-span-2 flex items-center justify-between border-t border-border pt-5">
            <p className="text-xs text-muted-foreground">
              By continuing you agree to our terms and privacy policy.
            </p>
            <Button type="submit" className="bg-navy text-navy-foreground hover:bg-navy/90">
              Create account
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({
  label,
  children,
  full,
}: {
  label: string;
  children: React.ReactNode;
  full?: boolean;
}) {
  return (
    <div className={full ? "md:col-span-2" : ""}>
      <Label className="mb-1.5 block">{label}</Label>
      {children}
    </div>
  );
}
