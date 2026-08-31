import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Eye, EyeOff } from "lucide-react";
import type { MappedAuthError } from "@/lib/auth-errors";

interface LoginFormProps {
  onSubmit: (email: string, password: string) => Promise<void>;
  onGoogle: () => void;
  submitting: boolean;
  onSwitchToRegister: () => void;
  /** Server-side error mapped by the parent, rendered inline under its field. */
  error?: MappedAuthError | null;
}

type FieldErrors = { email?: string; password?: string; form?: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginForm({
  onSubmit,
  onGoogle,
  submitting,
  onSwitchToRegister,
  error,
}: LoginFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});

  // Fold the parent's server error into the same inline slots as local ones.
  useEffect(() => {
    if (!error) return;
    const next: FieldErrors = {};
    if (error.field === "email") next.email = error.message;
    else if (error.field === "password") next.password = error.message;
    else next.form = error.message;
    setErrors(next);
  }, [error]);

  const clear = (field: keyof FieldErrors) =>
    setErrors((e) => {
      if (!e[field]) return e;
      const next: FieldErrors = { ...e };
      delete next[field];
      return next;
    });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: FieldErrors = {};
    if (!email.trim()) next.email = "Please enter your email";
    else if (!EMAIL_RE.test(email.trim())) next.email = "Please enter a valid email address";
    if (!password) next.password = "Please enter your password";

    setErrors(next);
    if (next.email || next.password) return;

    onSubmit(email.trim(), password);
  };

  const fieldClass = (invalid?: string) =>
    `bg-surface h-11 px-4 ${invalid ? "border border-rose-400 focus-visible:ring-rose-400" : "border-none"}`;

  return (
    <div className="h-full w-full flex flex-col justify-center px-6 sm:px-10 lg:px-12 py-6 overflow-y-auto custom-scrollbar">
      <h2 className="text-3xl font-display font-bold text-navy text-center mb-4">Sign In</h2>

      <div className="flex justify-center mb-4">
        <Button
          variant="outline"
          type="button"
          onClick={onGoogle}
          className="w-full flex items-center gap-3 border-border hover:bg-surface rounded-full h-11 text-muted-foreground font-medium transition-all"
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
          Continue with Google
        </Button>
      </div>

      <p className="text-center text-sm text-muted-foreground mb-4">or use your email account</p>

      <form onSubmit={handleSubmit} noValidate className="space-y-3">
        <div>
          <Input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              clear("email");
            }}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "login-email-error" : undefined}
            className={fieldClass(errors.email)}
          />
          {errors.email && (
            <p id="login-email-error" className="mt-1 text-xs font-medium text-rose-500">
              {errors.email}
            </p>
          )}
        </div>

        <div>
          <div className="relative">
            <Input
              type={showPwd ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                clear("password");
              }}
              aria-invalid={!!errors.password}
              aria-describedby={errors.password ? "login-password-error" : undefined}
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
          {errors.password && (
            <p id="login-password-error" className="mt-1 text-xs font-medium text-rose-500">
              {errors.password}
            </p>
          )}
        </div>

        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="remember"
              className="rounded border-gray-300 text-navy focus:ring-navy"
            />
            <label htmlFor="remember" className="text-sm text-muted-foreground">
              Remember me
            </label>
          </div>
          <Link to="/forgot-password" className="text-sm font-medium text-navy hover:underline">
            Forgot password?
          </Link>
        </div>

        {errors.form && (
          <div className="rounded-md bg-rose-50 px-3 py-2">
            <p className="text-xs font-medium text-rose-500">{errors.form}</p>
          </div>
        )}

        <Button
          type="submit"
          disabled={submitting}
          className="w-full bg-navy text-white hover:bg-navy/90 h-12 rounded-full font-bold uppercase tracking-widest mt-2 shadow-lg shadow-navy/20 transition-transform hover:scale-[1.02]"
        >
          {submitting ? "Signing in..." : "Sign In"}
        </Button>
      </form>

      <div className="mt-4 text-center lg:hidden">
        <p className="text-sm text-muted-foreground">
          Don't have an account?{" "}
          <button
            type="button"
            onClick={onSwitchToRegister}
            className="text-navy font-bold underline"
          >
            Sign up
          </button>
        </p>
      </div>
    </div>
  );
}
