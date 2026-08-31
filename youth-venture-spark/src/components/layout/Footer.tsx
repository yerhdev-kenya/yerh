import { Link } from "react-router-dom";
import { Logo } from "@/components/yerh/Logo";
import { Phone, Mail, Linkedin, ArrowRight, Instagram, Facebook } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSiteContact } from "@/hooks/useSiteContent";
import { whatsappUrl } from "@/config/site-contact";

export function Footer() {
  const { contact, socials } = useSiteContact();

  return (
    <footer className="bg-navy text-navy-foreground border-t border-border/10">
      {/* Topmost Social Bar inside Footer */}
      <div className="border-b-[3px] border-white/40 bg-black/20">
        <div className="mx-auto flex h-20 max-w-[1440px] items-center justify-end gap-8 px-4 lg:px-8 text-white/70">
          <span className="text-base uppercase tracking-widest font-bold hidden sm:block">
            Connect with us
          </span>
          <a
            href={socials.linkedin}
            target="_blank"
            rel="noreferrer"
            className="text-gold hover:text-white hover:scale-125 transition-transform duration-300"
          >
            <Linkedin size={26} />
          </a>
          <a
            href={whatsappUrl(contact.whatsapp)}
            target="_blank"
            rel="noreferrer"
            className="text-gold hover:text-[#25D366] hover:scale-125 transition-all duration-300"
            title="WhatsApp"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width={26}
              height={26}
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
            className="text-gold hover:text-white hover:scale-125 transition-transform duration-300"
          >
            <Instagram size={26} />
          </a>
          <a
            href={socials.facebook}
            target="_blank"
            rel="noreferrer"
            className="text-gold hover:text-white hover:scale-125 transition-transform duration-300"
          >
            <Facebook size={26} />
          </a>
        </div>
      </div>

      <div className="mx-auto grid max-w-[1440px] gap-12 px-4 py-16 md:grid-cols-12 lg:px-8">
        {/* Brand & Newsletter Section */}
        <div className="md:col-span-5 lg:col-span-4 flex flex-col justify-between">
          <div>
            <Link
              to="/"
              className="group inline-block mb-6 hover:scale-105 transition-transform duration-300"
            >
              <Logo size={50} light />
            </Link>
            <p className="mt-4 text-lg text-navy-foreground/70 leading-relaxed pr-4 font-medium max-w-sm">
              Idea to business. A digital hub connecting innovators with critical resources and
              mentorship in Africa.
            </p>
          </div>

          <div className="mt-10" id="newsletter">
            <Link to="/newsletter" className="inline-block group mb-4">
              <h4 className="text-lg font-bold text-white uppercase tracking-wider group-hover:text-gold transition-colors">
                NewsLetter
              </h4>
            </Link>
            <div className="flex w-full max-w-sm items-center space-x-2">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex h-11 w-full rounded-md border border-white/20 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-gold focus:border-transparent transition-all"
              />
              <Button className="h-11 px-6 bg-gold hover:bg-gold/90 text-navy font-bold rounded-md">
                Subscribe
              </Button>
            </div>
          </div>
        </div>

        {/* Links Grid */}
        <div className="md:col-span-7 lg:col-span-8 grid grid-cols-2 md:grid-cols-3 gap-8">
          <div>
            <h4 className="mb-6 text-lg font-bold text-gold uppercase tracking-wider">Join Us</h4>
            <ul className="space-y-4 text-lg font-medium text-navy-foreground/75">
              <li>
                <Link
                  to="/register"
                  className="inline-block hover:text-gold hover:translate-x-2 transition-all duration-300"
                >
                  Accelerators
                </Link>
              </li>
              <li>
                <Link
                  to="/register"
                  className="inline-block hover:text-gold hover:translate-x-2 transition-all duration-300"
                >
                  Mentorship
                </Link>
              </li>
              <li>
                <Link
                  to="/events"
                  className="inline-block hover:text-gold hover:translate-x-2 transition-all duration-300"
                >
                  Events
                </Link>
              </li>
              <li>
                <Link
                  to="/register"
                  className="inline-block hover:text-gold hover:translate-x-2 font-bold text-white transition-all duration-300"
                >
                  Apply Today
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-6 text-lg font-bold text-gold uppercase tracking-wider">Resources</h4>
            <ul className="space-y-4 text-lg font-medium text-navy-foreground/75">
              <li>
                <Link
                  to="/contact"
                  className="inline-block hover:text-gold hover:translate-x-2 transition-all duration-300"
                >
                  Help Center
                </Link>
              </li>
              <li>
                <Link
                  to="/blog"
                  className="inline-block hover:text-gold hover:translate-x-2 transition-all duration-300"
                >
                  Blog
                </Link>
              </li>
              <li>
                <Link
                  to="/education"
                  className="inline-block hover:text-gold hover:translate-x-2 transition-all duration-300"
                >
                  Education
                </Link>
              </li>
              <li>
                <Link
                  to="/about"
                  className="inline-block hover:text-gold hover:translate-x-2 transition-all duration-300"
                >
                  Our Story
                </Link>
              </li>
            </ul>
          </div>

          <div className="col-span-2 md:col-span-1">
            <Link
              to="/contact"
              className="inline-block group mb-6 hover:translate-x-2 transition-all duration-300"
            >
              <h4 className="text-lg font-bold text-gold uppercase tracking-wider group-hover:text-white transition-colors flex items-center gap-2">
                Get in touch
                <ArrowRight className="size-5 opacity-0 -translate-x-4 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300" />
              </h4>
            </Link>

            <a
              href={`mailto:${contact.email}`}
              className="inline-flex text-lg font-medium text-navy-foreground/75 mb-3 hover:text-gold hover:translate-x-2 transition-all duration-300 items-center gap-2"
            >
              <Mail size={20} /> yerhdev@gmail.com
            </a>
            <br />
            <a
              href={whatsappUrl(contact.whatsapp)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex text-lg font-medium text-navy-foreground/75 mb-6 hover:text-gold hover:translate-x-2 transition-all duration-300 items-center gap-2"
            >
              <Phone size={20} /> +254 768 980 297
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 bg-black/10">
        <div className="mx-auto max-w-[1440px] px-4 py-6 flex flex-col md:flex-row items-center justify-between text-base font-medium text-navy-foreground/55 lg:px-8">
          <p>
            © {new Date().getFullYear()} Youth Entrepreneurship Resource Hub. All rights reserved.
          </p>
          <div className="flex gap-6 mt-4 md:mt-0">
            <Link
              to="/privacy"
              target="_blank"
              className="hover:text-gold hover:-translate-y-1 transition-all duration-300 inline-block"
            >
              Privacy Policy
            </Link>
            <Link
              to="/terms"
              target="_blank"
              className="hover:text-gold hover:-translate-y-1 transition-all duration-300 inline-block"
            >
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
