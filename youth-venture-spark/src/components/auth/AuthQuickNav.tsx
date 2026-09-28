import { useState } from "react";
import { Link } from "react-router-dom";
import { Home, Users, Briefcase, LifeBuoy, Info, Mail, Menu, X } from "lucide-react";
import { Logo } from "@/components/yerh/Logo";

/** Shared by the desktop rail and the mobile strip on the auth screen. */
// eslint-disable-next-line react-refresh/only-export-components -- co-located with the two components that consume it
export const AUTH_NAV_LINKS = [
  { to: "/", icon: Home, label: "Home" },
  { to: "/community", icon: Users, label: "Community" },
  { to: "/hub-opportunities", icon: Briefcase, label: "Opportunities" },
  { to: "/help", icon: LifeBuoy, label: "Help" },
  { to: "/about", icon: Info, label: "About Us" },
  { to: "/contact", icon: Mail, label: "Contact" },
];

export function AuthQuickNav() {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`hidden lg:flex flex-col gap-3 py-6 px-3 bg-white/50 backdrop-blur-md rounded-4xl shadow-sm shrink-0 border border-white transition-all duration-300 ease-in-out ${isHovered ? "w-48 items-start px-5" : "w-18 items-center"}`}
    >
      {AUTH_NAV_LINKS.map(({ to, icon: Icon, label }) => (
        <Link
          key={to}
          to={to}
          title={!isHovered ? label : undefined}
          className={`flex items-center p-2.5 bg-white text-muted-foreground hover:text-navy hover:shadow-md rounded-xl transition-all shadow-sm w-full overflow-hidden ${isHovered ? "justify-start" : "justify-center"}`}
        >
          <Icon className="size-4.5 shrink-0" />
          <span
            className={`text-sm font-medium whitespace-nowrap transition-all duration-300 overflow-hidden ${isHovered ? "max-w-30 opacity-100 ml-3" : "max-w-0 opacity-0 ml-0"}`}
          >
            {label}
          </span>
        </Link>
      ))}
    </div>
  );
}

/** Mobile counterpart to the desktop rail, with destinations in an expandable menu. */
export function AuthMobileNav({ className = "" }: { className?: string }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav aria-label="Site navigation" className={`w-full lg:hidden ${className}`}>
      <div className="flex items-center justify-between px-1">
        <Link to="/" className="text-navy hover:scale-105 transition-transform">
          <Logo size={36} withWordmark={true} />
        </Link>
        <button
          type="button"
          onClick={() => setIsOpen((open) => !open)}
          aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={isOpen}
          aria-controls="auth-mobile-navigation-links"
          className="inline-flex size-11 items-center justify-center rounded-full border border-white bg-white/80 text-navy shadow-sm backdrop-blur-md transition-colors hover:bg-white"
        >
          {isOpen ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>
      {isOpen && (
        <div
          id="auth-mobile-navigation-links"
          className="mt-2 grid grid-cols-2 gap-2 rounded-2xl border border-white/80 bg-white/90 p-3 shadow-lg backdrop-blur-md"
        >
          {AUTH_NAV_LINKS.map(({ to, icon: Icon, label }) => (
            <Link
              key={to}
              to={to}
              onClick={() => setIsOpen(false)}
              className="flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-medium text-navy transition-colors hover:bg-slate-100"
            >
              <Icon className="size-4 shrink-0 text-muted-foreground" />
              <span>{label}</span>
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
}
