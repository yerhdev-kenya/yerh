import { Link } from "react-router-dom";
import { Navbar as PublicNav, Footer as PublicFooter } from "@/components/layout";
import { ScrollReveal } from "@/components/yerh/ScrollReveal";
import { useSiteSetting } from "@/hooks/useCms";
import { ShieldCheck, Mail, Linkedin, Twitter, Instagram, Facebook } from "lucide-react";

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

export default function PrivacyPolicy() {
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
                Privacy policy
              </h1>
              <p className="mt-4 text-muted-foreground">
                Effective 19 August 2026. This notice explains what the Youth Entrepreneurship
                Resource Hub collects, why, and the choices you have — consistent with Kenya's Data
                Protection Act, 2019.
              </p>
            </div>
            <Section title="Who we are">
              <p>
                YERH is delivered by the KCA University IIED Directorate. This notice covers every
                account type on the platform — entrepreneurs, mentors, investors and partners,
                content managers and administrators.
              </p>
            </Section>

            <Section title="What we collect">
              <p>
                <strong className="text-navy">Identity and contact details</strong> you give us at
                registration — name, email, phone.
              </p>
              <p>
                <strong className="text-navy">Demographic details</strong> — gender, age range,
                relationship to KCA University, county, and any accessibility support need. Every
                field is optional except where a specific programme requires it, and none of it
                appears on your public profile.
              </p>
              <p>
                <strong className="text-navy">Programme activity</strong> — the courses you enrol in
                and complete, quiz results, event registrations and attendance, venture and
                marketplace listings, mentorship sessions, incubation milestones, opportunity
                applications, and community posts.
              </p>
              <p>
                <strong className="text-navy">Consent records</strong> — whether you've agreed to
                data use for reporting and to being featured in a success story, and when.
              </p>
            </Section>

            <Section title="Why we collect it, and on what basis">
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  <strong className="text-navy">To run the programme</strong> — matching mentors,
                  issuing certificates, moderating community spaces, and everything else needed to
                  deliver the service you signed up for. Basis: performance of the service you
                  requested.
                </li>
                <li>
                  <strong className="text-navy">To report to KCA University and its funders</strong>{" "}
                  — gender, age and location are used only in anonymised, aggregated form to show
                  programme reach and outcomes. Individuals are never identified in a funder report.
                  Basis: your explicit consent, given at registration and withdrawable at any time
                  from your Profile page.
                </li>
                <li>
                  <strong className="text-navy">To issue and verify certificates</strong> — your
                  name and completion record appear on any certificate you earn, and on its public
                  QR verification page. Basis: performance of the service.
                </li>
                <li>
                  <strong className="text-navy">To publish success stories</strong> — only if you
                  separately opt in, and only after we ask again before publishing anything specific
                  about you. Basis: your explicit, separate consent.
                </li>
              </ul>
            </Section>

            <Section title="Your rights">
              <p>
                Under the Data Protection Act, you can ask to access, correct, or delete your data,
                object to or restrict certain processing, and withdraw consent at any time without
                affecting anything processed before the withdrawal. Most of this you can do yourself
                from your Profile page; for anything else, or to complain, contact us below or the
                Office of the Data Protection Commissioner.
              </p>
            </Section>

            <Section title="How long we keep it">
              <p>
                We keep programme data for as long as your account is active and for the reporting
                period required by our funding agreements afterward. You can request deletion at any
                time; some records — certificates already issued, and audit logs required for
                programme integrity — are retained as required by law even after an account is
                closed.
              </p>
            </Section>

            <Section title="Contact">
              <p>Questions about this notice, or a request about your data, go to:</p>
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
