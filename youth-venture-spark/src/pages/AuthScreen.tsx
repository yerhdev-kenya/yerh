import { Link, useNavigate } from "react-router-dom";
import { useAuth, type UserRole } from "@/app/auth-context";
import { Logo } from "@/components/yerh/Logo";
import { Button } from "@/components/ui/button";

const ROLE_HOME: Record<UserRole, string> = {
  admin: "/admin/analytics",
  mentor: "/mentor",
  complementor: "/complementor",
  entrepreneur: "/dashboard",
};

export default function AuthScreen() {
  const { signInWithPassword } = useAuth();
  const navigate = useNavigate();

  async function handleDemoLogin(role: UserRole) {
    try {
      // The mock auth context uses the email prefix to determine the role
      const email = `${role}@demo.com`;
      await signInWithPassword(email, "demo1234");
      navigate(ROLE_HOME[role]);
    } catch (err) {
      console.error(err);
    }
  }

  return (
    <div className="min-h-screen bg-navy flex flex-col items-center justify-center p-4 lg:p-8 font-sans">
      <div className="w-full max-w-5xl mb-6 flex justify-start z-50">
        <Link to="/"><Logo size={150} withWordmark={false} /></Link>
      </div>

      <div className="relative w-full max-w-4xl bg-white rounded-[2rem] shadow-[0_20px_60px_-15px_rgba(26,42,82,0.3)] overflow-hidden p-10 lg:p-16 flex flex-col items-center justify-center">
        <h2 className="text-4xl lg:text-5xl font-display font-bold text-navy text-center mb-4">Demo Access</h2>
        <p className="text-lg text-muted-foreground text-center max-w-lg mb-12">
          Select a role below to instantly log in and explore the platform from different perspectives. No password required.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-2xl">
          <Button 
            onClick={() => handleDemoLogin("entrepreneur")}
            className="h-20 text-lg bg-navy hover:bg-gold hover:text-navy transition-all duration-300 rounded-2xl shadow-lg hover:shadow-xl hover:scale-105"
          >
            Log in as Youth (Entrepreneur)
          </Button>
          
          <Button 
            onClick={() => handleDemoLogin("mentor")}
            className="h-20 text-lg bg-navy hover:bg-gold hover:text-navy transition-all duration-300 rounded-2xl shadow-lg hover:shadow-xl hover:scale-105"
          >
            Log in as Mentor
          </Button>
          
          <Button 
            onClick={() => handleDemoLogin("complementor")}
            className="h-20 text-lg bg-navy hover:bg-gold hover:text-navy transition-all duration-300 rounded-2xl shadow-lg hover:shadow-xl hover:scale-105"
          >
            Log in as Partner / Investor
          </Button>
          
          <Button 
            onClick={() => handleDemoLogin("admin")}
            className="h-20 text-lg bg-navy hover:bg-gold hover:text-navy transition-all duration-300 rounded-2xl shadow-lg hover:shadow-xl hover:scale-105"
          >
            Log in as Admin
          </Button>
        </div>

        <div className="mt-12 text-center text-sm text-muted-foreground">
          <Link to="/" className="text-navy hover:text-gold font-bold transition-colors">← Return to Homepage</Link>
        </div>
      </div>
    </div>
  );
}
