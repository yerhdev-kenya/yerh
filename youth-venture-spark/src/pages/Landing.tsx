import { Link } from "react-router-dom";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { HeroSection } from "@/components/landing/HeroSection";
import { HowItWorksSection } from "@/components/landing/HowItWorksSection";
import { BlogSection } from "@/components/landing/BlogSection";
import { TestimonialSection } from "@/components/landing/TestimonialSection";
import { CtaBannerSection } from "@/components/landing/CtaBannerSection";
import { PartnersMarquee } from "@/components/landing/PartnersMarquee";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <HeroSection />
      <HowItWorksSection />
      <PartnersMarquee />
      <BlogSection />
      <TestimonialSection />
      <CtaBannerSection />
      <Footer />
    </div>
  );
}
