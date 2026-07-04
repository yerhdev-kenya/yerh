import { Link } from "react-router-dom";
import { Logo } from "@/components/yerh/Logo";
import { Button } from "@/components/ui/button";

export function PublicNav() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/85 backdrop-blur">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 py-3 lg:px-8">
        <Link to="/"><Logo /></Link>
        <nav className="hidden items-center gap-8 text-sm text-foreground/80 md:flex">
          <a href="/#about" className="transition-all hover:text-navy hover:scale-110 inline-block">About</a>
          <a href="/#how" className="transition-all hover:text-navy hover:scale-110 inline-block">How it works</a>
          <a href="/#programs" className="transition-all hover:text-navy hover:scale-110 inline-block">Programs</a>
          <a href="/#marketplace" className="transition-all hover:text-navy hover:scale-110 inline-block">Marketplace</a>
          <a href="/#partners" className="transition-all hover:text-navy hover:scale-110 inline-block">Partners</a>
        </nav>
        <div className="flex items-center gap-2">
          <Link to="/login"><Button variant="ghost" size="sm">Sign in</Button></Link>
          <Link to="/register"><Button size="sm" className="bg-gold text-gold-foreground hover:bg-gold/90">Join YERH</Button></Link>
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
    </footer>
  );
}
