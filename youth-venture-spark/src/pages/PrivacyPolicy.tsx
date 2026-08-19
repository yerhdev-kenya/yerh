import { Link } from "react-router-dom";
import { Navbar as PublicNav, Footer as PublicFooter } from "@/components/layout";
import { ScrollReveal } from "@/components/yerh/ScrollReveal";
import { useSiteSetting } from "@/hooks/useCms";
import { ShieldCheck, Mail } from "lucide-react";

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

      <section className="relative overflow-hidden bg-gradient-to-br from-navy via-navy to-[#0a1628] text-white pt-32 pb-16">
        <div className="absolute -top-32 -left-32 size-[600px] rounded-full bg-gold/10 blur-[100px]" />
        <div className="relative mx-auto max-w-3xl px-4 lg:px-8 text-center">
          <ScrollReveal>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-gold mb-6">
              <ShieldCheck className="size-4" />
              Privacy notice
            </div>
            <h1 className="font-display text-4xl font-bold tracking-tight md:text-5xl">
              How we handle your information
            </h1>
            <p className="mt-6 text-white/70">
              Effective 19 August 2026. This notice explains what the Youth Entrepreneurship
              Resource Hub collects, why, and the choices you have — consistent with Kenya's Data
              Protection Act, 2019.
            </p>
          </ScrollReveal>
        </div>
      </section>

      <main className="flex-1">
        <div className="mx-auto max-w-3xl px-4 lg:px-8 py-16">
          <div className="card-soft p-8 lg:p-10 space-y-8">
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

      <PublicFooter />
    </div>
  );
}
