import { PublicPageShell } from "@/components/layout";
import { HeroSection } from "@/components/landing/HeroSection";
import { AnnouncementPreviewSection } from "@/components/landing/AnnouncementPreviewSection";
import { HowItWorksSection } from "@/components/landing/HowItWorksSection";
import { BlogSection } from "@/components/landing/BlogSection";
import { TestimonialSection } from "@/components/landing/TestimonialSection";
import { FaqSection } from "@/components/landing/FaqSection";
import { CtaBannerSection } from "@/components/landing/CtaBannerSection";
import { PartnersMarquee } from "@/components/landing/PartnersMarquee";

export default function Landing() {
  return (
    <PublicPageShell>
      <HeroSection />
      <AnnouncementPreviewSection />
      <HowItWorksSection />
      <PartnersMarquee />
      <BlogSection />
      <TestimonialSection />
      <FaqSection />
      <CtaBannerSection />
    </PublicPageShell>
  );
}
