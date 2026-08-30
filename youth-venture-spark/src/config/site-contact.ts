/**
 * Contact and social channels.
 *
 * These used to be copy-pasted literals in Navbar, Footer and
 * ContactInfoPanel. They now live in the `site_settings` key/value store so a
 * content_manager can edit them (migration 20260819093000). The values below
 * are the fallback: if the row is missing, or a manager clears a single field,
 * the site keeps rendering what it shows today rather than an empty link.
 */

export interface ContactChannels {
  email: string;
  /** E.164, used for tel: links. */
  phone: string;
  /** Digits only, no '+', used to build the wa.me URL. */
  whatsapp: string;
  sms: string;
  address: string;
}

export interface SocialLinks {
  linkedin: string;
  instagram: string;
  facebook: string;
  twitter: string;
}

export const DEFAULT_CONTACT: ContactChannels = {
  email: "yerhdev@gmail.com",
  phone: "+254768980297",
  whatsapp: "254768980297",
  sms: "+254768980297",
  address: "Nairobi, Kenya",
};

export const DEFAULT_SOCIALS: SocialLinks = {
  linkedin: "https://linkedin.com",
  instagram: "https://instagram.com",
  facebook: "https://facebook.com",
  twitter: "",
};

/** Merge a stored setting over the defaults, ignoring blank/missing fields. */
export function mergeSetting<T extends object>(defaults: T, stored: unknown): T {
  if (!stored || typeof stored !== "object") return defaults;
  const out = { ...defaults };
  for (const [k, v] of Object.entries(stored as Record<string, unknown>)) {
    if (typeof v === "string" && v.trim() && k in out) {
      (out as Record<string, string>)[k] = v.trim();
    }
  }
  return out;
}

/** Formats the WhatsApp deep link; digits only, tolerant of a pasted '+'. */
export function whatsappUrl(whatsapp: string): string {
  return `https://wa.me/${whatsapp.replace(/[^\d]/g, "")}`;
}

/**
 * Background photos for the public page heroes that previously had none
 * (Community, Education), matching the treatment already used on Events.
 *
 * As with the role pages, these defaults reuse imagery already in the project
 * so the pages render coherently — they are NOT verified African / KCA
 * campus photography. A content manager overrides each from
 * Admin -> Site Content, which is where real photos belong.
 */
export interface PageHeroImages {
  community: string;
  education: string;
  help: string;
  newsletter: string;
  showcase: string;
  accelerators: string;
  pre_accelerator: string;
  events: string;
  marketplace: string;
  blog: string;
}

export const DEFAULT_PAGE_HERO_IMAGES: PageHeroImages = {
  community: "https://images.unsplash.com/photo-1531123414780-f74242c2b052?w=1600&q=80",
  education: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1600&q=80",
  help: "https://images.unsplash.com/photo-1553877522-43269d4ea984?w=1600&q=80",
  newsletter: "https://images.unsplash.com/photo-1557804506-669a67965ba0?w=1600&q=80",
  showcase: "https://images.unsplash.com/photo-1531123414780-f74242c2b052?w=1600&q=80",
  accelerators: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=1600&q=80",
  pre_accelerator: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1600&q=80",
  events: "https://images.unsplash.com/photo-1543269865-cbf427effbad?w=1600&q=80",
  marketplace: "https://images.unsplash.com/photo-1556761175-5973dc0f32b7?w=1600&q=80",
  blog: "https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=1600&q=80",
};
