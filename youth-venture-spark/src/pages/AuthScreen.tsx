import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth, type UserRole } from "@/app/auth-context";
import { Logo } from "@/components/yerh/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ENTREPRENEUR_CATEGORIES, AGE_GROUPS } from "@/app/mock-data";
import { Github, Facebook, Linkedin } from "lucide-react";

export default function AuthScreen() {
  const location = useLocation();
  const [isLogin, setIsLogin] = useState(location.pathname === "/login");
  
  // SignIn state
  const { signIn, updateUser } = useAuth();
  const navigate = useNavigate();
  const [loginEmail, setLoginEmail] = useState("you@yerh.africa");
  const [loginPwd, setLoginPwd] = useState("demo1234");
  const [loginRole, setLoginRole] = useState<UserRole>("entrepreneur");

  // Register state
  const [regForm, setRegForm] = useState({
    name: "",
    email: "",
    phone: "",
    ageGroup: AGE_GROUPS[1],
    institution: "",
    category: ENTREPRENEUR_CATEGORIES[0],
    role: "entrepreneur" as UserRole,
    password: "",
  });

  const setReg = <K extends keyof typeof regForm>(k: K, v: (typeof regForm)[K]) =>
    setRegForm((f) => ({ ...f, [k]: v }));

  function handleSignIn(e: React.FormEvent) {
    e.preventDefault();
    signIn(loginEmail, loginRole);
    navigate(loginRole === "admin" ? "/admin/analytics" : loginRole === "mentor" ? "/mentor" : loginRole === "complementor" ? "/complementor" : "/dashboard");
  }

  function handleSignUp(e: React.FormEvent) {
    e.preventDefault();
    signIn(regForm.email || "new@yerh.africa", regForm.role);
    updateUser({
      name: regForm.name || "YERH Member",
      phone: regForm.phone,
      ageGroup: regForm.ageGroup,
      institution: regForm.institution,
      category: regForm.category,
      onboarded: false,
    });
    navigate("/onboarding");
  }

  return (
    <div className="min-h-screen bg-surface flex items-center justify-center p-4 lg:p-8 font-sans overflow-hidden">
      <div className="absolute top-6 left-6 z-50"><Link to="/"><Logo /></Link></div>
      
      {/* Container */}
      <div className="relative w-full max-w-5xl bg-white rounded-[2rem] shadow-[0_20px_60px_-15px_rgba(26,42,82,0.3)] overflow-hidden h-[850px] lg:h-[700px] flex flex-col lg:block">
        
        {/* === SIGN IN PANEL (Left Side on Desktop) === */}
        <div className={`lg:absolute top-0 left-0 w-full lg:w-1/2 h-full bg-white transition-all duration-700 ease-in-out z-20 ${isLogin ? 'opacity-100 lg:translate-x-0' : 'opacity-0 lg:translate-x-[-20%] pointer-events-none hidden lg:block'}`}>
          <div className="h-full w-full flex flex-col justify-center px-8 sm:px-16 py-10">
            <h2 className="text-4xl font-display font-bold text-navy text-center mb-6">Sign In</h2>
            
            <div className="flex justify-center gap-4 mb-8">
              <SocialBtn icon={<Github className="size-5"/>} />
              <SocialBtn icon={<Facebook className="size-5"/>} />
              <SocialBtn icon={<Linkedin className="size-5"/>} />
            </div>
            <p className="text-center text-sm text-muted-foreground mb-8">or use your email account</p>

            <form onSubmit={handleSignIn} className="space-y-5">
              <Input type="email" placeholder="Email" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} required className="bg-surface border-none h-12 px-4" />
              <Input type="password" placeholder="Password" value={loginPwd} onChange={(e) => setLoginPwd(e.target.value)} required className="bg-surface border-none h-12 px-4" />
              
              <div className="flex justify-between items-center py-2">
                <div className="flex items-center gap-2">
                  <input type="checkbox" id="remember" className="rounded border-gray-300 text-navy focus:ring-navy" />
                  <label htmlFor="remember" className="text-sm text-muted-foreground">Remember me</label>
                </div>
                <Link to="/forgot-password" className="text-sm font-medium text-navy hover:underline">Forgot your password?</Link>
              </div>

              <div className="pt-2">
                <Label className="text-xs text-muted-foreground mb-3 block">Sign in as (demo):</Label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                  {(["entrepreneur", "mentor", "complementor", "admin"] as UserRole[]).map((r) => (
                    <button key={r} type="button" onClick={() => setLoginRole(r)}
                      className={`rounded-md border px-2 py-2 text-[10px] font-bold uppercase tracking-wider transition ${
                        loginRole === r ? "border-gold bg-gold/10 text-navy" : "border-transparent bg-surface text-muted-foreground hover:bg-surface/80"
                      }`}>
                      {r === "entrepreneur" ? "Youth" : r === "complementor" ? "Partner" : r}
                    </button>
                  ))}
                </div>
              </div>

              <Button type="submit" className="w-full bg-navy text-white hover:bg-navy/90 h-14 rounded-full font-bold uppercase tracking-widest mt-6 shadow-lg shadow-navy/20 transition-transform hover:scale-[1.02]">Sign In</Button>
            </form>

            <div className="mt-8 text-center lg:hidden">
              <p className="text-sm text-muted-foreground">Don't have an account? <button type="button" onClick={() => setIsLogin(false)} className="text-navy font-bold underline">Sign up</button></p>
            </div>
          </div>
        </div>

        {/* === SIGN UP PANEL (Right Side on Desktop) === */}
        <div className={`lg:absolute top-0 right-0 w-full lg:w-1/2 h-full bg-white transition-all duration-700 ease-in-out z-20 ${!isLogin ? 'opacity-100 lg:translate-x-0' : 'opacity-0 lg:translate-x-[20%] pointer-events-none hidden lg:block'}`}>
          <div className="h-full w-full flex flex-col justify-start lg:justify-center px-8 sm:px-12 py-10 overflow-y-auto">
            <h2 className="text-3xl font-display font-bold text-navy text-center mb-4 mt-8 lg:mt-0">Create Account</h2>
            
            <div className="flex justify-center gap-3 mb-6">
              <SocialBtn icon={<Github className="size-5"/>} />
              <SocialBtn icon={<Facebook className="size-5"/>} />
              <SocialBtn icon={<Linkedin className="size-5"/>} />
            </div>
            <p className="text-center text-sm text-muted-foreground mb-6">or use your email for registration</p>

            <form onSubmit={handleSignUp} className="space-y-4">
              <Input placeholder="Full Name" value={regForm.name} onChange={(e) => setReg("name", e.target.value)} required className="bg-surface border-none h-11 px-4" />
              <Input type="email" placeholder="Email" value={regForm.email} onChange={(e) => setReg("email", e.target.value)} required className="bg-surface border-none h-11 px-4" />
              <Input type="password" placeholder="Password" value={regForm.password} onChange={(e) => setReg("password", e.target.value)} required className="bg-surface border-none h-11 px-4" />
              <Input placeholder="Phone (Optional)" value={regForm.phone} onChange={(e) => setReg("phone", e.target.value)} className="bg-surface border-none h-11 px-4" />
              
              <div className="grid grid-cols-2 gap-4">
                <select value={regForm.ageGroup} onChange={(e) => setReg("ageGroup", e.target.value)} className="h-11 w-full rounded-md bg-surface px-3 text-sm text-muted-foreground border-none">
                  {AGE_GROUPS.map((a) => <option key={a} value={a}>{a}</option>)}
                </select>
                <select value={regForm.category} onChange={(e) => setReg("category", e.target.value)} className="h-11 w-full rounded-md bg-surface px-3 text-sm text-muted-foreground border-none">
                  {ENTREPRENEUR_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div>
                <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider mb-2 block">I'm joining as:</Label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                  {(["entrepreneur", "mentor", "complementor", "admin"] as UserRole[]).map((r) => (
                    <button key={r} type="button" onClick={() => setReg("role", r)}
                      className={`rounded-md border px-2 py-2 text-[10px] font-bold uppercase tracking-wider transition ${
                        regForm.role === r ? "border-gold bg-gold/10 text-navy" : "border-transparent bg-surface text-muted-foreground hover:bg-surface/80"
                      }`}>
                      {r === "entrepreneur" ? "Youth" : r === "complementor" ? "Partner" : r}
                    </button>
                  ))}
                </div>
              </div>

              <Button type="submit" className="w-full bg-navy text-white hover:bg-navy/90 h-12 rounded-full font-bold uppercase tracking-widest mt-2 shadow-lg shadow-navy/20 transition-transform hover:scale-[1.02]">Sign Up</Button>
            </form>

            <div className="mt-8 pb-8 text-center lg:hidden">
              <p className="text-sm text-muted-foreground">Already have an account? <button type="button" onClick={() => setIsLogin(true)} className="text-navy font-bold underline">Sign in</button></p>
            </div>
          </div>
        </div>

        {/* === OVERLAY CONTAINER (Hidden on Mobile) === */}
        <div className={`hidden lg:block absolute top-0 left-0 w-1/2 h-full overflow-hidden transition-transform duration-700 ease-in-out z-50 ${isLogin ? 'translate-x-full' : 'translate-x-0'}`}>
          <div className={`bg-navy relative left-0 h-full w-[200%] transform transition-transform duration-700 ease-in-out ${isLogin ? '-translate-x-1/2' : 'translate-x-0'}`}>
            
            {/* The beautiful background gradient and pattern */}
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,oklch(0.74_0.13_78_/_0.2),transparent_60%)] pointer-events-none" />
            
            {/* Overlay Left Panel (Welcome Back - visible when on Sign Up mode / overlay is on left) */}
            <div className={`absolute w-1/2 h-full flex flex-col items-center justify-center px-16 text-center text-white transition-transform duration-700 ease-in-out ${!isLogin ? 'translate-x-0 opacity-100' : '-translate-x-[20%] opacity-0 pointer-events-none'}`}>
              <h2 className="text-4xl font-display font-bold mb-6">Welcome Back!</h2>
              <p className="text-white/80 mb-10 leading-relaxed max-w-[280px]">To keep connected with us please login with your personal info.</p>
              <Button variant="outline" onClick={() => setIsLogin(true)} className="border-2 border-white text-white hover:bg-white hover:text-navy rounded-full px-12 py-6 font-bold uppercase tracking-wider bg-transparent transition-all hover:scale-105">Sign In</Button>
            </div>

            {/* Overlay Right Panel (Hello World - visible when on Sign In mode / overlay is on right) */}
            <div className={`absolute right-0 w-1/2 h-full flex flex-col items-center justify-center px-16 text-center text-white transition-transform duration-700 ease-in-out ${isLogin ? 'translate-x-0 opacity-100' : 'translate-x-[20%] opacity-0 pointer-events-none'}`}>
              <h2 className="text-4xl font-display font-bold mb-6">Hello, Innovator!</h2>
              <p className="text-white/80 mb-10 leading-relaxed max-w-[280px]">Enter your personal details and start your entrepreneurial journey with us.</p>
              <Button variant="outline" onClick={() => setIsLogin(false)} className="border-2 border-white text-white hover:bg-white hover:text-navy rounded-full px-12 py-6 font-bold uppercase tracking-wider bg-transparent transition-all hover:scale-105">Sign Up</Button>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}

function SocialBtn({ icon }: { icon: React.ReactNode }) {
  return (
    <button type="button" className="flex size-12 items-center justify-center rounded-full border border-border text-navy transition-all hover:bg-navy/5 hover:scale-110 hover:border-navy/30">
      {icon}
    </button>
  );
}
