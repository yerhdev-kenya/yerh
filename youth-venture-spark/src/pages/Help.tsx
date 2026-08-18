import { useMemo, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Navbar as PublicNav, Footer as PublicFooter } from "@/components/layout";
import { ScrollReveal } from "@/components/yerh/ScrollReveal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyHint } from "@/components/shared";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useFaqs } from "@/hooks/useResources";
import { useSiteSetting } from "@/hooks/useCms";
import type { Faq } from "@/lib/rows";
import { Mail, Phone, MapPin, LifeBuoy } from "lucide-react";
import { toast } from "sonner";

interface ContactSetting {
  email: string;
  phone: string;
  address: string;
}

const FALLBACK_CONTACT: ContactSetting = {
  email: "yerhdev@gmail.com",
  phone: "+254 768 980 297",
  address: "Nairobi, Kenya",
};

function prettyCategory(category: string) {
  return category
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase())
    .trim();
}

export default function Help() {
  const { data: faqs = [], isLoading: faqsLoading } = useFaqs();
  const { data: contactSetting } = useSiteSetting<ContactSetting>("contact");
  const contact = contactSetting ?? FALLBACK_CONTACT;

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  const grouped = useMemo(() => {
    const buckets = new Map<string, Faq[]>();
    for (const faq of faqs) {
      const key = faq.category || "general";
      const bucket = buckets.get(key);
      if (bucket) bucket.push(faq);
      else buckets.set(key, [faq]);
    }
    return [...buckets.entries()];
  }, [faqs]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !subject.trim() || !message.trim()) {
      toast.error("Please fill in every field before sending.");
      return;
    }
    const body = `${message.trim()}\n\n—\nFrom: ${name.trim()}\nReply to: ${email.trim()}`;
    const href = `mailto:${contact.email}?subject=${encodeURIComponent(
      `[YERH Help] ${subject.trim()}`,
    )}&body=${encodeURIComponent(body)}`;
    window.location.href = href;
    toast.success("Opening your email app", {
      description: `Your draft to ${contact.email} is ready to send.`,
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <PublicNav />

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-navy via-navy to-[#0a1628] text-white pt-32 pb-20">
        <div className="absolute -top-32 -left-32 size-[600px] rounded-full bg-gold/10 blur-[100px]" />
        <div className="relative mx-auto max-w-7xl px-4 lg:px-8 text-center">
          <ScrollReveal>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-gold mb-6">
              <LifeBuoy className="size-4" />
              Help centre
            </div>
            <h1 className="font-display text-4xl font-bold tracking-tight md:text-6xl max-w-3xl mx-auto">
              How can we help?
            </h1>
            <p className="mt-6 max-w-2xl mx-auto text-lg text-white/70">
              Browse the answers to the questions we get most, or send the team a note.
            </p>
          </ScrollReveal>
        </div>
      </section>

      <main className="flex-1">
        <div className="mx-auto max-w-7xl px-4 lg:px-8 py-20 grid gap-12 lg:grid-cols-[1fr_400px]">
          {/* FAQs */}
          <section>
            <ScrollReveal>
              <h2 className="font-display text-3xl font-bold text-navy mb-8">
                Frequently asked questions
              </h2>
            </ScrollReveal>

            {faqsLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-14 rounded-xl" />
                <Skeleton className="h-14 rounded-xl" />
                <Skeleton className="h-14 rounded-xl" />
              </div>
            ) : grouped.length === 0 ? (
              <EmptyHint>
                No help topics have been published yet — send us a message instead.
              </EmptyHint>
            ) : (
              <div className="space-y-10">
                {grouped.map(([category, items]) => (
                  <ScrollReveal key={category}>
                    <h3 className="font-display text-sm font-bold uppercase tracking-wider text-gold mb-3">
                      {prettyCategory(category)}
                    </h3>
                    <div className="card-soft px-5 md:px-7 py-1">
                      <Accordion type="single" collapsible className="w-full">
                        {items.map((faq) => (
                          <AccordionItem
                            key={faq.id}
                            value={faq.id}
                            className="border-border/60 last:border-b-0"
                          >
                            <AccordionTrigger className="font-display text-base font-semibold text-navy hover:no-underline py-5 text-left">
                              {faq.question}
                            </AccordionTrigger>
                            <AccordionContent className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
                              {faq.answer}
                            </AccordionContent>
                          </AccordionItem>
                        ))}
                      </Accordion>
                    </div>
                  </ScrollReveal>
                ))}
              </div>
            )}
          </section>

          {/* Help request form */}
          <aside>
            <ScrollReveal delay={100}>
              <div className="card-soft p-6 lg:sticky lg:top-28">
                <h2 className="font-display text-2xl font-bold text-navy mb-2">
                  Still need a hand?
                </h2>
                <p className="text-sm text-muted-foreground mb-6">
                  Fill this in and we'll hand it to your email app as a ready-to-send draft.{" "}
                  <span className="font-medium text-navy">This opens your email app</span> — nothing
                  is sent from this page.
                </p>

                <form className="space-y-3" onSubmit={submit}>
                  <Input
                    placeholder="Your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoComplete="name"
                  />
                  <Input
                    type="email"
                    placeholder="Your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                  />
                  <Input
                    placeholder="Subject"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                  />
                  <Textarea
                    placeholder="How can we help?"
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                  />
                  <Button
                    type="submit"
                    className="w-full bg-navy text-navy-foreground hover:bg-navy/90"
                  >
                    <Mail className="size-4" /> Open email draft
                  </Button>
                </form>

                <div className="mt-6 space-y-3 border-t border-border pt-6 text-sm">
                  <a
                    href={`mailto:${contact.email}`}
                    className="flex items-center gap-3 text-muted-foreground hover:text-gold transition-colors"
                  >
                    <Mail className="size-4 text-gold shrink-0" />
                    {contact.email}
                  </a>
                  {contact.phone && (
                    <div className="flex items-center gap-3 text-muted-foreground">
                      <Phone className="size-4 text-gold shrink-0" />
                      {contact.phone}
                    </div>
                  )}
                  {contact.address && (
                    <div className="flex items-center gap-3 text-muted-foreground">
                      <MapPin className="size-4 text-gold shrink-0" />
                      {contact.address}
                    </div>
                  )}
                  <Link
                    to="/contact"
                    className="inline-block pt-1 text-sm font-semibold text-navy hover:text-gold transition-colors"
                  >
                    Go to the full contact page →
                  </Link>
                </div>
              </div>
            </ScrollReveal>
          </aside>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
