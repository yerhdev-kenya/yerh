import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/client";
import { Link, useLocation } from "react-router-dom";

function useHasNewOpportunities() {
  const { data } = useQuery({
    queryKey: ["has_new_opportunities"],
    queryFn: async () => {
      const threeDaysAgo = new Date();
      threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
      const { data, error } = await supabase
        .from("public_opportunities" as any)
        .select("id")
        .gte("published_at", threeDaysAgo.toISOString())
        .limit(1);
      if (error) return false;
      return (data?.length ?? 0) > 0;
    },
  });
  return data ?? false;
}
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
      { label: "Opportunities", href: "/opportunities" },
      { label: "Contact", href: "/contact" },
    ],
  },
];

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [expandedMobileMenu, setExpandedMobileMenu] = useState<string | null>(null);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const { user, signOut } = useAuth();
  const { contact, socials } = useSiteContact();
  const hasNewEvents = useHasNewEvents();
  const hasNewOpportunities = useHasNewOpportunities();
  const location = useLocation();

  // Feature flag for Opportunities navigation rollout
  const opportunities_nav = true;

  // Build the Resources dropdown dynamically based on the flag
  const originalResources = NAV_DATA.find((entry) => entry.title === "Resources")!;
  const dynamicResources = opportunities_nav
    ? {
        ...originalResources,
        links: [
          { label: "All resources", href: "/resources" },
          { label: "Community", href: "/community" },
          ...originalResources.links,
        ],
      }
    : originalResources;

  const orderedTopNav = [
    { kind: "dropdown" as const, item: NAV_DATA.find((entry) => entry.title === "About Us")! },
    { kind: "link" as const, label: "Events", href: "/events" },

    ...(opportunities_nav
      ? [
          {
            kind: "link" as const,
            label: "Opportunities",
            href: "/opportunities",
            isNew: hasNewOpportunities,
          },
        ]
      : []),

    ...(!opportunities_nav
      ? [{ kind: "link" as const, label: "Community", href: "/community" }]
      : []),

    ...(opportunities_nav ? [{ kind: "dropdown" as const, item: dynamicResources }] : []),

    { kind: "link" as const, label: "Marketplace", href: "/marketplace" },
    ...NAV_DATA.filter(
      (entry) => entry.title !== "About Us" && (!opportunities_nav || entry.title !== "Resources"),
    ).map((item) => ({
      kind: "dropdown" as const,
      item,
    })),
  ];

  const handleMobileSignOut = async () => {
    setMobileMenuOpen(false);
    await signOut();
  };

  // Close menu on route navigation
  useEffect(() => {
    setMobileMenuOpen(false);
    setExpandedMobileMenu(null);
  }, [location.pathname]);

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

      <header className="sticky top-0 z-[60] bg-slate-100 border-b border-border/40 shadow-sm w-full max-w-[100vw]">
        <div className="mx-auto flex h-20 w-full max-w-[1440px] items-center justify-between px-2 lg:px-6">
          <div className="flex shrink-0 mr-2 lg:mr-4">
            <Link to="/" className="group inline-block" onClick={() => setActiveMenu(null)}>
              <Logo size={40} />
            </Link>
          </div>

          {/* Desktop Nav - Techstars Style */}
          <nav className="hidden lg:flex flex-1 items-center justify-center h-full overflow-hidden">
            <ul className="flex items-stretch h-full gap-1 lg:gap-2 xl:gap-4">
              {orderedTopNav.map((entry) => {
                if (entry.kind === "link") {
                  return (
                    <li
                      key={entry.label}
                      className="relative flex items-center h-full px-3 cursor-pointer group"
                    >
                      <Link
                        to={entry.href}
                        className="text-base font-bold text-navy hover:text-navy/80 transition-colors whitespace-nowrap flex flex-col items-center justify-center h-full relative"
                      >
                        {entry.isNew && (
                          <div className="relative flex items-center justify-center mb-0.5">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-sm bg-gold opacity-60"></span>
                            <span className="relative inline-flex bg-gold text-navy text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-sm leading-none shadow-sm">
                              New
                            </span>
                          </div>
                        )}
                        <span>{entry.label}</span>
                      </Link>
                      <div className="absolute bottom-0 left-0 w-full h-0.5 bg-gold transition-transform origin-left scale-x-0 group-hover:scale-x-100" />
                    </li>
                  );
                }

                const item = entry.item;
                return (
                  <li
                    key={item.title}
                    className="relative flex items-center h-full px-3 cursor-pointer group"
                    onMouseEnter={() => setActiveMenu(item.title)}
                    onMouseLeave={() => setActiveMenu(null)}
                  >
                    <span
                      className={`text-base font-bold transition-colors whitespace-nowrap ${activeMenu === item.title ? "text-gold" : "text-navy hover:text-navy/80"}`}
                    >
                      {item.title}
                    </span>

                    <div
                      className={`absolute bottom-0 left-0 w-full h-0.5 bg-gold transition-transform origin-left ${activeMenu === item.title ? "scale-x-100" : "scale-x-0"}`}
                    />

                    <div
                      className={`fixed left-0 top-32 w-full bg-slate-100 border-b border-border/40 shadow-xl transition-all duration-300 ease-in-out z-[70] ${activeMenu === item.title ? "opacity-100 visible translate-y-0" : "opacity-0 invisible -translate-y-2"}`}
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
                                  className="border-b-2 border-navy/20 last:border-0"
                                >
                                  <Link
                                    to={link.href}
                                    onClick={() => setActiveMenu(null)}
                                    className="group/link flex items-center justify-between p-4 rounded-xl hover:bg-slate-100 text-lg font-bold text-navy hover:text-gold transition-colors"
                                  >
                                    {link.label}
                                    <div className="size-8 rounded-none bg-navy flex items-center justify-center text-white group-hover/link:bg-gold transition-colors">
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
                );
              })}
            </ul>
          </nav>

          <div className="hidden shrink-0 items-center gap-2 lg:flex ml-4">
            {/* Contact dropdown */}
            <div className="relative group/phone cursor-pointer flex items-center h-full mr-1">
              <Link
                to="/contact"
                className="flex items-center justify-center size-11 rounded-none transition-all text-navy hover:text-gold bg-navy/5 hover:bg-navy/10 overflow-hidden shadow-sm"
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
                    <div className="p-2.5 rounded-none text-white bg-[#25D366] group-hover/wa:bg-[#1DA851] transition-all">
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
                    <div className="p-2.5 rounded-none text-navy bg-navy/5 group-hover/email:bg-gold group-hover/email:text-white transition-all">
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
                    <div className="p-2.5 rounded-none text-navy bg-navy/5 group-hover/sms:bg-blue-500 group-hover/sms:text-white transition-all">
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
            <div className="relative flex items-center h-full">
              {user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger className="outline-none">
                    <div className="flex items-center justify-center size-11 rounded-none text-white bg-navy shadow-md transition-all hover:scale-105 overflow-hidden">
                      {user.profile.profile_photo_url ? (
                        <img
                          src={user.profile.profile_photo_url}
                          alt="Avatar"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="font-display font-bold text-base uppercase text-white">
                          {user.profile.full_name?.charAt(0) || "Y"}
                        </span>
                      )}
                    </div>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56 mt-2 z-50">
                    <div className="px-2 py-1.5 border-b border-border/50 bg-navy/5 mb-1">
                      <p className="font-bold text-navy truncate text-sm">
                        {user.profile.full_name}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                    </div>
                    <DropdownMenuItem asChild>
                      <Link
                        to={user.hasDashboard ? ROLE_HOME[user.role] : "/apply"}
                        className="flex items-center gap-2 cursor-pointer"
                      >
                        <LayoutDashboard className="size-4" />
                        {user.hasDashboard ? "Dashboard" : "Apply for access"}
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/profile" className="flex items-center gap-2 cursor-pointer">
                        <UserCircle className="size-4" />
                        My Profile
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={signOut}
                      className="flex items-center gap-2 text-rose-600 cursor-pointer focus:text-rose-700"
                    >
                      <LogOut className="size-4" />
                      Sign Out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Link
                  to="/login"
                  className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-none bg-navy text-white shadow-md transition-all hover:scale-[1.02] whitespace-nowrap"
                >
                  <UserCircle className="size-4 shrink-0" />
                  <span className="font-bold text-[11px] uppercase tracking-[0.14em] leading-none text-white">
                    Sign in
                  </span>
                </Link>
              )}
            </div>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            className="lg:hidden inline-flex shrink-0 items-center justify-center size-11 rounded-none bg-white/90 text-navy shadow-sm transition-colors hover:bg-white"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Backdrop for Mega Menu */}
        {activeMenu && (
          <div
            className="fixed inset-0 top-32 bg-black/20 backdrop-blur-sm z-[65]"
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
                  <div className="grid size-12 shrink-0 place-items-center rounded-none border-[3px] border-gold bg-navy shadow-md overflow-hidden">
                    {user.profile.profile_photo_url ? (
                      <img
                        src={user.profile.profile_photo_url}
                        alt="Avatar"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="font-display text-lg font-bold uppercase text-white">
                        {user.profile.full_name?.charAt(0) || "Y"}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display font-bold text-white">
                      {user.profile.full_name}
                    </p>
                    <p className="truncate text-xs text-white/60">{user.email}</p>
                  </div>
                </div>

                <span className="mt-3 inline-block rounded-none bg-gold/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-gold">
                  {ROLE_LABEL[user.role]}
                </span>

                <div className="mt-4 flex flex-col gap-2">
                  <Link
                    to={user.hasDashboard ? ROLE_HOME[user.role] : "/apply"}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-center gap-2 rounded-none bg-gold py-2.5 text-sm font-bold text-navy transition-colors hover:bg-gold/90"
                  >
                    <LayoutDashboard className="size-4" />
                    {user.hasDashboard ? "My Dashboard" : "Apply for access"}
                  </Link>

                  <div className="flex gap-2">
                    <Link
                      to="/profile"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-none border border-white/25 py-2.5 text-sm font-bold text-white transition-colors hover:border-gold hover:text-gold"
                    >
                      <UserCircle className="size-4" />
                      Profile
                    </Link>
                    <button
                      onClick={handleMobileSignOut}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-none border border-red-400/40 py-2.5 text-sm font-bold text-red-300 transition-colors hover:bg-red-500/15 hover:text-red-200"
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
                  className="flex items-center justify-center gap-2 rounded-none border border-white/25 py-2.5 text-sm font-bold text-white transition-colors hover:border-gold hover:text-gold"
                >
                  <UserCircle className="size-4" />
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center rounded-none bg-gold py-2.5 text-sm font-bold text-navy transition-colors hover:bg-gold/90"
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
            {opportunities_nav && (
              <div className="border-b border-gold/30">
                <Link
                  to="/opportunities"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 py-4 font-display text-lg font-bold text-white transition-colors hover:text-gold"
                >
                  Opportunities
                  {hasNewOpportunities && (
                    <span className="relative flex items-center justify-center">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-sm bg-gold opacity-60"></span>
                      <span className="relative inline-flex rounded-md bg-gold px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-navy">
                        New
                      </span>
                    </span>
                  )}
                </Link>
              </div>
            )}
            {!opportunities_nav && (
              <div className="border-b border-gold/30">
                <Link
                  to="/community"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-4 font-display text-lg font-bold text-white transition-colors hover:text-gold"
                >
                  Community
                </Link>
              </div>
            )}
            <div className="border-b border-gold/30">
              <Link
                to="/marketplace"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-4 font-display text-lg font-bold text-white transition-colors hover:text-gold"
              >
                Marketplace
              </Link>
            </div>
            {orderedTopNav
              .filter((entry) => entry.kind === "dropdown")
              .map((entry: any) => {
                const item = entry.item;
                return (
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
                        {item.links.map((link: any) => (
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
                );
              })}

            <div className="pt-8">
              <Link to="/apply" onClick={() => setMobileMenuOpen(false)}>
                <Button className="w-full bg-gold hover:bg-gold/90 text-navy font-bold h-12 rounded-none shadow-lg">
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
                  <div className="p-3 rounded-none text-white bg-[#25D366] group-hover/wa:bg-[#1DA851] transition-all">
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
                  <div className="p-3 rounded-none text-navy bg-gold group-hover/email:bg-gold/80 transition-all">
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
                  <div className="p-3 rounded-none text-white bg-blue-500 group-hover/sms:bg-blue-600 transition-all">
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
