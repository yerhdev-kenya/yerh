import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Logo } from "@/components/yerh/Logo";
import { Button } from "@/components/ui/button";
import {
  Menu,
  X,
  ArrowRight,
  Linkedin,
  Instagram,
  Facebook,
  Phone,
  Mail,
  MessageSquare,
  UserCircle,
  LayoutDashboard,
  LogOut,
  ChevronDown,
} from "lucide-react";
import { useAuth } from "@/app/auth-context";

const NAV_DATA = [
  {
    title: "Join Us",
    links: [
      { label: "Accelerators", href: "/accelerators" },
      { label: "Pre-Accelerator", href: "/pre-accelerator" },
      { label: "Events", href: "/events" },
      { label: "Mentorship", href: "/mentorship" },
      { label: "Apply", href: "/register" },
    ],
  },
  {
    title: "I Am...",
    links: [
      { label: "a Founder", href: "/register" },
      { label: "a Mentor", href: "/mentor" },
      { label: "a Partner", href: "/contact" },
      { label: "an Investor", href: "/register" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Help", href: "/contact" },
      { label: "Blog", href: "/blog" },
      { label: "Education", href: "/curriculum" },
      { label: "Newsletter", href: "/newsletter" },
    ],
  },
  {
    title: "About Us",
    links: [
      { label: "Our Story", href: "/about" },
      { label: "How it works", href: "/#how" },
      { label: "Opportunities", href: "/hub-opportunities" },
      { label: "Contact", href: "/contact" },
    ],
  },
];

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [expandedMobileMenu, setExpandedMobileMenu] = useState<string | null>(null);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const { user, signOut } = useAuth();

  // Close dropdown on scroll
  useEffect(() => {
    const handleScroll = () => setActiveMenu(null);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Auto collapse mobile menu after 30 seconds
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (mobileMenuOpen) {
      timer = setTimeout(() => {
        setMobileMenuOpen(false);
        setExpandedMobileMenu(null);
      }, 30000);
    }
    return () => clearTimeout(timer);
  }, [mobileMenuOpen]);

  return (
    <>
      {/* Top Micro-Bar for Socials */}
      <div className="bg-black text-white h-12 flex items-center justify-end px-4 lg:px-8 gap-6 text-sm">
        <a
          href="https://linkedin.com"
          target="_blank"
          rel="noreferrer"
          className="hover:text-gold transition-colors"
        >
          <Linkedin size={20} />
        </a>
        <a
          href="https://wa.me/254768980297"
          target="_blank"
          rel="noreferrer"
          className="hover:text-[#25D366] transition-colors"
          title="WhatsApp"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width={20}
            height={20}
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d="M11.42 21.815a10.027 10.027 0 0 0 5.147-1.422l.215-.127 3.42.898-.915-3.333.14-.222a10.046 10.046 0 0 0 1.57-5.467 10.057 10.057 0 0 0-10.04-10.04A10.06 10.06 0 0 0 1.413 12.14a10.057 10.057 0 0 0 2.872 7.02l-1.026 3.743 3.824-1.004.205.12a10.05 10.05 0 0 0 4.133.896h.001zM1.984 12.14a9.488 9.488 0 0 1 9.482-9.48 9.488 9.488 0 0 1 9.48 9.48 9.488 9.488 0 0 1-9.48 9.48h-.001a9.475 9.475 0 0 1-4.832-1.328l-.346-.205-2.585.68.69-2.52-.225-.357A9.48 9.48 0 0 1 1.984 12.14zm14.47 5.92c-.172.483-.996.922-1.42.96-.402.036-.922.145-2.887-.667-2.37-1.003-3.877-3.415-3.993-3.57-.118-.154-.954-1.27-.954-2.424 0-1.155.602-1.722.815-1.954.213-.232.463-.29.617-.29.155 0 .31.001.446.007.142.007.33-.055.517.397.19.464.675 1.644.733 1.76.059.117.098.252.02.407-.078.155-.117.251-.233.387-.116.136-.242.29-.348.397-.117.117-.238.243-.105.474.132.231.59 1.05.18.571 1.455.54 1.83.696 2.062.23.232.395.204.536.146.732-.058.196-.464.232-.656.035-.192-.156-.367-.348-.367z" />
          </svg>
        </a>
        <a
          href="https://instagram.com"
          target="_blank"
          rel="noreferrer"
          className="hover:text-gold transition-colors"
        >
          <Instagram size={20} />
        </a>
        <a
          href="https://facebook.com"
          target="_blank"
          rel="noreferrer"
          className="hover:text-gold transition-colors"
        >
          <Facebook size={20} />
        </a>
      </div>

      <header className="sticky top-0 z-40 bg-white border-b border-border/40 shadow-sm relative">
        <div className="mx-auto flex h-20 w-full max-w-[1440px] items-center justify-between px-4 lg:px-8">
          <div className="flex shrink-0 mr-4">
            <Link to="/" className="group inline-block" onClick={() => setActiveMenu(null)}>
              <Logo size={40} />
            </Link>
          </div>

          {/* Desktop Nav - Techstars Style */}
          <nav className="hidden lg:flex flex-1 items-center justify-center h-full">
            <ul className="flex items-stretch h-full gap-2 xl:gap-6">
              {/* Special Events Link with Blinking Indicator */}
              <li className="relative flex items-center h-full px-3 cursor-pointer group">
                <Link
                  to="/events"
                  className="flex items-center gap-1 text-base font-bold text-navy hover:text-navy/80 transition-colors"
                >
                  Events
                  <span className="ml-1 px-1.5 py-0.5 bg-gold text-navy text-[10px] font-bold rounded-md animate-pulse uppercase tracking-wider shadow-sm">
                    New!
                  </span>
                </Link>
                <div className="absolute bottom-0 left-0 w-full h-0.5 bg-gold transition-transform origin-left scale-x-0 group-hover:scale-x-100" />
              </li>

              {NAV_DATA.map((item) => (
                <li
                  key={item.title}
                  className="relative flex items-center h-full px-3 cursor-pointer group"
                  onMouseEnter={() => setActiveMenu(item.title)}
                  onMouseLeave={() => setActiveMenu(null)}
                >
                  <span
                    className={`text-base font-bold transition-colors ${activeMenu === item.title ? "text-gold" : "text-navy hover:text-navy/80"}`}
                  >
                    {item.title}
                  </span>

                  {/* Underline indicator */}
                  <div
                    className={`absolute bottom-0 left-0 w-full h-0.5 bg-gold transition-transform origin-left ${activeMenu === item.title ? "scale-x-100" : "scale-x-0"}`}
                  />

                  {/* Mega Menu Dropdown */}
                  <div
                    className={`fixed left-0 top-[112px] w-full bg-white border-b border-border/40 shadow-xl transition-all duration-300 ease-in-out ${activeMenu === item.title ? "opacity-100 visible translate-y-0" : "opacity-0 invisible -translate-y-2"}`}
                    style={{ zIndex: -1 }}
                  >
                    <div className="mx-auto max-w-[1440px] px-8 py-12">
                      <div className="grid grid-cols-12 gap-8">
                        <div className="col-span-4 border-r border-border/40 pr-8">
                          <h3 className="text-3xl font-display font-bold text-navy mb-4">
                            {item.title}
                          </h3>
                          <p className="text-muted-foreground">
                            Find your path into the YERH network and access the resources you need
                            to build and grow.
                          </p>
                        </div>
                        <div className="col-span-8">
                          <ul className="grid grid-cols-2 gap-x-12 gap-y-4">
                            {item.links.map((link) => (
                              <li
                                key={link.label}
                                className="border-b-[2px] border-navy/20 last:border-0"
                              >
                                <Link
                                  to={link.href}
                                  onClick={() => setActiveMenu(null)}
                                  className="group/link flex items-center justify-between p-4 rounded-xl hover:bg-slate-100 text-lg font-bold text-navy hover:text-gold transition-colors"
                                >
                                  {link.label}
                                  <div className="size-8 rounded-full bg-navy flex items-center justify-center text-white group-hover/link:bg-gold transition-colors">
                                    <ArrowRight size={16} />
                                  </div>
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </nav>

          <div className="hidden shrink-0 items-center gap-2 lg:flex ml-4">
            {/* Contact dropdown */}
            <div className="relative group/phone cursor-pointer flex items-center h-full mr-1">
              <Link
                to="/contact"
                className="flex items-center justify-center size-11 rounded-full border border-transparent hover:border-gold/30 transition-all text-navy hover:text-gold bg-navy/5 hover:bg-navy/10 overflow-hidden shadow-sm"
                title="Contact Us"
              >
                <Phone className="size-5 stroke-[1.5]" />
              </Link>

              <div className="absolute right-0 top-full mt-2 w-[220px] rounded-xl bg-white shadow-2xl border border-border/50 opacity-0 invisible group-hover/phone:opacity-100 group-hover/phone:visible transition-all duration-300 translate-y-2 group-hover/phone:translate-y-0 z-50 overflow-hidden flex flex-col pt-3 pb-1 px-3">
                <div className="flex items-center justify-around w-full mb-3">
                  <a
                    href="https://wa.me/254768980297"
                    target="_blank"
                    rel="noreferrer"
                    className="flex flex-col items-center gap-1 group/wa"
                    title="WhatsApp"
                  >
                    <div className="p-2.5 rounded-full text-white bg-[#25D366] group-hover/wa:bg-[#1DA851] transition-all">
                      <Phone className="size-5 text-current transition-colors" />
                    </div>
                    <span className="text-[10px] font-bold text-navy uppercase tracking-wider">
                      WhatsApp
                    </span>
                  </a>
                  <a
                    href="mailto:yerhdev@gmail.com"
                    className="flex flex-col items-center gap-1 group/email"
                    title="Email Us"
                  >
                    <div className="p-2.5 rounded-full text-navy bg-navy/5 group-hover/email:bg-gold group-hover/email:text-white transition-all">
                      <Mail className="size-5" />
                    </div>
                    <span className="text-[10px] font-bold text-navy uppercase tracking-wider">
                      Email
                    </span>
                  </a>
                  <a
                    href="sms:+254768980297"
                    className="flex flex-col items-center gap-1 group/sms"
                    title="SMS"
                  >
                    <div className="p-2.5 rounded-full text-navy bg-navy/5 group-hover/sms:bg-blue-500 group-hover/sms:text-white transition-all">
                      <MessageSquare className="size-5" />
                    </div>
                    <span className="text-[10px] font-bold text-navy uppercase tracking-wider">
                      SMS
                    </span>
                  </a>
                </div>
                <div className="h-px bg-border/50 w-full mb-1" />
                <Link
                  to="/contact"
                  className="py-2.5 text-center text-sm font-bold text-navy hover:text-gold transition-colors w-full uppercase tracking-wider"
                >
                  Contact Us
                </Link>
              </div>
            </div>

            {/* User avatar / sign-in */}
            <div className="relative group cursor-pointer flex items-center h-full">
              {user ? (
                <div className="flex items-center justify-center size-11 rounded-full border-[3px] border-gold text-white bg-navy shadow-md transition-all hover:scale-105">
                  <span className="font-display font-bold text-base uppercase text-white">
                    {user.profile.full_name?.charAt(0) || "Y"}
                  </span>
                </div>
              ) : (
                <Link
                  to="/login"
                  className="flex items-center justify-center h-11 px-6 rounded-full border-[3px] border-gold transition-all text-white bg-navy shadow-md hover:scale-105 gap-2"
                >
                  <UserCircle className="size-5" />
                  <span className="whitespace-nowrap font-bold text-sm uppercase tracking-wide text-white">
                    SIGN
                  </span>
                </Link>
              )}

              {/* Hover Dropdown */}
              <div className="absolute right-0 top-full mt-2 w-56 rounded-xl bg-white shadow-2xl border border-border/50 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 translate-y-2 group-hover:translate-y-0 z-50 overflow-hidden">
                {user ? (
                  <div className="flex flex-col">
                    <div className="px-4 py-3 border-b border-border/50 bg-navy/5">
                      <p className="font-bold text-navy truncate text-sm">
                        {user.profile.full_name}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                    </div>
                    <Link
                      to="/dashboard"
                      className="flex items-center gap-2 px-4 py-3 text-sm font-medium text-navy hover:bg-gold hover:text-white transition-colors"
                    >
                      <LayoutDashboard className="size-4" />
                      Dashboard
                    </Link>
                    <button
                      onClick={signOut}
                      className="flex items-center gap-2 px-4 py-3 text-sm font-medium text-red-600 hover:bg-red-50 transition-colors text-left w-full"
                    >
                      <LogOut className="size-4" />
                      Sign Out
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col p-2 gap-1">
                    <Link
                      to="/login"
                      className="flex items-center justify-center gap-2 px-3 py-2.5 text-sm font-medium rounded-lg text-navy hover:bg-navy/5 transition-colors"
                    >
                      Sign In
                    </Link>
                    <Link
                      to="/register"
                      className="flex items-center justify-center gap-2 px-3 py-2.5 text-sm font-bold rounded-lg bg-gold text-white hover:bg-gold/90 transition-colors"
                    >
                      Join Today
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            className="lg:hidden text-navy p-2 rounded-md"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Backdrop for Mega Menu */}
        {activeMenu && (
          <div
            className="fixed inset-0 top-[112px] bg-black/20 backdrop-blur-sm z-[-2]"
            onMouseEnter={() => setActiveMenu(null)}
          />
        )}
      </header>

      {/* Backdrop for Mobile Menu */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Mobile Menu Drawer */}
      <div
        className={`fixed inset-y-0 right-0 z-50 w-[75vw] bg-navy text-white shadow-2xl transition-transform duration-300 ease-in-out lg:hidden overflow-y-auto flex flex-col ${mobileMenuOpen ? "translate-x-0" : "translate-x-full"}`}
      >
        <div className="flex flex-col flex-1 p-4 lg:p-6">
          <div className="flex justify-end mb-6">
            <button onClick={() => setMobileMenuOpen(false)}>
              <X size={28} className="text-white hover:text-gold transition-colors" />
            </button>
          </div>
          <div className="flex flex-col flex-1">
            {NAV_DATA.map((item) => (
              <div key={item.title} className="border-b border-gold/30">
                <button
                  className="flex justify-between items-center w-full py-4 text-left font-display font-bold text-white text-lg hover:text-gold transition-colors"
                  onClick={() => setExpandedMobileMenu(expandedMobileMenu === item.title ? null : item.title)}
                >
                  {item.title}
                  <ChevronDown
                    className={`size-5 text-gold transition-transform duration-300 ${
                      expandedMobileMenu === item.title ? "rotate-180" : ""
                    }`}
                  />
                </button>
                <div
                  className={`overflow-hidden transition-all duration-300 ${
                    expandedMobileMenu === item.title ? "max-h-[500px] pb-4 opacity-100" : "max-h-0 opacity-0"
                  }`}
                >
                  <ul className="flex flex-col gap-3 pl-4 border-l-2 border-gold/50">
                    {item.links.map((link) => (
                      <li key={link.label}>
                        <Link
                          to={link.href}
                          onClick={() => setMobileMenuOpen(false)}
                          className="text-white/80 hover:text-gold font-medium block py-1 transition-colors"
                        >
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
            
            <div className="pt-8">
              <Link to="/register" onClick={() => setMobileMenuOpen(false)}>
                <Button className="w-full bg-gold hover:bg-gold/90 text-navy font-bold h-12 rounded-full shadow-lg">
                  Apply Today
                </Button>
              </Link>
            </div>

            {/* Mobile Contact Icons */}
            <div className="mt-auto pt-10 pb-4">
              <div className="flex items-center justify-around w-full">
                <a
                  href="https://wa.me/254768980297"
                  target="_blank"
                  rel="noreferrer"
                  className="flex flex-col items-center gap-2 group/wa"
                  title="WhatsApp"
                >
                  <div className="p-3 rounded-full text-white bg-[#25D366] group-hover/wa:bg-[#1DA851] transition-all">
                    <Phone className="size-6 text-current transition-colors" />
                  </div>
                  <span className="text-[10px] font-bold text-white uppercase tracking-wider">
                    WhatsApp
                  </span>
                </a>
                <a
                  href="mailto:yerhdev@gmail.com"
                  className="flex flex-col items-center gap-2 group/email"
                  title="Email Us"
                >
                  <div className="p-3 rounded-full text-navy bg-gold group-hover/email:bg-gold/80 transition-all">
                    <Mail className="size-6 text-current transition-colors" />
                  </div>
                  <span className="text-[10px] font-bold text-white uppercase tracking-wider">
                    Email
                  </span>
                </a>
                <a
                  href="sms:+254768980297"
                  className="flex flex-col items-center gap-2 group/sms"
                  title="SMS"
                >
                  <div className="p-3 rounded-full text-white bg-blue-500 group-hover/sms:bg-blue-600 transition-all">
                    <MessageSquare className="size-6 text-current transition-colors" />
                  </div>
                  <span className="text-[10px] font-bold text-white uppercase tracking-wider">
                    SMS
                  </span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
