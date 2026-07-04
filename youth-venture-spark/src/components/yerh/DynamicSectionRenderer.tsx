import { useCms } from "@/app/CmsContext";
import { ScrollReveal } from "@/components/yerh/ScrollReveal";

export function DynamicSectionRenderer({ targetPage }: { targetPage: "landing" | "about" }) {
  const { data } = useCms();
  
  const sections = data.customSections.filter(s => s.targetPage === targetPage);

  if (sections.length === 0) return null;

  return (
    <>
      {sections.map((section, idx) => {
        const bgClass = section.theme === "dark" 
          ? "bg-[#0A101D] text-white border-y border-white/10" 
          : section.theme === "navy" 
            ? "bg-navy text-white" 
            : "bg-surface border-y border-border text-foreground";
            
        return (
          <section key={section.id} className={`${bgClass} py-24`}>
            <div className="mx-auto max-w-7xl px-4 lg:px-8">
              <ScrollReveal direction="up" delay={100}>
                <div className="max-w-3xl mx-auto text-center">
                  <h2 className="font-display text-3xl font-bold tracking-tight md:text-5xl mb-8">
                    {section.title}
                  </h2>
                  <div className="prose prose-lg mx-auto prose-p:leading-relaxed max-w-none text-left md:text-center whitespace-pre-wrap">
                    {section.content}
                  </div>
                </div>
              </ScrollReveal>
            </div>
          </section>
        );
      })}
    </>
  );
}
