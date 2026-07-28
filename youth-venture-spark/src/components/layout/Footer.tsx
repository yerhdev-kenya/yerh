import { Link } from "react-router-dom";
import { Logo } from "@/components/yerh/Logo";
import { Phone, Mail, Twitter, Linkedin, ArrowRight } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-navy text-navy-foreground">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-4 lg:px-8">
        <div className="md:col-span-1 lg:col-span-1">
          <Link to="/" className="group inline-block mb-6">
            <Logo size={40} light />
          </Link>
          <p className="mt-4 text-sm text-navy-foreground/70 leading-relaxed pr-4">
            Empowering youth. Building enterprises. Creating the future.
          </p>
        </div>

        <div className="md:col-span-1">
          <h4 className="mb-4 text-sm font-bold text-gold uppercase tracking-wider">Platform</h4>
          <ul className="space-y-3 text-sm text-navy-foreground/75">
            <li><Link to="/curriculum" className="hover:text-gold hover:translate-x-1 inline-block transition-all">Courses</Link></li>
            <li><Link to="/mentorship" className="hover:text-gold hover:translate-x-1 inline-block transition-all">Mentorship</Link></li>
            <li><Link to="/marketplace" className="hover:text-gold hover:translate-x-1 inline-block transition-all">Marketplace</Link></li>
            <li><Link to="/events" className="hover:text-gold hover:translate-x-1 inline-block transition-all">Events</Link></li>
          </ul>
        </div>

        <div className="md:col-span-1">
          <h4 className="mb-4 text-sm font-bold text-gold uppercase tracking-wider">Resources</h4>
          <ul className="space-y-3 text-sm text-navy-foreground/75">
            <li><Link to="/about" className="hover:text-gold hover:translate-x-1 inline-block transition-all">About Us</Link></li>
            <li><Link to="/resources" className="hover:text-gold hover:translate-x-1 inline-block transition-all">Library</Link></li>
            <li><Link to="/network" className="hover:text-gold hover:translate-x-1 inline-block transition-all">Community</Link></li>
            <li><Link to="/curriculum" className="hover:text-gold hover:translate-x-1 inline-block transition-all">Courses</Link></li>
          </ul>
        </div>

        <div className="md:col-span-1">
          <Link to="/contact" className="inline-block group mb-4">
            <h4 className="text-sm font-bold text-gold uppercase tracking-wider group-hover:text-white transition-colors flex items-center gap-2">
              Get in touch
              <ArrowRight className="size-4 opacity-0 -translate-x-4 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300" />
            </h4>
          </Link>
          <a href="mailto:yerhdev@gmail.com" className="block text-sm text-navy-foreground/75 mb-2 hover:text-gold transition-colors cursor-pointer">
            yerhdev@gmail.com
          </a>
          <a href="https://wa.me/254768980297" target="_blank" rel="noreferrer" className="block text-sm text-navy-foreground/75 mb-6 hover:text-gold transition-colors cursor-pointer">
            +254 768 980 297
          </a>

          <div className="flex items-center gap-3 mb-6">
            <a href="https://wa.me/254768980297" target="_blank" rel="noreferrer" className="p-2 rounded-full bg-white/5 text-white/70 hover:bg-[#25D366] hover:text-white hover:-translate-y-1 transition-all" title="WhatsApp">
              <Phone size={18} />
            </a>
            <a href="mailto:yerhdev@gmail.com" className="p-2 rounded-full bg-white/5 text-white/70 hover:bg-gold hover:text-navy hover:-translate-y-1 transition-all" title="Email Us">
              <Mail size={18} />
            </a>
            <a href="#" className="p-2 rounded-full bg-white/5 text-white/70 hover:bg-[#1DA1F2] hover:text-white hover:-translate-y-1 transition-all">
              <Twitter size={18} />
            </a>
            <a href="#" className="p-2 rounded-full bg-white/5 text-white/70 hover:bg-[#0A66C2] hover:text-white hover:-translate-y-1 transition-all">
              <Linkedin size={18} />
            </a>
          </div>

          <Link to="/contact" className="group flex items-center gap-3 w-fit">
            <span className="text-sm font-bold uppercase tracking-widest text-gold group-hover:text-white transition-colors">Contact Us</span>
            <div className="p-1.5 rounded-full bg-gold/10 group-hover:bg-gold text-gold group-hover:text-navy transition-all animate-bounce">
              <ArrowRight className="size-4" />
            </div>
          </Link>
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
