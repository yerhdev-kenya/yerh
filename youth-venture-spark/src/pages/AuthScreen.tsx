import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { toast } from "sonner";
import { useAuth, type UserRole } from "@/app/auth-context";
import { Logo } from "@/components/yerh/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AGE_GROUPS } from "@/app/mock-data";
import { Eye, EyeOff, Home, BookOpen, Briefcase, Info, Mail } from "lucide-react";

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
  const [isNavHovered, setIsNavHovered] = useState(false);

  // Password visibility state
  const [showLoginPwd, setShowLoginPwd] = useState(false);
  const [showRegPwd, setShowRegPwd] = useState(false);

  const { signInWithPassword, signUpWithPassword, signInWithGoogle, updateProfile, demoLogin } = useAuth();
  const navigate = useNavigate();

  const [submitting, setSubmitting] = useState(false);

  // SignIn state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPwd, setLoginPwd] = useState("");

  // Register state
  const [regForm, setRegForm] = useState({
    name: "",
    email: "",
    phone: "",
    ageGroup: AGE_GROUPS[0],
    password: "",
  });

  const setReg = <K extends keyof typeof regForm>(k: K, v: (typeof regForm)[K]) =>
    setRegForm((f) => ({ ...f, [k]: v }));

  async function handleSignIn(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const user = await signInWithPassword(loginEmail, loginPwd);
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

  async function handleSignUp(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const user = await signUpWithPassword(regForm.email, regForm.password, regForm.name || "YERH Member");
      if (!user) {
        toast.info("Check your email to confirm your account, then sign in.");
        setIsLogin(true);
        return;
      }
      await updateProfile({ phone: regForm.phone, age_range: regForm.ageGroup, onboarded: false });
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
      
      {/* Mobile Top Header (Hidden on Desktop) */}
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
        
        {/* Quick Side Nav */}
        <div 
          onMouseEnter={() => setIsNavHovered(true)}
          onMouseLeave={() => setIsNavHovered(false)}
          className={`hidden lg:flex flex-col gap-3 py-6 px-3 bg-white/50 backdrop-blur-md rounded-[2rem] shadow-sm shrink-0 border border-white transition-all duration-300 ease-in-out ${isNavHovered ? "w-48 items-start px-5" : "w-[72px] items-center"}`}
        >
          <Link to="/" className="mb-3 text-navy hover:scale-105 transition-all flex items-center w-full overflow-hidden group" title="Go to Homepage">
            <div className="shrink-0 flex items-center justify-center w-8">
              <Logo size={32} withWordmark={false} />
            </div>
            <span className={`font-display font-bold text-lg text-navy transition-all duration-300 overflow-hidden whitespace-nowrap ${isNavHovered ? "max-w-[120px] opacity-100 ml-3" : "max-w-0 opacity-0 ml-0"}`}>
              YERH
            </span>
          </Link>
          <div className="w-full h-px bg-border/50 mb-1 shrink-0"></div>
          
          <Link to="/" title={!isNavHovered ? "Home" : undefined} className={`flex items-center p-2.5 bg-white text-muted-foreground hover:text-navy hover:shadow-md rounded-xl transition-all shadow-sm w-full overflow-hidden ${isNavHovered ? "justify-start" : "justify-center"}`}>
            <Home className="size-[18px] shrink-0" />
            <span className={`text-sm font-medium whitespace-nowrap transition-all duration-300 overflow-hidden ${isNavHovered ? "max-w-[120px] opacity-100 ml-3" : "max-w-0 opacity-0 ml-0"}`}>Home</span>
          </Link>
          <Link to="/curriculum" title={!isNavHovered ? "Courses" : undefined} className={`flex items-center p-2.5 bg-white text-muted-foreground hover:text-navy hover:shadow-md rounded-xl transition-all shadow-sm w-full overflow-hidden ${isNavHovered ? "justify-start" : "justify-center"}`}>
            <BookOpen className="size-[18px] shrink-0" />
            <span className={`text-sm font-medium whitespace-nowrap transition-all duration-300 overflow-hidden ${isNavHovered ? "max-w-[120px] opacity-100 ml-3" : "max-w-0 opacity-0 ml-0"}`}>Courses</span>
          </Link>
          <Link to="/hub-opportunities" title={!isNavHovered ? "Opportunities" : undefined} className={`flex items-center p-2.5 bg-white text-muted-foreground hover:text-navy hover:shadow-md rounded-xl transition-all shadow-sm w-full overflow-hidden ${isNavHovered ? "justify-start" : "justify-center"}`}>
            <Briefcase className="size-[18px] shrink-0" />
            <span className={`text-sm font-medium whitespace-nowrap transition-all duration-300 overflow-hidden ${isNavHovered ? "max-w-[120px] opacity-100 ml-3" : "max-w-0 opacity-0 ml-0"}`}>Opportunities</span>
          </Link>
          <Link to="/about" title={!isNavHovered ? "About YERH" : undefined} className={`flex items-center p-2.5 bg-white text-muted-foreground hover:text-navy hover:shadow-md rounded-xl transition-all shadow-sm w-full overflow-hidden ${isNavHovered ? "justify-start" : "justify-center"}`}>
            <Info className="size-[18px] shrink-0" />
            <span className={`text-sm font-medium whitespace-nowrap transition-all duration-300 overflow-hidden ${isNavHovered ? "max-w-[120px] opacity-100 ml-3" : "max-w-0 opacity-0 ml-0"}`}>About Us</span>
          </Link>
          <Link to="/contact" title={!isNavHovered ? "Contact Us" : undefined} className={`flex items-center p-2.5 bg-white text-muted-foreground hover:text-navy hover:shadow-md rounded-xl transition-all shadow-sm w-full overflow-hidden ${isNavHovered ? "justify-start" : "justify-center"}`}>
            <Mail className="size-[18px] shrink-0" />
            <span className={`text-sm font-medium whitespace-nowrap transition-all duration-300 overflow-hidden ${isNavHovered ? "max-w-[120px] opacity-100 ml-3" : "max-w-0 opacity-0 ml-0"}`}>Contact</span>
          </Link>
        </div>

      {/* Container - Fixed height to avoid full page scroll */}
      <div className="relative w-full max-w-5xl bg-white rounded-[2rem] shadow-[0_20px_60px_-15px_rgba(26,42,82,0.3)] overflow-hidden h-[600px] flex flex-col lg:block shrink-0">

        {/* === SIGN IN PANEL (Left Side on Desktop) === */}
        <div className={`lg:absolute top-0 left-0 w-full lg:w-1/2 h-full bg-white transition-all duration-700 ease-in-out z-20 ${isLogin ? 'opacity-100 lg:translate-x-0' : 'opacity-0 lg:translate-x-[-20%] pointer-events-none hidden lg:block'}`}>
          <div className="h-full w-full flex flex-col justify-center px-8 sm:px-16 py-10 overflow-y-auto custom-scrollbar">
            <h2 className="text-4xl font-display font-bold text-navy text-center mb-6">Sign In</h2>

            <div className="flex justify-center mb-6">
              <Button variant="outline" type="button" onClick={handleGoogle} className="w-full flex items-center gap-3 border-border hover:bg-surface rounded-full h-11 text-muted-foreground font-medium transition-all">
                <svg viewBox="0 0 24 24" className="w-5 h-5"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" /><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" /><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" /><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" /><path fill="none" d="M1 1h22v22H1z" /></svg>
                Continue with Google
              </Button>
            </div>
            <p className="text-center text-sm text-muted-foreground mb-6">or use your email account</p>

            <form onSubmit={handleSignIn} className="space-y-4">
              <Input type="email" placeholder="Email" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} required className="bg-surface border-none h-11 px-4" />

              <div className="relative">
                <Input type={showLoginPwd ? "text" : "password"} placeholder="Password" value={loginPwd} onChange={(e) => setLoginPwd(e.target.value)} required className="bg-surface border-none h-11 px-4 pr-10" />
                <button type="button" onClick={() => setShowLoginPwd(!showLoginPwd)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-navy">
                  {showLoginPwd ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>

              <div className="flex justify-between items-center py-1">
                <div className="flex items-center gap-2">
                  <input type="checkbox" id="remember" className="rounded border-gray-300 text-navy focus:ring-navy" />
                  <label htmlFor="remember" className="text-sm text-muted-foreground">Remember me</label>
                </div>
                <Link to="/forgot-password" className="text-sm font-medium text-navy hover:underline">Forgot password?</Link>
              </div>

              <Button type="submit" disabled={submitting} className="w-full bg-navy text-white hover:bg-navy/90 h-12 rounded-full font-bold uppercase tracking-widest mt-4 shadow-lg shadow-navy/20 transition-transform hover:scale-[1.02]">
                {submitting ? "Signing in..." : "Sign In"}
              </Button>
            </form>

            <div className="mt-6 pt-4 border-t border-border">
              <p className="text-[10px] text-center text-muted-foreground font-semibold uppercase tracking-wider mb-3">Or Quick Demo Login</p>
              <div className="grid grid-cols-2 gap-2">
                <Button type="button" variant="outline" onClick={() => handleDemo("entrepreneur")} className="text-xs h-9" disabled={submitting}>Youth</Button>
                <Button type="button" variant="outline" onClick={() => handleDemo("mentor")} className="text-xs h-9" disabled={submitting}>Mentor</Button>
                <Button type="button" variant="outline" onClick={() => handleDemo("complementor")} className="text-xs h-9" disabled={submitting}>Partner/Investor</Button>
                <Button type="button" variant="outline" onClick={() => handleDemo("admin")} className="text-xs h-9" disabled={submitting}>Admin</Button>
              </div>
            </div>

            <div className="mt-6 text-center lg:hidden">
              <p className="text-sm text-muted-foreground">Don't have an account? <button type="button" onClick={() => setIsLogin(false)} className="text-navy font-bold underline">Sign up</button></p>
            </div>
          </div>
        </div>

        {/* === SIGN UP PANEL (Right Side on Desktop) === */}
        <div className={`lg:absolute top-0 right-0 w-full lg:w-1/2 h-full bg-white transition-all duration-700 ease-in-out z-20 ${!isLogin ? 'opacity-100 lg:translate-x-0' : 'opacity-0 lg:translate-x-[20%] pointer-events-none hidden lg:block'}`}>
          <div className="h-full w-full flex flex-col justify-start px-8 sm:px-12 py-6 overflow-y-auto custom-scrollbar">
            <h2 className="text-2xl font-display font-bold text-navy text-center mb-3">Create Account</h2>

            <div className="flex justify-center mb-3">
              <Button variant="outline" type="button" onClick={handleGoogle} className="w-full flex items-center gap-3 border-border hover:bg-surface rounded-full h-10 text-muted-foreground font-medium transition-all">
                <svg viewBox="0 0 24 24" className="w-5 h-5"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" /><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" /><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" /><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" /><path fill="none" d="M1 1h22v22H1z" /></svg>
                Sign up with Google
              </Button>
            </div>
            <p className="text-center text-sm text-muted-foreground mb-3">or use your email</p>

            <form onSubmit={handleSignUp} className="space-y-2.5 pb-2">
              <div className="grid grid-cols-2 gap-3">
                <Input placeholder="Full Name" value={regForm.name} onChange={(e) => setReg("name", e.target.value)} required className="bg-surface border-none h-10 px-4" />
                <Input placeholder="Phone (Optional)" value={regForm.phone} onChange={(e) => setReg("phone", e.target.value)} className="bg-surface border-none h-10 px-4" />
              </div>
              <Input type="email" placeholder="Email" value={regForm.email} onChange={(e) => setReg("email", e.target.value)} required className="bg-surface border-none h-10 px-4" />

              <div className="relative">
                <Input type={showRegPwd ? "text" : "password"} placeholder="Password" value={regForm.password} onChange={(e) => setReg("password", e.target.value)} required minLength={6} className="bg-surface border-none h-10 px-4 pr-10" />
                <button type="button" onClick={() => setShowRegPwd(!showRegPwd)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-navy">
                  {showRegPwd ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>

              <select value={regForm.ageGroup} onChange={(e) => setReg("ageGroup", e.target.value)} className="h-10 w-full rounded-md bg-surface px-3 text-sm text-muted-foreground border-none focus:outline-none focus:ring-2 focus:ring-navy">
                {AGE_GROUPS.map((a) => <option key={a} value={a}>{a}</option>)}
              </select>

              <Button type="submit" disabled={submitting} className="w-full bg-navy text-white hover:bg-navy/90 h-11 rounded-full font-bold uppercase tracking-widest mt-1 shadow-lg shadow-navy/20 transition-transform hover:scale-[1.02]">
                {submitting ? "Creating account..." : "Sign Up"}
              </Button>
            </form>

            <div className="mt-4 pt-4 border-t border-border">
              <p className="text-[10px] text-center text-muted-foreground font-semibold uppercase tracking-wider mb-2">Or Quick Demo Login</p>
              <div className="grid grid-cols-2 gap-2">
                <Button type="button" variant="outline" onClick={() => handleDemo("entrepreneur")} className="text-xs h-8" disabled={submitting}>Youth</Button>
                <Button type="button" variant="outline" onClick={() => handleDemo("mentor")} className="text-xs h-8" disabled={submitting}>Mentor</Button>
                <Button type="button" variant="outline" onClick={() => handleDemo("complementor")} className="text-xs h-8" disabled={submitting}>Partner/Investor</Button>
                <Button type="button" variant="outline" onClick={() => handleDemo("admin")} className="text-xs h-8" disabled={submitting}>Admin</Button>
              </div>
            </div>

            <div className="mt-4 pb-8 text-center lg:hidden">
              <p className="text-sm text-muted-foreground">Already have an account? <button type="button" onClick={() => setIsLogin(true)} className="text-navy font-bold underline">Sign in</button></p>
            </div>
          </div>
        </div>

        {/* === OVERLAY CONTAINER (Hidden on Mobile) === */}
        <div className={`hidden lg:block absolute top-0 left-0 w-1/2 h-full overflow-hidden transition-transform duration-700 ease-in-out z-50 ${isLogin ? 'translate-x-full' : 'translate-x-0'}`}>
          <div className={`bg-navy relative left-0 h-full w-[200%] transform transition-transform duration-700 ease-in-out ${isLogin ? '-translate-x-1/2' : 'translate-x-0'}`}>

            {/* Background gradient pattern */}
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(212,175,55,0.2),transparent_60%)] pointer-events-none" />
            {/* Overlay Left Panel (Welcome Back - visible when on Sign Up mode) */}
            <div className={`absolute w-1/2 h-full flex flex-col items-center justify-center px-16 text-center text-white transition-transform duration-700 ease-in-out ${!isLogin ? 'translate-x-0 opacity-100' : '-translate-x-[20%] opacity-0 pointer-events-none'}`}>
              <Link to="/" className="mb-8 group inline-block">
                <Logo size={150} withWordmark={false} />
              </Link>
              <h2 className="text-4xl font-display font-bold mb-6">Welcome Back!</h2>
              <p className="text-white/80 mb-10 leading-relaxed max-w-[280px]">To keep connected with us please login with your personal info.</p>
              <Button variant="outline" onClick={() => setIsLogin(true)} className="border-2 border-white text-white hover:bg-white hover:text-navy rounded-full px-12 py-6 font-bold uppercase tracking-wider bg-transparent transition-all hover:scale-105">Sign In</Button>
            </div>

            {/* Overlay Right Panel (Hello World - visible when on Sign In mode) */}
            <div className={`absolute right-0 w-1/2 h-full flex flex-col items-center justify-center px-16 text-center text-white transition-transform duration-700 ease-in-out ${isLogin ? 'translate-x-0 opacity-100' : 'translate-x-[20%] opacity-0 pointer-events-none'}`}>
              <Link to="/" className="mb-8 group inline-block">
                <Logo size={150} withWordmark={false} />
              </Link>
              <h2 className="text-4xl font-display font-bold mb-6">Hello, Innovator!</h2>
              <p className="text-white/80 mb-10 leading-relaxed max-w-[280px]">Enter your personal details and start your entrepreneurial journey with us.</p>
              <Button variant="outline" onClick={() => setIsLogin(false)} className="border-2 border-white text-white hover:bg-white hover:text-navy rounded-full px-12 py-6 font-bold uppercase tracking-wider bg-transparent transition-all hover:scale-105">Sign Up</Button>
            </div>

          </div>
        </div>

      </div>
      </div>
      
      {/* Mobile Bottom Home Button (Hidden on Desktop) */}
      <div className="w-full max-w-[400px] sm:max-w-[500px] mt-6 flex justify-center z-50 lg:hidden px-2">
        <Link to="/" className="flex items-center gap-2 px-6 py-3 bg-white/50 backdrop-blur-md rounded-full shadow-sm text-navy hover:bg-white hover:shadow-md transition-all font-medium border border-white">
          <Home className="size-5" />
          Back to Home
        </Link>
      </div>

    </div>
  );
}
