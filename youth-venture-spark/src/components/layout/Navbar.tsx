import { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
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
import { ROLE_HOME, ROLE_LABEL } from "@/config/roles";
import { useSiteContact } from "@/hooks/useSiteContent";
import { useHasNewEvents } from "@/hooks/useEvents";
import { whatsappUrl } from "@/config/site-contact";

const NAV_DATA = [
  {
    title: "Join Us",
    links: [
      { label: "Accelerators", href: "/accelerators" },
      { label: "Pre-Accelerator", href: "/pre-accelerator" },
      { label: "Events", href: "/events" },
      { label: "Apply", href: "/apply" },
    ],
  },
  {
    title: "I Am...",
    links: [
      { label: "a Founder", href: "/apply/founder" },
      { label: "a Mentor", href: "/apply/mentor" },
      { label: "a Partner", href: "/apply/partner" },
      { label: "an Investor", href: "/apply/investor" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Help & FAQs", href: "/help" },
      { label: "Blog", href: "/blog" },
      { label: "Education", href: "/education" },
      { label: "Newsletter", href: "/newsletter" },
      { label: "Showcase", href: "/showcase" },
    ],
  },
  {
    title: "About Us",
    links: [
      { label: "Our Story", href: "/about" },
      { label: "How it works", href: "/how-it-works" },
      { label: "Opportunities", href: "/hub-opportunities" },
      { label: "Contact", href: "/contact" },
    ],
  },
];

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [expandedMobileMenu, setExpandedMobileMenu] = useState<string | null>(null);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const { user, signOut } = useAuth();
  const { contact, socials } = useSiteContact();
  const hasNewEvents = useHasNewEvents();
  const location = useLocation();

  const handleMobileSignOut = async () => {
    setMobileMenuOpen(false);
    await signOut();
  };

  // Close menu and dropdown on route navigation
  useEffect(() => {
    setMobileMenuOpen(false);
    setExpandedMobileMenu(null);
    setUserMenuOpen(false);
    setActiveMenu(null);
  }, [location.pathname]);

  // Click outside to close user dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Lock body scroll when mobile menu is open to prevent background scrolling
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
      document.body.style.overflowX = "hidden";
      document.documentElement.style.overflowX = "hidden";
    } else {
      document.body.style.overflow = "";
      document.body.style.overflowX = "";
      document.documentElement.style.overflowX = "";
    }
    return () => {
      document.body.style.overflow = "";
      document.body.style.overflowX = "";
      document.documentElement.style.overflowX = "";
    };
  }, [mobileMenuOpen]);

  // Close dropdown on scroll
  useEffect(() => {
    const handleScroll = () => {
      setActiveMenu(null);
      setUserMenuOpen(false);
    };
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
          href={socials.linkedin}
          target="_blank"
          rel="noreferrer"
          className="hover:text-gold transition-colors"
        >
          <Linkedin size={20} />
        </a>
        <a
          href={whatsappUrl(contact.whatsapp)}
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
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21" />
            <path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1" />
          </svg>
        </a>
        <a
          href={socials.instagram}
          target="_blank"
          rel="noreferrer"
          className="hover:text-gold transition-colors"
        >
          <Instagram size={20} />
        </a>
        <a
          href={socials.facebook}
          target="_blank"
          rel="noreferrer"
          className="hover:text-gold transition-colors"
        >
          <Facebook size={20} />
        </a>
      </div>

      <header className="sticky top-0 z-[100] bg-slate-100 border-b border-border/40 shadow-sm max-w-full">
        <div className="mx-auto flex h-20 w-full max-w-360 items-center justify-between px-4 lg:px-8">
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
                  {hasNewEvents && (
                    <span className="ml-1 px-1.5 py-0.5 bg-gold text-navy text-[10px] font-bold rounded-md animate-pulse uppercase tracking-wider shadow-sm">
                      New!
                    </span>
                  )}
                </Link>
                <div className="absolute bottom-0 left-0 w-full h-0.5 bg-gold transition-transform origin-left scale-x-0 group-hover:scale-x-100" />
              </li>

              <li className="relative flex items-center h-full px-3 cursor-pointer group">
                <Link
                  to="/community"
                  className="text-base font-bold text-navy hover:text-navy/80 transition-colors"
                >
                  Community
                </Link>
                <div className="absolute bottom-0 left-0 w-full h-0.5 bg-gold transition-transform origin-left scale-x-0 group-hover:scale-x-100" />
              </li>
              
              <li className="relative flex items-center h-full px-3 cursor-pointer group">
                <Link
                  to="/marketplace"
                  className="text-base font-bold text-navy hover:text-navy/80 transition-colors"
                >
                  Marketplace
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
                    className={`fixed left-0 top-32 w-full bg-slate-100 border-b border-border/40 shadow-xl transition-all duration-300 ease-in-out ${activeMenu === item.title ? "opacity-100 visible translate-y-0" : "opacity-0 invisible -translate-y-2"}`}
                    style={{ zIndex: -1 }}
                  >
                    <div className="mx-auto max-w-360 px-8 py-12">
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
                                className="border-b-2 border-navy/20 last:border-0"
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

              <div className="absolute right-0 top-full mt-2 w-55 rounded-xl bg-white shadow-2xl border border-border/50 opacity-0 invisible group-hover/phone:opacity-100 group-hover/phone:visible transition-all duration-300 translate-y-2 group-hover/phone:translate-y-0 z-50 overflow-hidden flex flex-col pt-3 pb-1 px-3">
                <div className="flex items-center justify-around w-full mb-3">
                  <a
                    href={whatsappUrl(contact.whatsapp)}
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
                    href={`mailto:${contact.email}`}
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
                    href={`sms:${contact.sms}`}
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
            <div
              ref={userMenuRef}
              className="relative flex items-center h-full"
              onMouseEnter={() => {
                if (user) setUserMenuOpen(true);
              }}
              onMouseLeave={() => {
                setUserMenuOpen(false);
              }}
            >
              {user ? (
                <button
                  type="button"
                  onClick={() => setUserMenuOpen((prev) => !prev)}
                  className="flex items-center justify-center size-11 rounded-full border-[3px] border-gold text-white bg-navy shadow-md transition-all hover:scale-105 cursor-pointer focus:outline-none focus:ring-2 focus:ring-gold"
                  aria-label="Toggle user menu"
                  aria-expanded={userMenuOpen}
                >
                  <span className="font-display font-bold text-base uppercase text-white">
                    {user.profile.full_name?.charAt(0) || user.email?.charAt(0) || "Y"}
                  </span>
                </button>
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

              {/* User Dropdown Card */}
              {userMenuOpen && user && (
                <div className="absolute right-0 top-full mt-2 w-80 rounded-2xl border border-gold/30 bg-navy p-5 text-white shadow-2xl z-[110] overflow-hidden animate-in fade-in-0 zoom-in-95 duration-150">
                  <div className="flex items-center gap-3">
                    <div className="grid size-12 shrink-0 place-items-center rounded-full border-[3px] border-gold bg-navy shadow-md">
                      <span className="font-display text-lg font-bold uppercase text-white">
                        {user.profile.full_name?.charAt(0) || user.email?.charAt(0) || "Y"}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-display font-bold text-white text-base">
                        {user.profile.full_name || "User"}
                      </p>
                      <p className="truncate text-xs text-white/60">{user.email}</p>
                    </div>
                  </div>

                  <span className="mt-3 inline-block rounded-full bg-gold/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-gold">
                    {ROLE_LABEL[user.role]}
                  </span>

                  <div className="mt-4 flex flex-col gap-2.5">
                    <Link
                      to={user.hasDashboard ? ROLE_HOME[user.role] : "/apply"}
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center justify-center gap-2 rounded-full bg-gold py-2.5 text-sm font-bold text-navy transition-colors hover:bg-gold/90 shadow-sm"
                    >
                      <LayoutDashboard className="size-4" />
                      {user.hasDashboard ? "My Dashboard" : "Apply for access"}
                    </Link>

                    <div className="flex gap-2">
                      <Link
                        to="/profile"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex flex-1 items-center justify-center gap-1.5 rounded-full border border-white/25 py-2 text-sm font-bold text-white transition-colors hover:border-gold hover:text-gold"
                      >
                        <UserCircle className="size-4" />
                        Profile
                      </Link>
                      <button
                        type="button"
                        onClick={async () => {
                          setUserMenuOpen(false);
                          await signOut();
                        }}
                        className="flex flex-1 items-center justify-center gap-1.5 rounded-full border border-red-400/40 py-2 text-sm font-bold text-red-300 transition-colors hover:bg-red-500/15 hover:text-red-200 cursor-pointer"
                      >
                        <LogOut className="size-4" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                </div>
              )}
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
            className="fixed inset-0 top-32 bg-black/20 backdrop-blur-sm z-[-2]"
            onMouseEnter={() => setActiveMenu(null)}
          />
        )}
      </header>

      {/* Backdrop for Mobile Menu */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-y-0 left-0 bg-black/50 z-[105] lg:hidden"
          style={{ width: "100dvw" }}
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Mobile Menu Drawer */}
      <div
        className={`fixed inset-y-0 right-0 z-[110] w-[80vw] max-w-sm bg-navy text-white shadow-2xl transition-transform duration-300 ease-in-out lg:hidden overflow-y-auto overflow-x-hidden flex flex-col will-change-transform ${
          mobileMenuOpen
            ? "translate-x-0 pointer-events-auto visible"
            : "translate-x-full pointer-events-none invisible"
        }`}
      >
        <div className="flex flex-col flex-1 p-4 lg:p-6">
          <div className="flex justify-end mb-4">
            <button onClick={() => setMobileMenuOpen(false)}>
              <X size={28} className="text-white hover:text-gold transition-colors" />
            </button>
          </div>

          {/* Account. Identity sits at the top of the drawer so a signed-in
              user reaches their own dashboard without going through the nav —
              the mobile drawer previously had no account controls at all. */}
          <div className="mb-6 rounded-2xl border border-gold/30 bg-white/5 p-4">
            {user ? (
              <>
                <div className="flex items-center gap-3">
                  <div className="grid size-12 shrink-0 place-items-center rounded-full border-[3px] border-gold bg-navy shadow-md">
                    <span className="font-display text-lg font-bold uppercase text-white">
                      {user.profile.full_name?.charAt(0) || "Y"}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display font-bold text-white">
                      {user.profile.full_name}
                    </p>
                    <p className="truncate text-xs text-white/60">{user.email}</p>
                  </div>
                </div>

                <span className="mt-3 inline-block rounded-full bg-gold/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-gold">
                  {ROLE_LABEL[user.role]}
                </span>

                <div className="mt-4 flex flex-col gap-2">
                  <Link
                    to={user.hasDashboard ? ROLE_HOME[user.role] : "/apply"}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-center gap-2 rounded-full bg-gold py-2.5 text-sm font-bold text-navy transition-colors hover:bg-gold/90"
                  >
                    <LayoutDashboard className="size-4" />
                    {user.hasDashboard ? "My Dashboard" : "Apply for access"}
                  </Link>

                  <div className="flex gap-2">
                    <Link
                      to="/profile"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-full border border-white/25 py-2.5 text-sm font-bold text-white transition-colors hover:border-gold hover:text-gold"
                    >
                      <UserCircle className="size-4" />
                      Profile
                    </Link>
                    <button
                      onClick={handleMobileSignOut}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-full border border-red-400/40 py-2.5 text-sm font-bold text-red-300 transition-colors hover:bg-red-500/15 hover:text-red-200"
                    >
                      <LogOut className="size-4" />
                      Sign Out
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex flex-col gap-2">
                <p className="mb-1 text-sm text-white/70">
                  Sign in to reach your dashboard and track your applications.
                </p>
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-2 rounded-full border border-white/25 py-2.5 text-sm font-bold text-white transition-colors hover:border-gold hover:text-gold"
                >
                  <UserCircle className="size-4" />
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center rounded-full bg-gold py-2.5 text-sm font-bold text-navy transition-colors hover:bg-gold/90"
                >
                  Join Today
                </Link>
              </div>
            )}
          </div>
          <div className="flex flex-col flex-1">
            <div className="border-b border-gold/30">
              <Link
                to="/events"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 py-4 font-display text-lg font-bold text-white transition-colors hover:text-gold"
              >
                Events
                {hasNewEvents && (
                  <span className="rounded-md bg-gold px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-navy">
                    New!
                  </span>
                )}
              </Link>
            </div>
            <div className="border-b border-gold/30">
              <Link
                to="/community"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-4 font-display text-lg font-bold text-white transition-colors hover:text-gold"
              >
                Community
              </Link>
            </div>
            <div className="border-b border-gold/30">
              <Link
                to="/marketplace"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-4 font-display text-lg font-bold text-white transition-colors hover:text-gold"
              >
                Marketplace
              </Link>
            </div>
            {NAV_DATA.map((item) => (
              <div key={item.title} className="border-b border-gold/30">
                <button
                  className="flex justify-between items-center w-full py-4 text-left font-display font-bold text-white text-lg hover:text-gold transition-colors"
                  onClick={() =>
                    setExpandedMobileMenu(expandedMobileMenu === item.title ? null : item.title)
                  }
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
                    expandedMobileMenu === item.title
                      ? "max-h-125 pb-4 opacity-100"
                      : "max-h-0 opacity-0"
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
              <Link to="/apply" onClick={() => setMobileMenuOpen(false)}>
                <Button className="w-full bg-gold hover:bg-gold/90 text-navy font-bold h-12 rounded-full shadow-lg">
                  Apply Today
                </Button>
              </Link>
            </div>

            {/* Mobile Contact Icons */}
            <div className="mt-auto pt-10 pb-4">
              <div className="flex items-center justify-around w-full">
                <a
                  href={whatsappUrl(contact.whatsapp)}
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
                  href={`mailto:${contact.email}`}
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
                  href={`sms:${contact.sms}`}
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





