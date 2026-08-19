import { Mail, Phone, MapPin, Twitter, Linkedin, Instagram, Facebook } from "lucide-react";
import { useSiteContact } from "@/hooks/useSiteContent";
import { whatsappUrl } from "@/config/site-contact";

export function ContactInfoPanel() {
  const { contact, socials } = useSiteContact();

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
              href={`mailto:${contact.email}`}
              className="text-muted-foreground hover:text-gold transition-colors"
            >
              {contact.email}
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
              href={whatsappUrl(contact.whatsapp)}
              target="_blank"
              rel="noreferrer"
              className="text-muted-foreground hover:text-gold transition-colors"
            >
              {contact.phone}
            </a>
          </div>
        </div>

        <div className="flex items-start gap-4 group">
          <div className="p-3 bg-gold/10 text-gold rounded-2xl group-hover:bg-gold group-hover:text-white transition-colors">
            <MapPin className="size-6" />
          </div>
          <div>
            <h3 className="font-bold text-navy mb-1">Visit Us</h3>
            <p className="whitespace-pre-line text-muted-foreground">{contact.address}</p>
          </div>
        </div>
      </div>

      <div className="mt-12 pt-8 border-t border-border">
        <h3 className="font-bold text-navy mb-4">Follow Our Journey</h3>
        <div className="flex items-center gap-4">
          {(
            [
              {
                url: socials.twitter,
                Icon: Twitter,
                label: "Twitter",
                hover: "hover:bg-[#1DA1F2]",
              },
              {
                url: socials.linkedin,
                Icon: Linkedin,
                label: "LinkedIn",
                hover: "hover:bg-[#0A66C2]",
              },
              {
                url: socials.instagram,
                Icon: Instagram,
                label: "Instagram",
                hover: "hover:bg-[#E1306C]",
              },
              {
                url: socials.facebook,
                Icon: Facebook,
                label: "Facebook",
                hover: "hover:bg-[#1877F2]",
              },
            ] as const
          )
            .filter((sLink) => sLink.url)
            .map(({ url, Icon, label, hover }) => (
              <a
                key={label}
                href={url}
                target="_blank"
                rel="noreferrer"
                aria-label={label}
                className={`p-2.5 bg-surface rounded-full text-muted-foreground hover:text-white ${hover} transition-colors shadow-sm`}
              >
                <Icon className="size-5" />
              </a>
            ))}
        </div>
      </div>
    </div>
  );
}
