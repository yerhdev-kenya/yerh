import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { ContactInfoPanel } from "@/components/contact/ContactInfoPanel";
import { ContactForm } from "@/components/contact/ContactForm";

export default function ContactUs() {
  return (
    <div className="min-h-screen bg-surface flex flex-col font-sans selection:bg-gold/30">
      <Navbar />

      <main className="flex-1 flex flex-col items-center justify-center p-4 lg:p-8 relative overflow-hidden">
        {/* Decorative Background */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
          <div className="absolute -top-[10%] -right-[5%] w-[500px] h-[500px] rounded-full bg-gold/10 blur-[100px]" />
          <div className="absolute -bottom-[10%] -left-[5%] w-[600px] h-[600px] rounded-full bg-navy/5 blur-[120px]" />
        </div>

        <div className="w-full max-w-5xl bg-white/60 backdrop-blur-xl rounded-[2.5rem] shadow-[0_20px_60px_-15px_rgba(26,42,82,0.1)] border border-white p-8 lg:p-16 flex flex-col lg:flex-row gap-12 lg:gap-24 relative z-10">
          <div className="flex-1 flex flex-col">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-navy mb-8 transition-colors"
            >
              <ArrowLeft className="size-4" /> Back to Home
            </Link>
            <ContactInfoPanel />
          </div>
          <ContactForm />
        </div>
      </main>
    </div>
  );
}
