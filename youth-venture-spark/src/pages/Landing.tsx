import { Link } from "react-router-dom";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { HeroSection } from "@/components/landing/HeroSection";
import { AboutPlatformSection } from "@/components/landing/AboutPlatformSection";
import { TrendingNetworkPreview } from "@/components/landing/TrendingNetworkPreview";
import { HowItWorksSection } from "@/components/landing/HowItWorksSection";
import { FeaturedCoursesSection } from "@/components/landing/FeaturedCoursesSection";
import { MarketplaceSection } from "@/components/landing/MarketplaceSection";
import { VentureSpotlightSection } from "@/components/landing/VentureSpotlightSection";
import { CtaBannerSection } from "@/components/landing/CtaBannerSection";
import { PartnersMarquee } from "@/components/landing/PartnersMarquee";
import { LiveFeedTicker } from "@/components/landing/LiveFeedTicker";
import { CommunityPulseDrawer } from "@/components/landing/CommunityPulseDrawer";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <HeroSection />
      <AboutPlatformSection />
      <TrendingNetworkPreview />
      <HowItWorksSection />
      <FeaturedCoursesSection />
      <MarketplaceSection />
      <VentureSpotlightSection />
      <CtaBannerSection />
      <PartnersMarquee />
      <LiveFeedTicker />
      <Footer />
      <CommunityPulseDrawer />
    </div>
  );
}
