import { ScrollReveal } from "@/components/yerh/ScrollReveal";
import { PremiumCard } from "@/components/shared/PremiumCard";
import { useSiteSetting } from "@/hooks/useCms";

export interface AboutBackgroundContent {
  background_heading: string;
  /** One rendered <p> per entry. */
  background_paragraphs: string[];
  mission_heading: string;
  mission_statement: string;
  media_url?: string;
}

/** Ships-with copy — used whenever the `about_background` site setting is absent. */
// eslint-disable-next-line react-refresh/only-export-components -- ships-with default content, co-located with the component it defaults
export const DEFAULT_ABOUT_BACKGROUND: AboutBackgroundContent = {
  background_heading: "Our Background",
  background_paragraphs: [
    "Youth Entrepreneurship Resource Hub (YERH) was born out of a critical need: bridging the gap between brilliant ideas and market-ready enterprises. Across Africa, millions of young people possess the drive to build, but lack access to structured incubation and funding.",
    "We partnered with leading institutions like KCA University to build a platform that doesn't just teach theory, but actively facilitates venture creation, team building, and market entry.",
  ],
  mission_heading: "Our Mission",
  mission_statement:
    '"To democratize access to world-class entrepreneurial education, capital, and networking across the African continent, bridging the gap between raw talent and scaled enterprise."',
};

export function BackgroundSection() {
  const content =
    useSiteSetting<AboutBackgroundContent>("about_background").data ?? DEFAULT_ABOUT_BACKGROUND;
  const paragraphs = content.background_paragraphs ?? [];

  return (
    <section className="mx-auto max-w-7xl px-4 py-24 lg:px-8">
      {content.media_url && (
        <ScrollReveal>
          <div className="mb-16 rounded-2xl overflow-hidden aspect-video bg-navy/5">
            {content.media_url.match(/\.(mp4|webm|ogg)$/i) ? (
              <video
                controls
                className="w-full h-full object-cover"
              >
                <source src={content.media_url} />
              </video>
            ) : (
              <img
                src={content.media_url}
                alt="About us media"
                className="w-full h-full object-cover"
              />
            )}
          </div>
        </ScrollReveal>
      )}

      <div className="grid gap-12 lg:grid-cols-2">
        <ScrollReveal>
          <h2 className="font-display text-3xl font-bold text-navy mb-6">
            {content.background_heading}
          </h2>
          {paragraphs.map((paragraph, idx) => (
            <p
              key={idx}
              className={`text-muted-foreground leading-relaxed ${
                idx === paragraphs.length - 1 ? "" : "mb-4"
              }`}
            >
              {paragraph}
            </p>
          ))}
        </ScrollReveal>

        <ScrollReveal delay={150}>
          <h2 className="font-display text-3xl font-bold text-navy mb-6">
            {content.mission_heading}
          </h2>
          <PremiumCard className="p-8 bg-surface border-l-4 border-l-gold border-y-0 border-r-0 rounded-l-none">
            <p className="text-xl font-display font-medium text-navy leading-relaxed italic whitespace-pre-wrap">
              {content.mission_statement}
            </p>
          </PremiumCard>
        </ScrollReveal>
      </div>
    </section>
  );
}
