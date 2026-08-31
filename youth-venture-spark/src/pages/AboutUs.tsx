import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { AboutHero } from "@/components/about/AboutHero";
import { BackgroundSection } from "@/components/about/BackgroundSection";
import { TeamSection } from "@/components/about/TeamSection";

export default function AboutUs() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <AboutHero />
      <BackgroundSection />
      <TeamSection />
      <Footer />
    </div>
  );
}

