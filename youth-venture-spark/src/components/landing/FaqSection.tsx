import { Link } from "react-router-dom";
import { ArrowRight, HelpCircle } from "lucide-react";
import { ScrollReveal } from "@/components/yerh/ScrollReveal";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useFaqs } from "@/hooks/useResources";

export function FaqSection() {
  const { data: faqs = [] } = useFaqs();

  // Nothing published yet — render nothing at all rather than an empty shell.
  if (faqs.length === 0) return null;

  return (
    <section className="py-20 bg-background border-t border-border/40">
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        <ScrollReveal>
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 rounded-full bg-gold/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-gold mb-4">
              <HelpCircle className="size-4" />
              FAQs
            </div>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-navy">
              Questions, answered
            </h2>
            <p className="mt-4 text-muted-foreground max-w-2xl mx-auto">
              The things founders ask us most before joining the hub.
            </p>
          </div>
        </ScrollReveal>

        <ScrollReveal delay={100}>
          <div className="max-w-3xl mx-auto bg-white rounded-[2rem] border border-border/60 shadow-sm px-6 md:px-10 py-2">
            <Accordion type="single" collapsible className="w-full">
              {faqs.map((faq) => (
                <AccordionItem key={faq.id} value={faq.id} className="border-border/60">
                  <AccordionTrigger className="font-display text-base font-semibold text-navy hover:no-underline py-5">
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

        <ScrollReveal delay={200}>
          <div className="mt-10 text-center">
            <Link
              to="/help"
              className="inline-flex items-center gap-2 text-sm font-semibold text-navy hover:text-gold transition-colors"
            >
              See all help topics
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
