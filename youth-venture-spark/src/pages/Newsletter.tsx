import { useState, type FormEvent } from "react";
import { Navbar as PublicNav, Footer as PublicFooter } from "@/components/layout";
import { ScrollReveal } from "@/components/yerh/ScrollReveal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Mail, CheckCircle2, Linkedin, Twitter, Instagram, Facebook } from "lucide-react";
import { toast } from "sonner";
import { usePageHeroImages } from "@/hooks/useSiteContent";
import { HeroMedia } from "@/components/shared/HeroMedia";

export default function Newsletter() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const heroes = usePageHeroImages();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setLoading(false);
      setSubscribed(true);
      toast.success("Successfully subscribed to our newsletter!");
      setEmail("");
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <PublicNav />

      <main className="flex-grow grid lg:grid-cols-2">
        {/* Left Side: Image */}
        <div className="hidden lg:block relative bg-navy">
          <HeroMedia
            src={heroes.newsletter}
            alt="Newsletter"
            className="absolute inset-0 w-full h-full object-cover opacity-80"
          />
        </div>

        {/* Right Side: Form */}
        <div className="flex flex-col justify-center px-8 py-20 lg:px-24">
          <h1 className="font-display text-4xl lg:text-5xl font-bold text-navy mb-6 leading-tight">
            Subscribe to our Newsletter
          </h1>
          <p className="text-navy text-lg mb-12 max-w-md">
            Receive startup news & insights, exclusive event invitations, jobs, and more directly to
            your inbox.
          </p>

          {subscribed ? (
            <div className="bg-green-50 text-green-800 p-6 rounded-lg border border-green-200">
              <h3 className="font-bold text-lg mb-2">Thanks for subscribing!</h3>
              <p>You'll start receiving our updates soon.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="max-w-md">
              <div className="mb-8">
                <input
                  type="email"
                  required
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-transparent border-0 border-b-2 border-border/60 rounded-none px-0 py-3 text-navy placeholder:text-muted-foreground focus:ring-0 focus:border-navy transition-colors outline-none"
                />
                <p className="text-xs text-muted-foreground mt-2">
                  Please complete this required field.
                </p>
              </div>

              <p className="text-[10px] text-muted-foreground mb-8 leading-relaxed">
                By clicking submit, you are agreeing to receive communications from YERH and to our{" "}
                <a
                  href="/terms"
                  target="_blank"
                  className="underline hover:text-navy transition-colors"
                >
                  Terms of Use
                </a>{" "}
                and our collection and use of your information in accordance with our{" "}
                <a
                  href="/privacy"
                  target="_blank"
                  className="underline hover:text-navy transition-colors"
                >
                  Privacy Policy
                </a>
                . If you have questions please reach out to privacy@yerh.org.
              </p>

              <Button
                type="submit"
                className="bg-[#2eb962] hover:bg-[#25974f] text-white font-bold px-10 h-12 rounded-sm transition-colors text-base"
              >
                Subscribe
              </Button>
            </form>
          )}
        </div>
      </main>

      {/* Connect with us & Copyright Bar */}
      <div className="bg-black/95 border-t-[3px] border-[#2eb962]">
        <div className="mx-auto flex flex-col md:flex-row h-auto md:h-16 max-w-[1440px] items-center justify-between px-4 lg:px-8 text-white/70 py-4 md:py-0 gap-4">
          <div className="text-[10px] md:text-sm font-bold text-center md:text-left">
            Â© {new Date().getFullYear()} YERH |{" "}
            <a href="/privacy" target="_blank" className="hover:text-[#2eb962] transition-colors">
              Privacy Policy
            </a>{" "}
            |{" "}
            <a href="/terms" target="_blank" className="hover:text-[#2eb962] transition-colors">
              Terms of Use
            </a>
          </div>
          <div className="flex items-center gap-4 md:gap-8">
            <span className="text-sm md:text-base uppercase tracking-widest font-bold hidden sm:block">
              Connect with us
            </span>
            <div className="flex gap-4 md:gap-6">
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                className="text-white hover:text-[#2eb962] hover:scale-125 transition-transform duration-300"
              >
                <Linkedin size={20} className="md:w-5 md:h-5" />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noreferrer"
                className="text-white hover:text-[#2eb962] hover:scale-125 transition-transform duration-300"
              >
                <Twitter size={20} className="md:w-5 md:h-5" />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="text-white hover:text-[#2eb962] hover:scale-125 transition-transform duration-300"
              >
                <Instagram size={20} className="md:w-5 md:h-5" />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                className="text-white hover:text-[#2eb962] hover:scale-125 transition-transform duration-300"
              >
                <Facebook size={20} className="md:w-5 md:h-5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
