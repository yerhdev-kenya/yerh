import { useState } from "react";
import { Link } from "react-router-dom";
import { Home, Users, Briefcase, LifeBuoy, Info, Mail } from "lucide-react";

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
      className={`hidden lg:flex flex-col gap-3 py-6 px-3 bg-white/50 backdrop-blur-md rounded-[2rem] shadow-sm shrink-0 border border-white transition-all duration-300 ease-in-out ${isHovered ? "w-48 items-start px-5" : "w-[72px] items-center"}`}
    >
      {AUTH_NAV_LINKS.map(({ to, icon: Icon, label }) => (
        <Link
          key={to}
          to={to}
          title={!isHovered ? label : undefined}
          className={`flex items-center p-2.5 bg-white text-muted-foreground hover:text-navy hover:shadow-md rounded-xl transition-all shadow-sm w-full overflow-hidden ${isHovered ? "justify-start" : "justify-center"}`}
        >
          <Icon className="size-[18px] shrink-0" />
          <span
            className={`text-sm font-medium whitespace-nowrap transition-all duration-300 overflow-hidden ${isHovered ? "max-w-[120px] opacity-100 ml-3" : "max-w-0 opacity-0 ml-0"}`}
          >
            {label}
          </span>
        </Link>
      ))}
    </div>
  );
}

/**
 * Mobile counterpart to the desktop rail: a compact, thumb-reachable strip of
 * icon + label chips that scrolls horizontally so all six destinations stay
 * reachable without crowding the viewport.
 */
export function AuthMobileNav({ className = "" }: { className?: string }) {
  return (
    <nav aria-label="Site navigation" className={`w-full lg:hidden ${className}`}>
      <div className="flex gap-2 overflow-x-auto px-1 py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {AUTH_NAV_LINKS.map(({ to, icon: Icon, label }) => (
          <Link
            key={to}
            to={to}
            className="flex shrink-0 items-center gap-1.5 rounded-full border border-white bg-white/70 px-3.5 py-2 text-xs font-medium text-navy shadow-sm backdrop-blur-md transition-all active:scale-95 hover:bg-white hover:shadow-md"
          >
            <Icon className="size-4 shrink-0 text-muted-foreground" />
            <span className="whitespace-nowrap">{label}</span>
          </Link>
        ))}
      </div>
    </nav>
  );
}
