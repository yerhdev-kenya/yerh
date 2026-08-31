import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { AGE_GROUPS, GENDER_OPTIONS, INSTITUTION_STATUS_OPTIONS } from "@/config/profile-options";
import type { MappedAuthError } from "@/lib/auth-errors";

export interface RegisterFormData {
  name: string;
  email: string;
  phone: string;
  ageGroup: string;
  gender: string;
  institutionStatus: string;
  countyLocation: string;
  disabilitySupportNeed: string;
  password: string;
  dataConsent: boolean;
  storyConsent: boolean;
}

interface RegisterFormProps {
  onSubmit: (data: RegisterFormData) => Promise<void>;
  onGoogle: () => void;
  submitting: boolean;
  onSwitchToLogin: () => void;
  /** Server-side error mapped by the parent, rendered inline under its field. */
  error?: MappedAuthError | null;
}

type FieldErrors = { name?: string; email?: string; password?: string; form?: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function RegisterForm({
  onSubmit,
  onGoogle,
  submitting,
  onSwitchToLogin,
  error,
}: RegisterFormProps) {
  const [showPwd, setShowPwd] = useState(false);
  const [form, setForm] = useState<RegisterFormData>({
    name: "",
    email: "",
    phone: "",
    ageGroup: AGE_GROUPS[0],
    gender: "",
    institutionStatus: "",
    countyLocation: "",
    disabilitySupportNeed: "",
    password: "",
    dataConsent: false,
    storyConsent: false,
  });
  const [consentError, setConsentError] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});

  // Fold the parent's server error into the same inline slots as local ones.
  useEffect(() => {
    if (!error) return;
    const next: FieldErrors = {};
    if (error.field === "email") next.email = error.message;
    else if (error.field === "password") next.password = error.message;
    else if (error.field === "name") next.name = error.message;
    else next.form = error.message;
    setErrors(next);
  }, [error]);

  const clearError = (field: keyof FieldErrors) =>
    setErrors((e) => {
      if (!e[field]) return e;
      const next: FieldErrors = { ...e };
      delete next[field];
      return next;
    });

  const set = <K extends keyof RegisterFormData>(k: K, v: RegisterFormData[K]) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (k === "name" || k === "email" || k === "password") clearError(k);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const next: FieldErrors = {};
    if (!form.name.trim()) next.name = "Please enter your full name";
    if (!form.email.trim()) next.email = "Please enter your email";
    else if (!EMAIL_RE.test(form.email.trim())) next.email = "Please enter a valid email address";
    if (!form.password) next.password = "Please choose a password";
    else if (form.password.length < 6) next.password = "Use at least 6 characters.";

    setErrors(next);
    const missingConsent = !form.dataConsent;
    setConsentError(missingConsent);

    if (next.name || next.email || next.password || missingConsent) return;

    onSubmit({ ...form, name: form.name.trim(), email: form.email.trim() });
  };

  const fieldClass = (invalid?: string) =>
    `bg-surface h-10 px-4 ${invalid ? "border border-rose-400 focus-visible:ring-rose-400" : "border-none"}`;

  const errorText = (id: string, message?: string) =>
    message ? (
      <p id={id} className="mt-1 text-xs font-medium text-rose-500">
        {message}
      </p>
    ) : null;

  return (
    <div className="h-full w-full flex flex-col justify-start px-6 sm:px-10 py-5 overflow-y-auto custom-scrollbar">
      <h2 className="text-2xl font-display font-bold text-navy text-center mb-3">Create Account</h2>

      <div className="flex justify-center mb-3">
        <Button
          variant="outline"
          type="button"
          onClick={onGoogle}
          className="w-full flex items-center gap-3 border-border hover:bg-surface rounded-full h-10 text-muted-foreground font-medium transition-all"
        >
          <svg viewBox="0 0 24 24" className="w-5 h-5">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            />
            <path fill="none" d="M1 1h22v22H1z" />
          </svg>
          Sign up with Google
        </Button>
      </div>

      <p className="text-center text-sm text-muted-foreground mb-3">or use your email</p>

      <form onSubmit={handleSubmit} noValidate className="space-y-2.5 pb-2">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Input
              placeholder="Full Name"
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
              aria-invalid={!!errors.name}
              aria-describedby={errors.name ? "register-name-error" : undefined}
              className={fieldClass(errors.name)}
            />
            {errorText("register-name-error", errors.name)}
          </div>
          <Input
            placeholder="Phone (Optional)"
            value={form.phone}
            onChange={(e) => set("phone", e.target.value)}
            className="bg-surface border-none h-10 px-4"
          />
        </div>

        <div>
          <Input
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(e) => set("email", e.target.value)}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "register-email-error" : undefined}
            className={fieldClass(errors.email)}
          />
          {errorText("register-email-error", errors.email)}
        </div>

        <div>
          <div className="relative">
            <Input
              type={showPwd ? "text" : "password"}
              placeholder="Password"
              value={form.password}
              onChange={(e) => set("password", e.target.value)}
              aria-invalid={!!errors.password}
              aria-describedby={errors.password ? "register-password-error" : undefined}
              className={`${fieldClass(errors.password)} pr-10`}
            />
            <button
              type="button"
              onClick={() => setShowPwd(!showPwd)}
              aria-label={showPwd ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-navy"
            >
              {showPwd ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          {errorText("register-password-error", errors.password)}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <select
            value={form.ageGroup}
            onChange={(e) => set("ageGroup", e.target.value)}
            className="h-10 w-full rounded-md bg-surface px-3 text-sm text-muted-foreground border-none focus:outline-none focus:ring-2 focus:ring-navy"
          >
            {AGE_GROUPS.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
          <select
            value={form.gender}
            onChange={(e) => set("gender", e.target.value)}
            className="h-10 w-full rounded-md bg-surface px-3 text-sm text-muted-foreground border-none focus:outline-none focus:ring-2 focus:ring-navy"
          >
            <option value="">Gender (optional)</option>
            {GENDER_OPTIONS.map((g) => (
              <option key={g.value} value={g.value}>
                {g.label}
              </option>
            ))}
          </select>
        </div>

        <select
          value={form.institutionStatus}
          onChange={(e) => set("institutionStatus", e.target.value)}
          className="h-10 w-full rounded-md bg-surface px-3 text-sm text-muted-foreground border-none focus:outline-none focus:ring-2 focus:ring-navy"
        >
          <option value="">Relationship to KCA University (optional)</option>
          {INSTITUTION_STATUS_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>

        <div className="grid grid-cols-2 gap-3">
          <Input
            placeholder="County / location (optional)"
            value={form.countyLocation}
            onChange={(e) => set("countyLocation", e.target.value)}
            className="bg-surface border-none h-10 px-4"
          />
          <Input
            placeholder="Accessibility need (optional)"
            value={form.disabilitySupportNeed}
            onChange={(e) => set("disabilitySupportNeed", e.target.value)}
            className="bg-surface border-none h-10 px-4"
          />
        </div>

        <div className="space-y-1.5 rounded-md bg-surface p-3">
          <label className="flex items-start gap-2 text-xs text-muted-foreground">
            <input
              type="checkbox"
              checked={form.dataConsent}
              onChange={(e) => {
                set("dataConsent", e.target.checked);
                if (e.target.checked) setConsentError(false);
              }}
              className="mt-0.5"
            />
            <span>
              I agree that YERH may use my information to deliver the programme and report
              anonymised, aggregated participation data to KCA University and its funders, as
              described in the{" "}
              <Link to="/privacy" target="_blank" className="font-medium text-navy underline">
                Privacy Notice
              </Link>
              . <span className="text-rose-500">*</span>
            </span>
          </label>
          <label className="flex items-start gap-2 text-xs text-muted-foreground">
            <input
              type="checkbox"
              checked={form.storyConsent}
              onChange={(e) => set("storyConsent", e.target.checked)}
              className="mt-0.5"
            />
            <span>
              I'm open to being featured in a YERH success story or case study (optional).
            </span>
          </label>
          {consentError && (
            <p className="text-xs font-medium text-rose-500">
              Please accept the data-use consent to continue.
            </p>
          )}
        </div>

        {errors.form && (
          <div className="rounded-md bg-rose-50 px-3 py-2">
            <p className="text-xs font-medium text-rose-500">{errors.form}</p>
          </div>
        )}

        <Button
          type="submit"
          disabled={submitting}
          className="w-full bg-navy text-white hover:bg-navy/90 h-11 rounded-full font-bold uppercase tracking-widest mt-1 shadow-lg shadow-navy/20 transition-transform hover:scale-[1.02]"
        >
          {submitting ? "Creating account..." : "Sign Up"}
        </Button>
      </form>

      <div className="mt-3 pb-4 text-center lg:hidden">
        <p className="text-sm text-muted-foreground">
          Already have an account?{" "}
          <button type="button" onClick={onSwitchToLogin} className="text-navy font-bold underline">
            Sign in
          </button>
        </p>
      </div>
    </div>
  );
}
