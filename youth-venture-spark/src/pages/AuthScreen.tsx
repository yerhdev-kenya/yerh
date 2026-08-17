import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { toast } from "sonner";
import { useAuth, type UserRole } from "@/app/auth-context";
import { Home } from "lucide-react";
import { LoginForm } from "@/components/auth/LoginForm";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { DemoLoginPanel } from "@/components/auth/DemoLoginPanel";
import { AuthSideNav } from "@/components/auth/AuthSideNav";
import { AuthQuickNav } from "@/components/auth/AuthQuickNav";
import { Logo } from "@/components/yerh/Logo";
import { BookOpen, Briefcase } from "lucide-react";

const ROLE_HOME: Record<UserRole, string> = {
  admin: "/admin/analytics",
  mentor: "/mentor",
  complementor: "/complementor",
  entrepreneur: "/dashboard",
};

function errorMessage(err: unknown): string {
  return err instanceof Error ? err.message : "Something went wrong. Please try again.";
}

export default function AuthScreen() {
  const location = useLocation();
  const [isLogin, setIsLogin] = useState(location.pathname === "/login");
  const { signInWithPassword, signUpWithPassword, signInWithGoogle, updateProfile, demoLogin } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  async function handleSignIn(email: string, password: string) {
    setSubmitting(true);
    try {
      const user = await signInWithPassword(email, password);
      navigate(ROLE_HOME[user.role]);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDemo(role: UserRole) {
    setSubmitting(true);
    try {
      await demoLogin(role);
      navigate(ROLE_HOME[role]);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSignUp(data: { name: string; email: string; phone: string; ageGroup: string; password: string }) {
    setSubmitting(true);
    try {
      const user = await signUpWithPassword(data.email, data.password, data.name || "YERH Member");
      if (!user) {
        toast.info("Check your email to confirm your account, then sign in.");
        setIsLogin(true);
        return;
      }
      await updateProfile({ phone: data.phone, age_range: data.ageGroup, onboarded: false });
      navigate("/onboarding");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  function handleGoogle() {
    signInWithGoogle().catch((err) => toast.error(errorMessage(err)));
  }

  return (
    <div className="min-h-screen bg-surface flex flex-col items-center justify-center p-4 lg:p-8 font-sans overflow-hidden">

      {/* Mobile Top Header */}
      <div className="w-full max-w-[400px] sm:max-w-[500px] mb-6 flex items-center justify-between z-50 lg:hidden px-2">
        <Link to="/" className="text-navy hover:scale-105 transition-transform">
          <Logo size={40} withWordmark={true} />
        </Link>
        <div className="flex items-center gap-2">
          <Link to="/curriculum" className="p-2 bg-white/50 rounded-full text-muted-foreground hover:text-navy shadow-sm"><BookOpen className="size-5" /></Link>
          <Link to="/hub-opportunities" className="p-2 bg-white/50 rounded-full text-muted-foreground hover:text-navy shadow-sm"><Briefcase className="size-5" /></Link>
        </div>
      </div>

      <div className="flex w-full max-w-6xl gap-3 xl:gap-6 items-center justify-center">
        <AuthQuickNav />

        {/* Main auth card */}
        <div className="relative w-full max-w-5xl bg-white rounded-[2rem] shadow-[0_20px_60px_-15px_rgba(26,42,82,0.3)] overflow-hidden h-auto min-h-[600px] lg:h-[750px] flex flex-col lg:block shrink-0">

          {/* Sign In Panel */}
          <div className={`lg:absolute top-0 left-0 w-full lg:w-1/2 h-full bg-white transition-all duration-700 ease-in-out z-20 overflow-y-auto custom-scrollbar ${isLogin ? "opacity-100 lg:translate-x-0" : "opacity-0 lg:translate-x-[-20%] pointer-events-none hidden lg:block"}`}>
            <LoginForm
              onSubmit={handleSignIn}
              onGoogle={handleGoogle}
              submitting={submitting}
              onSwitchToRegister={() => setIsLogin(false)}
            />
            <DemoLoginPanel onDemo={handleDemo} submitting={submitting} />
          </div>

          {/* Sign Up Panel */}
          <div className={`lg:absolute top-0 right-0 w-full lg:w-1/2 h-full bg-white transition-all duration-700 ease-in-out z-20 overflow-y-auto custom-scrollbar ${!isLogin ? "opacity-100 lg:translate-x-0" : "opacity-0 lg:translate-x-[20%] pointer-events-none hidden lg:block"}`}>
            <RegisterForm
              onSubmit={handleSignUp}
              onGoogle={handleGoogle}
              submitting={submitting}
              onSwitchToLogin={() => setIsLogin(true)}
            />
            <DemoLoginPanel onDemo={handleDemo} submitting={submitting} compact />
          </div>

          {/* Overlay side nav (desktop sliding panel) */}
          <AuthSideNav
            isLogin={isLogin}
            onSwitchToLogin={() => setIsLogin(true)}
            onSwitchToRegister={() => setIsLogin(false)}
          />
        </div>
      </div>

      {/* Mobile Bottom Home Button */}
      <div className="w-full max-w-[400px] sm:max-w-[500px] mt-6 flex justify-center z-50 lg:hidden px-2">
        <Link to="/" className="flex items-center gap-2 px-6 py-3 bg-white/50 backdrop-blur-md rounded-full shadow-sm text-navy hover:bg-white hover:shadow-md transition-all font-medium border border-white">
          <Home className="size-5" />
          Back to Home
        </Link>
      </div>
    </div>
  );
}
