import { Link } from "react-router-dom";
import { Navbar as PublicNav, Footer as PublicFooter } from "@/components/layout";
import { ScrollReveal } from "@/components/yerh/ScrollReveal";
import { useSiteSetting } from "@/hooks/useCms";
import { FileText, Mail, Linkedin, Twitter, Instagram, Facebook } from "lucide-react";

interface ContactSetting {
  email: string;
}

const FALLBACK_CONTACT_EMAIL = "yerhdev@gmail.com";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-border pt-8 first:border-t-0 first:pt-0">
      <h2 className="font-display text-xl font-bold text-navy mb-3">{title}</h2>
      <div className="space-y-3 text-sm leading-relaxed text-muted-foreground">{children}</div>
    </section>
  );
}

export default function TermsOfService() {
  const { data: contactSetting } = useSiteSetting<ContactSetting>("contact");
  const contactEmail = contactSetting?.email ?? FALLBACK_CONTACT_EMAIL;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <PublicNav />

      <main className="flex-1 pt-24 pb-16">
        <div className="mx-auto max-w-3xl px-4 lg:px-8 py-16">
          <div className="bg-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.12)] rounded-none border border-slate-300 p-8 lg:p-10 space-y-8">
            <div className="text-center border-b border-border pb-8">
              <h1 className="font-display text-3xl font-bold tracking-tight text-navy md:text-4xl">
                Terms Of Service
              </h1>
              <p className="mt-4 text-muted-foreground">
                Effective 19 August 2026. By creating an account or using the Youth Entrepreneurship
                Resource Hub, you agree to these terms.
              </p>
            </div>
            <Section title="Who this is for">
              <p>
                YERH is delivered by the KCA University IIED Directorate for youth entrepreneurs,
                mentors, investors and partners, and content managers and administrators who support
                them. You must give accurate information when you register and when you apply for a
                role, and keep your account credentials to yourself.
              </p>
            </Section>

            <Section title="Applying for a role">
              <p>
                Registering gives you a browse-only guest account. Access as an entrepreneur,
                mentor, investor or partner requires an application that an administrator reviews
                and approves — we may decline an application, ask for more information, or later
                suspend an account that breaches these terms or misrepresents who you are.
              </p>
            </Section>

            <Section title="What you post and publish">
              <p>
                You're responsible for the accuracy of what you publish — venture and marketplace
                listings, opportunity postings, mentorship notes, forum posts, and course or event
                content. You keep ownership of what you create; publishing it on YERH gives us the
                right to display and, where you've consented, report on it as described in our{" "}
                <Link to="/privacy" target="_blank" className="font-medium text-navy underline">
                  Privacy Notice
                </Link>
                . Don't post anything false, infringing, or unlawful, and don't use the platform to
                harass, defraud, or spam other users.
              </p>
              <p>
                Reported content and conduct go into a moderation queue for an administrator to
                review. We can remove content or suspend accounts that violate these terms.
              </p>
            </Section>

            <Section title="Marketplace, mentorship and opportunities">
              <p>
                YERH is a venue for entrepreneurs, mentors, investors and partners to find and work
                with each other — we don't broker, guarantee, or take a position on the outcome of
                any deal, mentorship relationship, or opportunity arranged through the platform.
                You're responsible for your own due diligence and for any agreement you enter into
                with another user.
              </p>
            </Section>

            <Section title="Certificates">
              <p>
                Certificates issued through YERH confirm completion of a specific course, bootcamp,
                or incubation programme on this platform, verifiable by their public QR link. They
                are not a KCA University degree, diploma, or other formal academic accreditation
                unless the certificate says so explicitly.
              </p>
            </Section>

            <Section title="Suspension and termination">
              <p>
                We may suspend or close an account that breaches these terms, misuses the platform,
                or on request from the account holder. You can request deletion of your account and
                data at any time, subject to the retention described in our{" "}
                <Link to="/privacy" target="_blank" className="font-medium text-navy underline">
                  Privacy Notice
                </Link>
                .
              </p>
            </Section>

            <Section title="No warranty, limitation of liability">
              <p>
                YERH is provided "as is." We work to keep it accurate and available, but we don't
                guarantee it will be uninterrupted or error-free, and we aren't liable for decisions
                made or agreements entered into based on content or connections made through the
                platform, to the fullest extent the law allows.
              </p>
            </Section>

            <Section title="Changes to these terms">
              <p>
                We may update these terms as the programme evolves. Continuing to use YERH after a
                change means you accept the updated terms; material changes will be announced on the
                platform.
              </p>
            </Section>

            <Section title="Governing law">
              <p>These terms are governed by the laws of Kenya.</p>
            </Section>

            <Section title="Contact">
              <p>Questions about these terms go to:</p>
              <a
                href={`mailto:${contactEmail}`}
                className="inline-flex items-center gap-2 font-semibold text-navy hover:text-gold transition-colors"
              >
                <Mail className="size-4" /> {contactEmail}
              </a>
            </Section>
          </div>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Have a question we haven't answered here?{" "}
            <Link to="/contact" className="font-semibold text-navy hover:text-gold">
              Get in touch
            </Link>
            .
          </p>
        </div>
      </main>

      {/* Connect with us & Copyright Bar */}
      <div className="bg-black/95 border-t-[3px] border-[#2eb962]">
        <div className="mx-auto flex flex-col md:flex-row h-auto md:h-16 max-w-[1440px] items-center justify-between px-4 lg:px-8 text-white/70 py-4 md:py-0 gap-4">
          <div className="text-[10px] md:text-sm font-bold text-center md:text-left">
            © {new Date().getFullYear()} YERH |{" "}
            <Link to="/privacy" target="_blank" className="hover:text-[#2eb962] transition-colors">
              Privacy Policy
            </Link>{" "}
            |{" "}
            <Link to="/terms" target="_blank" className="hover:text-[#2eb962] transition-colors">
              Terms of Use
            </Link>
          </div>
          <div className="flex items-center gap-4 md:gap-8">
            <span className="text-sm md:text-base uppercase tracking-widest font-bold hidden sm:block">
              Connect with us
            </span>
            <div className="flex gap-4 md:gap-6">
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                className="text-white hover:text-[#2eb962] hover:scale-125 transition-transform duration-300"
              >
                <Linkedin size={20} className="md:w-5 md:h-5" />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noreferrer"
                className="text-white hover:text-[#2eb962] hover:scale-125 transition-transform duration-300"
              >
                <Twitter size={20} className="md:w-5 md:h-5" />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="text-white hover:text-[#2eb962] hover:scale-125 transition-transform duration-300"
              >
                <Instagram size={20} className="md:w-5 md:h-5" />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                className="text-white hover:text-[#2eb962] hover:scale-125 transition-transform duration-300"
              >
                <Facebook size={20} className="md:w-5 md:h-5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
