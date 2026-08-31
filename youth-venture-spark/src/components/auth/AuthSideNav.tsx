import { useState } from "react";
import { Link } from "react-router-dom";
import { Logo } from "@/components/yerh/Logo";
import { Button } from "@/components/ui/button";

interface AuthSideNavProps {
  isLogin: boolean;
  onSwitchToLogin: () => void;
  onSwitchToRegister: () => void;
}

export function AuthSideNav({ isLogin, onSwitchToLogin, onSwitchToRegister }: AuthSideNavProps) {
  return (
    <div
      className={`hidden lg:block absolute top-0 left-0 w-1/2 h-full overflow-hidden transition-transform duration-700 ease-in-out z-50 ${isLogin ? "translate-x-full" : "translate-x-0"}`}
    >
      <div
        className={`bg-navy relative left-0 h-full w-[200%] transform transition-transform duration-700 ease-in-out ${isLogin ? "-translate-x-1/2" : "translate-x-0"}`}
      >
        {/* Background gradient */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(212,175,55,0.2),transparent_60%)] pointer-events-none" />

        {/* Welcome Back panel (visible when on Sign Up mode) */}
        <div
          className={`absolute w-1/2 h-full flex flex-col items-center justify-center px-16 text-center text-white transition-transform duration-700 ease-in-out ${!isLogin ? "translate-x-0 opacity-100" : "-translate-x-[20%] opacity-0 pointer-events-none"}`}
        >
          <Link to="/" className="mb-8 group inline-block">
            <Logo size={150} withWordmark={false} />
          </Link>
          <h2 className="text-4xl font-display font-bold mb-6">Welcome Back!</h2>
          <p className="text-white/80 mb-10 leading-relaxed max-w-[280px]">
            To keep connected with us please login with your personal info.
          </p>
          <Button
            variant="outline"
            onClick={onSwitchToLogin}
            className="border-2 border-white text-white hover:bg-white hover:text-navy rounded-full px-12 py-6 font-bold uppercase tracking-wider bg-transparent transition-all hover:scale-105"
          >
            Sign In
          </Button>
        </div>

        {/* Hello, Innovator panel (visible when on Sign In mode) */}
        <div
          className={`absolute right-0 w-1/2 h-full flex flex-col items-center justify-center px-16 text-center text-white transition-transform duration-700 ease-in-out ${isLogin ? "translate-x-0 opacity-100" : "translate-x-[20%] opacity-0 pointer-events-none"}`}
        >
          <Link to="/" className="mb-8 group inline-block">
            <Logo size={150} withWordmark={false} />
          </Link>
          <h2 className="text-4xl font-display font-bold mb-6">Hello, Innovator!</h2>
          <p className="text-white/80 mb-10 leading-relaxed max-w-[280px]">
            Enter your personal details and start your entrepreneurial journey with us.
          </p>
          <Button
            variant="outline"
            onClick={onSwitchToRegister}
            className="border-2 border-white text-white hover:bg-white hover:text-navy rounded-full px-12 py-6 font-bold uppercase tracking-wider bg-transparent transition-all hover:scale-105"
          >
            Sign Up
          </Button>
        </div>
      </div>
    </div>
  );
}
