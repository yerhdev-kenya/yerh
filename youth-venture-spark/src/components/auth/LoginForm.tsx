import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Eye, EyeOff } from "lucide-react";

interface LoginFormProps {
  onSubmit: (email: string, password: string) => Promise<void>;
  onGoogle: () => void;
  submitting: boolean;
  onSwitchToRegister: () => void;
}

export function LoginForm({ onSubmit, onGoogle, submitting, onSwitchToRegister }: LoginFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);

  return (
    <div className="h-full w-full flex flex-col justify-center px-8 sm:px-16 py-10 overflow-y-auto custom-scrollbar">
      <h2 className="text-4xl font-display font-bold text-navy text-center mb-6">Sign In</h2>

      <div className="flex justify-center mb-6">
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

      <p className="text-center text-sm text-muted-foreground mb-6">or use your email account</p>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit(email, password);
        }}
        className="space-y-4"
      >
        <Input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="bg-surface border-none h-11 px-4"
        />

        <div className="relative">
          <Input
            type={showPwd ? "text" : "password"}
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="bg-surface border-none h-11 px-4 pr-10"
          />
          <button
            type="button"
            onClick={() => setShowPwd(!showPwd)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-navy"
          >
            {showPwd ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>

        <div className="flex justify-between items-center py-1">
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

        <Button
          type="submit"
          disabled={submitting}
          className="w-full bg-navy text-white hover:bg-navy/90 h-12 rounded-full font-bold uppercase tracking-widest mt-4 shadow-lg shadow-navy/20 transition-transform hover:scale-[1.02]"
        >
          {submitting ? "Signing in..." : "Sign In"}
        </Button>
      </form>

      <div className="mt-6 text-center lg:hidden">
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
