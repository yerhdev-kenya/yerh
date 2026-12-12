import { useEffect, useState } from "react";
import { useNavigate, useLocation, Navigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuth, GOOGLE_NO_ACCOUNT_KEY } from "@/app/auth-context";
import { ROLE_HOME } from "@/config/roles";
import { mapAuthError, type MappedAuthError } from "@/lib/auth-errors";
import { LoginForm } from "@/components/auth/LoginForm";
import { RegisterForm, type RegisterFormData } from "@/components/auth/RegisterForm";
import { AuthSideNav } from "@/components/auth/AuthSideNav";
import { AuthQuickNav, AuthMobileNav } from "@/components/auth/AuthQuickNav";

export default function AuthScreen() {
  const location = useLocation();
  const redirect = new URLSearchParams(location.search).get("redirect");
  const safeRedirect = redirect?.startsWith("/") ? redirect : null;
  const [isLogin, setIsLogin] = useState(location.pathname === "/login");
  const { user, signInWithPassword, signUpWithPassword, signInWithGoogle, updateProfile } =
    useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [loginError, setLoginError] = useState<MappedAuthError | null>(null);
  const [registerError, setRegisterError] = useState<MappedAuthError | null>(null);

  function reportError(err: unknown, set: (e: MappedAuthError) => void) {
    const mapped = mapAuthError(err);
    // Inline is the primary signal; the toast stays as a secondary cue.
    set(mapped);
    toast.error(mapped.message);
  }

  async function handleSignIn(email: string, password: string) {
    setSubmitting(true);
    setLoginError(null);
    try {
      try {
        localStorage.removeItem("yerh_post_auth_redirect");
      } catch {
        // ignore storage access issues
      }
      const user = await signInWithPassword(email, password);
      // Guests have no dashboard — ROLE_HOME.guest_public sends them to /apply.
      navigate(safeRedirect ?? (user.hasDashboard ? ROLE_HOME[user.role] : ROLE_HOME.guest_public));
    } catch (err) {
      reportError(err, setLoginError);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSignUp(data: RegisterFormData) {
    setSubmitting(true);
    setRegisterError(null);
    try {
      try {
        localStorage.removeItem("yerh_post_auth_redirect");
      } catch {
        // ignore storage access issues
      }
      const user = await signUpWithPassword(data.email, data.password, data.name || "YERH Member");
      if (!user) {
        toast.info("Check your email to confirm your account, then sign in.");
        setIsLogin(true);
        return;
      }
      await updateProfile({
        phone: data.phone || null,
        age_range: data.ageGroup,
        gender: data.gender || null,
        institution_status: data.institutionStatus || null,
        county_location: data.countyLocation || null,
        disability_support_need: data.disabilitySupportNeed || null,
        data_consent: data.dataConsent,
        story_consent: data.storyConsent,
        onboarded: false,
      });
      navigate(safeRedirect ?? (user.hasDashboard ? ROLE_HOME[user.role] : ROLE_HOME.guest_public));
    } catch (err) {
      reportError(err, setRegisterError);
    } finally {
      setSubmitting(false);
    }
  }

  function handleGoogle() {
    try {
      if (safeRedirect) {
        localStorage.setItem("yerh_post_auth_redirect", safeRedirect);
      } else {
        localStorage.removeItem("yerh_post_auth_redirect");
      }
    } catch {
      // ignore storage access issues
    }
    signInWithGoogle(isLogin ? "login" : "signup").catch((err) => {
      reportError(err, isLogin ? setLoginError : setRegisterError);
    });
  }

  // A login-intent Google attempt for an unknown account is rejected after the
  // OAuth round-trip; explain why the user landed back here signed out.
  useEffect(() => {
    if (localStorage.getItem(GOOGLE_NO_ACCOUNT_KEY) !== "1") return;
    localStorage.removeItem(GOOGLE_NO_ACCOUNT_KEY);
    const message =
      "No YERH account exists for that Google account. Please create one on the sign-up page first.";
    setIsLogin(true);
    setLoginError({ field: "form", message });
    toast.error(message);
  }, []);

  // Authenticated users shouldn't stay on /login or /register once signed in.
  if (
    !submitting &&
    user &&
    (location.pathname === "/register" || location.pathname === "/login")
  ) {
    return (
      <Navigate
        to={safeRedirect ?? (user.hasDashboard ? ROLE_HOME[user.role] : "/apply")}
        replace
      />
    );
  }

  return (
    <div className="min-h-screen bg-surface flex flex-col items-center justify-center p-3 lg:p-4 font-sans">
      {/* Mobile header with an expandable navigation menu */}
      <div className="w-full max-w-[520px] mb-3 z-50 lg:hidden">
        <AuthMobileNav />
      </div>

      <div className="flex w-full max-w-6xl gap-3 xl:gap-6 items-center justify-center">
        <AuthQuickNav />

        <div className="relative w-full max-w-5xl bg-white rounded-[2rem] shadow-[0_20px_60px_-15px_rgba(26,42,82,0.3)] overflow-hidden h-auto min-h-[520px] lg:h-[620px] flex flex-col lg:block shrink-0">
          <div
            className={`lg:absolute top-0 left-0 w-full lg:w-1/2 h-full bg-white transition-all duration-700 ease-in-out z-20 overflow-y-auto custom-scrollbar ${isLogin ? "opacity-100 lg:translate-x-0" : "opacity-0 lg:translate-x-[-20%] pointer-events-none hidden lg:block"}`}
          >
            <LoginForm
              onSubmit={handleSignIn}
              onGoogle={handleGoogle}
              submitting={submitting}
              onSwitchToRegister={() => setIsLogin(false)}
              error={loginError}
            />
          </div>

          <div
            className={`lg:absolute top-0 right-0 w-full lg:w-1/2 h-full bg-white transition-all duration-700 ease-in-out z-20 overflow-y-auto custom-scrollbar ${!isLogin ? "opacity-100 lg:translate-x-0" : "opacity-0 lg:translate-x-[20%] pointer-events-none hidden lg:block"}`}
          >
            <RegisterForm
              onSubmit={handleSignUp}
              onGoogle={handleGoogle}
              submitting={submitting}
              onSwitchToLogin={() => setIsLogin(true)}
              error={registerError}
            />
          </div>

          <AuthSideNav
            isLogin={isLogin}
            onSwitchToLogin={() => setIsLogin(true)}
            onSwitchToRegister={() => setIsLogin(false)}
          />
        </div>
      </div>
    </div>
  );
}
