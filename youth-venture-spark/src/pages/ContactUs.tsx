import { Link } from "react-router-dom";
import { Mail, Phone, MapPin, Twitter, Linkedin, Instagram, ArrowLeft, UserCircle } from "lucide-react";
import { Logo } from "@/components/yerh/Logo";

export default function ContactUs() {
  return (
    <div className="min-h-screen bg-surface flex flex-col font-sans selection:bg-gold/30">
      {/* Navbar */}
      <header className="sticky top-0 z-50 w-full border-b border-border bg-white/80 backdrop-blur-md">
        <div className="container mx-auto flex h-20 items-center justify-between px-4 lg:px-8">
          <Link to="/" className="flex items-center gap-2 hover:scale-105 transition-transform">
            <Logo size={45} withWordmark={true} />
          </Link>
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-navy">
            <Link to="/" className="hover:text-gold transition-colors">Home</Link>
            <Link to="/about" className="hover:text-gold transition-colors">About Us</Link>
            <Link to="/curriculum" className="hover:text-gold transition-colors">Courses</Link>
            <Link to="/hub-opportunities" className="hover:text-gold transition-colors">Opportunities</Link>
          </div>
          <Link to="/login" className="group flex items-center justify-center h-11 px-2.5 rounded-full bg-navy text-white hover:bg-navy/90 hover:shadow-lg hover:shadow-navy/20 transition-all overflow-hidden" title="Sign In">
            <UserCircle className="size-6 stroke-[1.5] shrink-0" />
            <span className="max-w-0 opacity-0 ml-0 overflow-hidden whitespace-nowrap transition-all duration-300 ease-in-out group-hover:max-w-[100px] group-hover:opacity-100 group-hover:ml-2 font-bold text-sm uppercase tracking-wide">
              Sign In
            </span>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center p-4 lg:p-8 relative overflow-hidden">
        {/* Decorative Background Elements */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
          <div className="absolute -top-[10%] -right-[5%] w-[500px] h-[500px] rounded-full bg-gold/10 blur-[100px]" />
          <div className="absolute -bottom-[10%] -left-[5%] w-[600px] h-[600px] rounded-full bg-navy/5 blur-[120px]" />
        </div>

        <div className="w-full max-w-5xl bg-white/60 backdrop-blur-xl rounded-[2.5rem] shadow-[0_20px_60px_-15px_rgba(26,42,82,0.1)] border border-white p-8 lg:p-16 flex flex-col lg:flex-row gap-12 lg:gap-24 relative z-10">
          
          {/* Left Column: Contact Info */}
          <div className="flex-1">
            <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-navy mb-8 transition-colors">
              <ArrowLeft className="size-4" /> Back to Home
            </Link>
            
            <h1 className="text-4xl lg:text-5xl font-display font-bold text-navy mb-6">Get in Touch</h1>
            <p className="text-muted-foreground text-lg mb-10 leading-relaxed max-w-md">
              Have questions about our programs, partnerships, or just want to say hello? We'd love to hear from you.
            </p>

            <div className="space-y-8">
              <div className="flex items-start gap-4 group">
                <div className="p-3 bg-gold/10 text-gold rounded-2xl group-hover:bg-gold group-hover:text-white transition-colors">
                  <Mail className="size-6" />
                </div>
                <div>
                  <h3 className="font-bold text-navy mb-1">Email Us</h3>
                  <a href="mailto:yerhdev@gmail.com" className="text-muted-foreground hover:text-gold transition-colors">yerhdev@gmail.com</a>
                </div>
              </div>

              <div className="flex items-start gap-4 group">
                <div className="p-3 bg-gold/10 text-gold rounded-2xl group-hover:bg-gold group-hover:text-white transition-colors">
                  <Phone className="size-6" />
                </div>
                <div>
                  <h3 className="font-bold text-navy mb-1">Call / WhatsApp</h3>
                  <a href="https://wa.me/254768980297" target="_blank" rel="noreferrer" className="text-muted-foreground hover:text-gold transition-colors">+254 768 980 297</a>
                </div>
              </div>

              <div className="flex items-start gap-4 group">
                <div className="p-3 bg-gold/10 text-gold rounded-2xl group-hover:bg-gold group-hover:text-white transition-colors">
                  <MapPin className="size-6" />
                </div>
                <div>
                  <h3 className="font-bold text-navy mb-1">Visit Us</h3>
                  <p className="text-muted-foreground">Nairobi, Kenya<br/>Innovation Hub, 4th Floor</p>
                </div>
              </div>
            </div>

            <div className="mt-12 pt-8 border-t border-border">
              <h3 className="font-bold text-navy mb-4">Follow Our Journey</h3>
              <div className="flex items-center gap-4">
                <a href="#" className="p-2.5 bg-surface rounded-full text-muted-foreground hover:text-white hover:bg-[#1DA1F2] transition-colors shadow-sm">
                  <Twitter className="size-5" />
                </a>
                <a href="#" className="p-2.5 bg-surface rounded-full text-muted-foreground hover:text-white hover:bg-[#0A66C2] transition-colors shadow-sm">
                  <Linkedin className="size-5" />
                </a>
                <a href="#" className="p-2.5 bg-surface rounded-full text-muted-foreground hover:text-white hover:bg-[#E1306C] transition-colors shadow-sm">
                  <Instagram className="size-5" />
                </a>
              </div>
            </div>
          </div>

          {/* Right Column: Contact Form */}
          <div className="flex-1 bg-white rounded-[2rem] p-8 shadow-xl shadow-navy/5 border border-surface relative">
            <h2 className="text-2xl font-display font-bold text-navy mb-6">Send a Message</h2>
            <form className="space-y-5" onSubmit={(e) => { e.preventDefault(); alert("Message sent successfully! We will get back to you soon."); }}>
              <div>
                <label className="block text-sm font-semibold text-navy mb-2">Full Name</label>
                <input type="text" required placeholder="First and Last Name" className="w-full h-12 px-4 rounded-xl bg-surface border-none focus:ring-2 focus:ring-navy transition-shadow" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-navy mb-2">Email Address</label>
                <input type="email" required placeholder="example@email.com" className="w-full h-12 px-4 rounded-xl bg-surface border-none focus:ring-2 focus:ring-navy transition-shadow" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-navy mb-2">Message</label>
                <textarea required placeholder="How can we help you?" rows={4} className="w-full p-4 rounded-xl bg-surface border-none focus:ring-2 focus:ring-navy transition-shadow resize-none"></textarea>
              </div>
              <button type="submit" className="w-full h-12 bg-navy text-white font-bold uppercase tracking-widest rounded-xl hover:bg-navy/90 hover:shadow-lg hover:shadow-navy/20 transition-all">
                Send Message
              </button>
            </form>
          </div>

        </div>
      </main>
    </div>
  );
}
