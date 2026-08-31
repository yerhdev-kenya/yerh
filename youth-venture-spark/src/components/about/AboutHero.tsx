import { Link } from "react-router-dom";
import { Logo } from "@/components/yerh/Logo";
import { ScrollReveal } from "@/components/yerh/ScrollReveal";
import { useSiteSetting } from "@/hooks/useCms";

export interface AboutHeroContent {
  headline: string;
  subheadline: string;
  media_url?: string;
}

/** Ships-with copy — used whenever the `about_hero` site setting is absent. */
// eslint-disable-next-line react-refresh/only-export-components -- ships-with default content, co-located with the component it defaults
export const DEFAULT_ABOUT_HERO: AboutHeroContent = {
  headline: "About Us",
  subheadline: "Building the future of African entrepreneurship.",
};

export function AboutHero() {
  const content = useSiteSetting<AboutHeroContent>("about_hero").data ?? DEFAULT_ABOUT_HERO;

  return (
    <section className="relative overflow-hidden bg-linear-to-br from-navy via-navy to-[#0a1628] text-white py-24 lg:py-32">
      {content.media_url && (
        <>
          {content.media_url.match(/\.(mp4|webm|ogg)$/i) ? (
            <video
              autoPlay
              loop
              muted
              playsInline
              className="absolute inset-0 w-full h-full object-cover opacity-30 mix-blend-overlay pointer-events-none"
            >
              <source src={content.media_url} />
            </video>
          ) : (
            <img
              src={content.media_url}
              alt=""
              className="absolute inset-0 w-full h-full object-cover opacity-30 mix-blend-overlay pointer-events-none"
              aria-hidden="true"
            />
          )}
        </>
      )}
      <div className="absolute -top-32 -left-32 size-150 rounded-full bg-gold/10 blur-[100px]" />
      <div className="relative mx-auto max-w-7xl px-4 lg:px-8 text-center">
        <ScrollReveal>
          <Link
            to="/"
            className="inline-block transition-transform duration-500 hover:scale-150 mb-10"
          >
            <Logo size={150} withWordmark={false} />
          </Link>
          <h1 className="font-display text-4xl font-bold tracking-tight md:text-6xl max-w-4xl mx-auto">
            {content.headline}
          </h1>
          <p className="mt-6 max-w-2xl mx-auto text-lg text-white/70">{content.subheadline}</p>
        </ScrollReveal>
      </div>
    </section>
  );
}
