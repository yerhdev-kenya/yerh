import { useState } from "react";
import { Link } from "react-router-dom";
import { Logo } from "@/components/yerh/Logo";
import { Button } from "@/components/ui/button";
import { Menu, X } from "lucide-react";

export function PublicNav() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/85 backdrop-blur">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 py-3 lg:px-8">
        <Link to="/" className="inline-block transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.35] origin-left">
          <Logo size={55} />
        </Link>
        
        {/* Desktop Nav */}
        <nav className="hidden items-center gap-8 text-base font-medium text-foreground/80 md:flex">
          <a href="/#about" className="transition-all duration-300 hover:text-navy hover:scale-110 hover:drop-shadow-[0_0_12px_rgba(26,42,82,0.8)] inline-block">About</a>
          <a href="/#how" className="transition-all duration-300 hover:text-navy hover:scale-110 hover:drop-shadow-[0_0_12px_rgba(26,42,82,0.8)] inline-block">How it works</a>
          <Link to="/opportunities" className="transition-all duration-300 hover:text-navy hover:scale-110 hover:drop-shadow-[0_0_12px_rgba(26,42,82,0.8)] inline-block">Opportunities</Link>
          <a href="/#marketplace" className="transition-all duration-300 hover:text-navy hover:scale-110 hover:drop-shadow-[0_0_12px_rgba(26,42,82,0.8)] inline-block">Marketplace</a>
          <a href="/#partners" className="transition-all duration-300 hover:text-navy hover:scale-110 hover:drop-shadow-[0_0_12px_rgba(26,42,82,0.8)] inline-block">Partners</a>
          <Link to="/register" className="transition-all duration-300 text-gold hover:text-gold/80 hover:scale-110 hover:drop-shadow-[0_0_12px_rgba(212,175,55,0.8)] inline-block font-bold">For Investors</Link>
        </nav>
        
        <div className="hidden items-center gap-4 md:flex">
          <Link to="/login">
            <Button variant="ghost" className="text-base font-medium px-5 py-5 hover:bg-navy/5">
              Sign in
            </Button>
          </Link>
          <Link to="/register" className="relative group animate-[heartbeat_2.5s_ease-in-out_infinite]">
            <Button className="bg-gold text-navy text-base font-bold px-7 py-5 hover:bg-gold/90 transition-all hover:scale-105 shadow-[0_0_15px_rgba(212,175,55,0.4)] hover:shadow-[0_0_25px_rgba(212,175,55,0.7)]">
              Join YERH
            </Button>
          </Link>
        </div>

        {/* Mobile Nav Toggle */}
        <button 
          className="md:hidden text-navy p-2 rounded-md hover:bg-navy/5 transition-colors"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu Backdrop */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 z-40 bg-navy/20 backdrop-blur-sm md:hidden transition-opacity duration-300"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Mobile Menu Side Drawer */}
      <div 
        className={`fixed top-0 right-0 z-50 h-screen w-2/3 max-w-sm bg-navy border-l border-white/10 shadow-2xl transition-transform duration-300 ease-in-out md:hidden overflow-y-auto ${
          mobileMenuOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex flex-col h-full p-6">
          <div className="flex justify-end mb-8">
            <button 
              onClick={() => setMobileMenuOpen(false)}
              className="text-white/80 hover:text-white p-2 rounded-md hover:bg-white/10 transition-colors"
            >
              <X size={24} />
            </button>
          </div>
          <nav className="flex flex-col gap-6 text-base font-medium text-white/90 px-2">
            <a href="/#about" onClick={() => setMobileMenuOpen(false)} className="hover:text-gold transition-colors">About</a>
            <a href="/#how" onClick={() => setMobileMenuOpen(false)} className="hover:text-gold transition-colors">How it works</a>
            <a href="/#programs" onClick={() => setMobileMenuOpen(false)} className="hover:text-gold transition-colors">Programs</a>
            <a href="/#marketplace" onClick={() => setMobileMenuOpen(false)} className="hover:text-gold transition-colors">Marketplace</a>
            <a href="/#partners" onClick={() => setMobileMenuOpen(false)} className="hover:text-gold transition-colors">Partners</a>
            
            <div className="flex flex-col gap-4 w-full mt-8 pt-8 border-t border-white/10">
              <Link to="/login" onClick={() => setMobileMenuOpen(false)}><Button variant="outline" className="w-full text-navy border-white/20 bg-white hover:bg-white/90">Sign in</Button></Link>
              <Link to="/register" onClick={() => setMobileMenuOpen(false)}><Button className="w-full bg-gold text-gold-foreground hover:bg-gold/90">Join YERH</Button></Link>
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
}

export function PublicFooter() {
  return (
    <footer className="bg-navy text-navy-foreground">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-4 lg:px-8">
        <div>
          <div className="flex items-center gap-2">
            <div className="grid size-10 place-items-center rounded-md bg-gold text-gold-foreground font-bold">Y</div>
            <div>
              <div className="font-display text-lg font-bold">YERH</div>
              <div className="text-[10px] uppercase tracking-widest text-navy-foreground/60">Youth Entrepreneurship Hub</div>
            </div>
          </div>
          <p className="mt-4 text-sm text-navy-foreground/70">
            Empowering youth. Building enterprises. Creating the future.
          </p>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-semibold text-gold">Platform</h4>
          <ul className="space-y-2 text-sm text-navy-foreground/75">
            <li><Link to="/courses" className="hover:text-gold transition-colors">Courses</Link></li>
            <li><Link to="/mentorship" className="hover:text-gold transition-colors">Mentorship</Link></li>
            <li><Link to="/marketplace" className="hover:text-gold transition-colors">Marketplace</Link></li>
            <li><Link to="/events" className="hover:text-gold transition-colors">Events</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-semibold text-gold">Resources</h4>
          <ul className="space-y-2 text-sm text-navy-foreground/75">
            <li><Link to="/about" className="hover:text-gold transition-colors">About Us</Link></li>
            <li><Link to="/resources" className="hover:text-gold transition-colors">Library</Link></li>
            <li><Link to="/network" className="hover:text-gold transition-colors">Community</Link></li>
            <li><a href="/#partners" className="hover:text-gold transition-colors">Partners</a></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-semibold text-gold">Get in touch</h4>
          <p className="text-sm text-navy-foreground/75">hello@yerh.africa</p>
          <p className="text-sm text-navy-foreground/75">Nairobi · Kenya</p>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto max-w-7xl px-4 py-5 text-xs text-navy-foreground/55 lg:px-8">
          © {new Date().getFullYear()} Youth Entrepreneurship Resource Hub. All rights reserved.
        </div>
      </div>
      <style>{`
        @keyframes heartbeat {
          0%, 100% { transform: scale(1); }
          5% { transform: scale(1.05); }
          10% { transform: scale(1); }
          15% { transform: scale(1.05); }
          30% { transform: scale(1); }
        }
      `}</style>
    </footer>
  );
}
