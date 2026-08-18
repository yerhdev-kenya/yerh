import { Mail, Phone, MapPin, Twitter, Linkedin, Instagram } from "lucide-react";

export function ContactInfoPanel() {
  return (
    <div className="flex-1">
      <h1 className="text-4xl lg:text-5xl font-display font-bold text-navy mb-6">Get in Touch</h1>
      <p className="text-muted-foreground text-lg mb-10 leading-relaxed max-w-md">
        Have questions about our programs, partnerships, or just want to say hello? We'd love to
        hear from you.
      </p>

      <div className="space-y-8">
        <div className="flex items-start gap-4 group">
          <div className="p-3 bg-gold/10 text-gold rounded-2xl group-hover:bg-gold group-hover:text-white transition-colors">
            <Mail className="size-6" />
          </div>
          <div>
            <h3 className="font-bold text-navy mb-1">Email Us</h3>
            <a
              href="mailto:yerhdev@gmail.com"
              className="text-muted-foreground hover:text-gold transition-colors"
            >
              yerhdev@gmail.com
            </a>
          </div>
        </div>

        <div className="flex items-start gap-4 group">
          <div className="p-3 bg-gold/10 text-gold rounded-2xl group-hover:bg-gold group-hover:text-white transition-colors">
            <Phone className="size-6" />
          </div>
          <div>
            <h3 className="font-bold text-navy mb-1">Call / WhatsApp</h3>
            <a
              href="https://wa.me/254768980297"
              target="_blank"
              rel="noreferrer"
              className="text-muted-foreground hover:text-gold transition-colors"
            >
              +254 768 980 297
            </a>
          </div>
        </div>

        <div className="flex items-start gap-4 group">
          <div className="p-3 bg-gold/10 text-gold rounded-2xl group-hover:bg-gold group-hover:text-white transition-colors">
            <MapPin className="size-6" />
          </div>
          <div>
            <h3 className="font-bold text-navy mb-1">Visit Us</h3>
            <p className="text-muted-foreground">
              Nairobi, Kenya
              <br />
              Innovation Hub, 4th Floor
            </p>
          </div>
        </div>
      </div>

      <div className="mt-12 pt-8 border-t border-border">
        <h3 className="font-bold text-navy mb-4">Follow Our Journey</h3>
        <div className="flex items-center gap-4">
          <a
            href="#"
            className="p-2.5 bg-surface rounded-full text-muted-foreground hover:text-white hover:bg-[#1DA1F2] transition-colors shadow-sm"
          >
            <Twitter className="size-5" />
          </a>
          <a
            href="#"
            className="p-2.5 bg-surface rounded-full text-muted-foreground hover:text-white hover:bg-[#0A66C2] transition-colors shadow-sm"
          >
            <Linkedin className="size-5" />
          </a>
          <a
            href="#"
            className="p-2.5 bg-surface rounded-full text-muted-foreground hover:text-white hover:bg-[#E1306C] transition-colors shadow-sm"
          >
            <Instagram className="size-5" />
          </a>
        </div>
      </div>
    </div>
  );
}
