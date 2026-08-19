import { Link } from "react-router-dom";
import { Navbar as PublicNav, Footer as PublicFooter } from "@/components/layout";
import { ScrollReveal } from "@/components/yerh/ScrollReveal";
import { useSiteSetting } from "@/hooks/useCms";
import { FileText, Mail } from "lucide-react";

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

      <section className="relative overflow-hidden bg-gradient-to-br from-navy via-navy to-[#0a1628] text-white pt-32 pb-16">
        <div className="absolute -top-32 -left-32 size-[600px] rounded-full bg-gold/10 blur-[100px]" />
        <div className="relative mx-auto max-w-3xl px-4 lg:px-8 text-center">
          <ScrollReveal>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-gold mb-6">
              <FileText className="size-4" />
              Terms of service
            </div>
            <h1 className="font-display text-4xl font-bold tracking-tight md:text-5xl">
              The terms behind the platform
            </h1>
            <p className="mt-6 text-white/70">
              Effective 19 August 2026. By creating an account or using the Youth Entrepreneurship
              Resource Hub, you agree to these terms.
            </p>
          </ScrollReveal>
        </div>
      </section>

      <main className="flex-1">
        <div className="mx-auto max-w-3xl px-4 lg:px-8 py-16">
          <div className="card-soft p-8 lg:p-10 space-y-8">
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
                <Link to="/privacy" className="font-medium text-navy underline">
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
                <Link to="/privacy" className="font-medium text-navy underline">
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

      <PublicFooter />
    </div>
  );
}
