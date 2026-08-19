import { Link } from "react-router-dom";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { HeroSection } from "@/components/landing/HeroSection";
import { AnnouncementPreviewSection } from "@/components/landing/AnnouncementPreviewSection";
import { HowItWorksSection } from "@/components/landing/HowItWorksSection";
import { BlogSection } from "@/components/landing/BlogSection";
import { TestimonialSection } from "@/components/landing/TestimonialSection";
import { FaqSection } from "@/components/landing/FaqSection";
import { CtaBannerSection } from "@/components/landing/CtaBannerSection";
import { PartnersMarquee } from "@/components/landing/PartnersMarquee";
import { CommunityPulseDrawer } from "@/components/landing/CommunityPulseDrawer";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <HeroSection />
      <AnnouncementPreviewSection />
      <HowItWorksSection />
      <PartnersMarquee />
      <BlogSection />
      <TestimonialSection />
      <FaqSection />
      <CtaBannerSection />
      <Footer />
      <CommunityPulseDrawer />
    </div>
  );
}
