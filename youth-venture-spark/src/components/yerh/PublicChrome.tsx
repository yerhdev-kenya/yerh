import { useState } from "react";
import { Link } from "react-router-dom";
import { Logo } from "@/components/yerh/Logo";
import { Button } from "@/components/ui/button";
import { Menu, X, UserCircle, LayoutDashboard, LogOut, Facebook, Twitter, Linkedin, Instagram, Phone, Mail, ArrowRight, MessageSquare } from "lucide-react";
import { useAuth } from "@/app/auth-context";

export function PublicNav() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, signOut } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/85 backdrop-blur">
      <div className="mx-auto flex h-20 w-full max-w-7xl items-center justify-between px-4 py-3 lg:px-8">
        <div className="flex shrink-0 mr-4">
          <Link to="/" className="group inline-block">
            <Logo size={45} />
          </Link>
        </div>
        
        {/* Desktop Nav */}
        <nav className="hidden flex-1 items-center justify-center gap-4 lg:gap-6 px-2 text-sm font-semibold text-navy/90 md:flex z-50 whitespace-nowrap overflow-hidden">
          <Link to="/about" className="transition-all duration-300 hover:text-gold hover:scale-110 inline-block">About Us</Link>
          <a href="/#how" className="transition-all duration-300 hover:text-gold hover:scale-110 inline-block">How it works</a>
          <Link to="/hub-opportunities" className="transition-all duration-300 hover:text-gold hover:scale-110 inline-block">Opportunities</Link>
          <a href="/#marketplace" className="transition-all duration-300 hover:text-gold hover:scale-110 inline-block">Marketplace</a>
          <Link to="/curriculum" className="transition-all duration-300 hover:text-gold hover:scale-110 inline-block">Courses</Link>
          <Link to="/register" className="transition-all duration-300 text-gold hover:text-gold/80 hover:scale-110 inline-block font-bold">For Investors</Link>
        </nav>
        
        <div className="hidden shrink-0 items-center gap-2 md:flex ml-4">
          <div className="relative group/phone cursor-pointer flex items-center h-full mr-1">
            <Link to="/contact" className="flex items-center justify-center size-11 rounded-full border-2 border-transparent hover:border-gold/30 transition-all text-navy hover:text-gold bg-navy/5 hover:bg-navy/10 overflow-hidden shadow-sm" title="Contact Us">
              <Phone className="size-5 stroke-[1.5]" />
            </Link>
            
            <div className="absolute right-0 top-full mt-2 w-[220px] rounded-xl bg-white shadow-2xl border border-border/50 opacity-0 invisible group-hover/phone:opacity-100 group-hover/phone:visible transition-all duration-300 translate-y-2 group-hover/phone:translate-y-0 z-50 overflow-hidden flex flex-col pt-3 pb-1 px-3">
              <div className="flex items-center justify-around w-full mb-3">
                <a href="https://wa.me/254768980297" target="_blank" rel="noreferrer" className="flex flex-col items-center gap-1 group/wa" title="WhatsApp">
                  <div className="p-2.5 rounded-full text-navy bg-navy/5 group-hover/wa:bg-[#25D366] transition-all">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" className="text-[#25D366] group-hover/wa:text-white transition-colors">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/>
                    </svg>
                  </div>
                  <span className="text-[10px] font-bold text-navy uppercase tracking-wider">WhatsApp</span>
                </a>
                
                <a href="mailto:yerhdev@gmail.com" className="flex flex-col items-center gap-1 group/email" title="Email Us">
                  <div className="p-2.5 rounded-full text-navy bg-navy/5 group-hover/email:bg-gold group-hover/email:text-white transition-all">
                    <Mail className="size-5" />
                  </div>
                  <span className="text-[10px] font-bold text-navy uppercase tracking-wider">Email</span>
                </a>

                <a href="sms:+254768980297" className="flex flex-col items-center gap-1 group/sms" title="SMS">
                  <div className="p-2.5 rounded-full text-navy bg-navy/5 group-hover/sms:bg-blue-500 group-hover/sms:text-white transition-all">
                    <MessageSquare className="size-5" />
                  </div>
                  <span className="text-[10px] font-bold text-navy uppercase tracking-wider">SMS</span>
                </a>
              </div>
              
              <div className="h-px bg-border/50 w-full mb-1"></div>
              
              <Link to="/contact" className="py-2.5 text-center text-sm font-bold text-navy hover:text-gold transition-colors w-full uppercase tracking-wider">
                Contact Us
              </Link>
            </div>
          </div>

          <div className="relative group cursor-pointer flex items-center h-full">
            {user ? (
              <div className="flex items-center justify-center size-11 rounded-full border-2 border-transparent hover:border-gold/30 transition-all text-navy hover:text-gold bg-navy/10 hover:bg-navy/20 overflow-hidden shadow-sm">
                {user.avatar_url ? (
                  <img src={user.avatar_url} alt={user.name} className="w-full h-full object-cover" />
                ) : (
                  <span className="font-display font-bold text-base uppercase text-navy">{user.name?.charAt(0) || 'Y'}</span>
                )}
              </div>
            ) : (
              <Link to="/login" className="flex items-center justify-center h-11 px-1.5 rounded-full border-2 border-transparent hover:border-gold/30 transition-all text-navy hover:text-gold bg-navy/5 hover:bg-navy/10 overflow-hidden shadow-sm">
                <UserCircle className="size-8 stroke-[1.5] shrink-0" />
                <span className="max-w-0 opacity-0 ml-0 overflow-hidden whitespace-nowrap transition-all duration-300 ease-in-out group-hover:max-w-[80px] group-hover:opacity-100 group-hover:ml-1 font-bold text-sm uppercase tracking-wide text-navy" style={{ textShadow: '0 0 8px rgba(212,175,55,0.7)' }}>
                  SIGN
                </span>
              </Link>
            )}
            
            {/* Hover Dropdown */}
            <div className="absolute right-0 top-full mt-2 w-56 rounded-xl bg-white shadow-2xl border border-border/50 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 translate-y-2 group-hover:translate-y-0 z-50 overflow-hidden">
              {user ? (
                <div className="flex flex-col">
                  <div className="px-4 py-3 border-b border-border/50 bg-navy/5">
                    <p className="font-bold text-navy truncate text-sm">{user.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                  </div>
                  <Link to="/dashboard" className="flex items-center gap-2 px-4 py-3 text-sm font-medium text-navy hover:bg-gold hover:text-white transition-colors">
                    <LayoutDashboard className="size-4" />
                    Dashboard
                  </Link>
                  <button onClick={signOut} className="flex items-center gap-2 px-4 py-3 text-sm font-medium text-red-600 hover:bg-red-50 transition-colors text-left w-full">
                    <LogOut className="size-4" />
                    Sign Out
                  </button>
                </div>
              ) : (
                <div className="flex flex-col p-2 gap-1">
                  <Link to="/login" className="flex items-center justify-center gap-2 px-3 py-2.5 text-sm font-medium rounded-lg text-navy hover:bg-navy/5 transition-colors">
                    Sign In
                  </Link>
                  <Link to="/register" className="flex items-center justify-center gap-2 px-3 py-2.5 text-sm font-bold rounded-lg bg-gold text-white hover:bg-gold/90 transition-colors">
                    Join YERH
                  </Link>
                </div>
              )}
            </div>
          </div>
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
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm md:hidden transition-opacity duration-300"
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
          <nav className="flex flex-col gap-5 text-base font-medium text-white/90 px-2">
            <Link to="/" onClick={() => setMobileMenuOpen(false)} className="hover:text-gold transition-colors">Home</Link>
            <Link to="/about" onClick={() => setMobileMenuOpen(false)} className="hover:text-gold transition-colors">About Us</Link>
            <a href="/#how" onClick={() => setMobileMenuOpen(false)} className="hover:text-gold transition-colors">How it works</a>
            <a href="/#programs" onClick={() => setMobileMenuOpen(false)} className="hover:text-gold transition-colors">Programs</a>
            <Link to="/hub-opportunities" onClick={() => setMobileMenuOpen(false)} className="hover:text-gold transition-colors">Opportunities</Link>
            <a href="/#marketplace" onClick={() => setMobileMenuOpen(false)} className="hover:text-gold transition-colors">Marketplace</a>
            <Link to="/curriculum" onClick={() => setMobileMenuOpen(false)} className="hover:text-gold transition-colors">Courses</Link>
            <Link to="/contact" onClick={() => setMobileMenuOpen(false)} className="hover:text-gold transition-colors">Contact Us</Link>
            
            <div className="flex items-center gap-6 mt-2">
              <a href="https://wa.me/254768980297" target="_blank" rel="noreferrer" className="flex flex-col items-center gap-1 group/wa" title="WhatsApp">
                <div className="p-2.5 rounded-full bg-white/10 group-hover/wa:bg-[#25D366] transition-all">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" className="text-white transition-colors">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/>
                  </svg>
                </div>
                <span className="text-[10px] font-bold text-white uppercase tracking-wider">WhatsApp</span>
              </a>
              <a href="mailto:yerhdev@gmail.com" className="flex flex-col items-center gap-1 group/email" title="Email Us">
                <div className="p-2.5 rounded-full bg-white/10 group-hover/email:bg-gold transition-all">
                  <Mail className="size-5 text-white" />
                </div>
                <span className="text-[10px] font-bold text-white uppercase tracking-wider">Email</span>
              </a>
              <a href="sms:+254768980297" className="flex flex-col items-center gap-1 group/sms" title="SMS">
                <div className="p-2.5 rounded-full bg-white/10 group-hover/sms:bg-blue-500 transition-all">
                  <MessageSquare className="size-5 text-white" />
                </div>
                <span className="text-[10px] font-bold text-white uppercase tracking-wider">SMS</span>
              </a>
            </div>

            <div className="flex flex-col gap-4 w-full mt-6 pt-6 border-t border-white/10">
              {user ? (
                <>
                  <Link to="/dashboard" onClick={() => setMobileMenuOpen(false)}><Button className="w-full bg-gold text-gold-foreground hover:bg-gold/90">Dashboard</Button></Link>
                  <Button variant="outline" onClick={() => { signOut(); setMobileMenuOpen(false); }} className="w-full text-white border-white/20 hover:bg-white/10">Sign Out</Button>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={() => setMobileMenuOpen(false)}><Button variant="outline" className="w-full text-navy border-white/20 bg-white hover:bg-white/90">Sign in</Button></Link>
                  <Link to="/register" onClick={() => setMobileMenuOpen(false)}><Button className="w-full bg-gold text-gold-foreground hover:bg-gold/90">Join YERH</Button></Link>
                </>
              )}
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
          <a href="mailto:yerhdev@gmail.com" className="block text-sm text-navy-foreground/75 mb-2 hover:text-gold transition-colors cursor-pointer">yerhdev@gmail.com</a>
          <a href="https://wa.me/254768980297" target="_blank" rel="noreferrer" className="block text-sm text-navy-foreground/75 mb-6 hover:text-gold transition-colors cursor-pointer">+254 768 980 297</a>
          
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
