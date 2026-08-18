import { useState } from "react";
import { Link } from "react-router-dom";
import { Home, BookOpen, Briefcase, Info, Mail } from "lucide-react";

const AUTH_NAV_LINKS = [
  { to: "/", icon: Home, label: "Home" },
  { to: "/curriculum", icon: BookOpen, label: "Courses" },
  { to: "/hub-opportunities", icon: Briefcase, label: "Opportunities" },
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
