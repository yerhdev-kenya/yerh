import { useEffect, useState, type FormEvent } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { EmptyHint, Pill, SectionTitle } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useAllTestimonials,
  useCreateTestimonial,
  useUpdateTestimonial,
  useDeleteTestimonial,
  useSiteContact,
  useSaveSiteContact,
  useRoleHeroImages,
  useSaveRoleHeroImages,
  usePageHeroImages,
  useSavePageHeroImages,
} from "@/hooks/useSiteContent";
import {
  useAllSuccessStories,
  useCreateSuccessStory,
  useUpdateSuccessStory,
  useDeleteSuccessStory,
} from "@/hooks/useResources";
import { useVentures } from "@/hooks/useMarketplace";
import { APPLICATION_TYPES, APPLICATION_CONFIG, type ApplicationType } from "@/config/roles";
import type { ContactChannels, SocialLinks, PageHeroImages } from "@/config/site-contact";
import type { Testimonial, SuccessStory } from "@/lib/rows";
import { LivePreview } from "@/components/admin/LivePreview";
import { TestimonialCard } from "@/components/landing/TestimonialCard";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { whatsappUrl } from "@/config/site-contact";
import {
  Eye,
  EyeOff,
  Facebook,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  MessageSquareQuote,
  Phone,
  Plus,
  Save,
  Star,
  Trash2,
  Twitter,
} from "lucide-react";
import { toast } from "sonner";

const EMPTY_FORM = { author_name: "", author_role: "", quote: "", image_url: "" };

export function SiteContentInner() {
  return (
    <div className="space-y-12">
      <TestimonialsSection />
      <SuccessStoriesSection />
      <RoleHeroSection />
      <PageHeroSection />
      <ContactSection />
    </div>
  );
}

export default function AdminSiteContent() {
  return (
    <AppShell
      title="Admin · Site Content"
      subtitle="Testimonials, contact channels and social links — everything the public site shows that isn't a blog post or an event."
    >
      <TestimonialsSection />
      <SuccessStoriesSection />
      <RoleHeroSection />
      <PageHeroSection />
      <ContactSection />
    </AppShell>
  );
}

/* -------------------------------------------------------------------------- */

function TestimonialsSection() {
  const { data: testimonials = [], isLoading } = useAllTestimonials();
  const create = useCreateTestimonial();
  const update = useUpdateTestimonial();
  const remove = useDeleteTestimonial();

  const [form, setForm] = useState(EMPTY_FORM);
  const [showForm, setShowForm] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.author_name.trim() || !form.author_role.trim() || !form.quote.trim()) {
      toast.error("Name, role and quote are all required.");
      return;
    }
    try {
      await create.mutateAsync({
        author_name: form.author_name.trim(),
        author_role: form.author_role.trim(),
        quote: form.quote.trim(),
        image_url: form.image_url.trim() || null,
        order_index: testimonials.length,
      });
      toast.success("Testimonial added.");
      setForm(EMPTY_FORM);
      setShowForm(false);
    } catch (err) {
      toast.error("Could not add it", { description: (err as Error).message });
    }
  };

  const togglePublished = async (t: Testimonial) => {
    try {
      await update.mutateAsync({ id: t.id, patch: { is_published: !t.is_published } });
      toast.success(t.is_published ? "Hidden from the site." : "Now live on the site.");
    } catch (err) {
      toast.error("Could not update it", { description: (err as Error).message });
    }
  };

  const del = async (t: Testimonial) => {
    try {
      await remove.mutateAsync(t.id);
      toast.success("Testimonial deleted.");
    } catch (err) {
      toast.error("Could not delete it", { description: (err as Error).message });
    }
  };

  return (
    <section className="mb-12">
      <SectionTitle
        title="Testimonials"
        subtitle="Shown in the carousel on the homepage. Unpublished ones stay hidden from visitors."
        action={
          <Button
            size="sm"
            onClick={() => setShowForm((v) => !v)}
            className="bg-navy text-white hover:bg-navy/90"
          >
            <Plus className="size-4" /> {showForm ? "Cancel" : "Add testimonial"}
          </Button>
        }
      />

      {showForm && (
        <form onSubmit={submit} className="card-soft mb-4 space-y-4 p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="author_name">Name</Label>
              <Input
                id="author_name"
                value={form.author_name}
                onChange={(e) => setForm((f) => ({ ...f, author_name: e.target.value }))}
                placeholder="e.g. Stephen Macharia"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="author_role">Role</Label>
              <Input
                id="author_role"
                value={form.author_role}
                onChange={(e) => setForm((f) => ({ ...f, author_role: e.target.value }))}
                placeholder="e.g. Co-Founder, TechForge"
              />
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="quote">Quote</Label>
            <Textarea
              id="quote"
              rows={3}
              value={form.quote}
              onChange={(e) => setForm((f) => ({ ...f, quote: e.target.value }))}
              placeholder="What they said about YERH."
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="image_url">Photo URL</Label>
            <Input
              id="image_url"
              value={form.image_url}
              onChange={(e) => setForm((f) => ({ ...f, image_url: e.target.value }))}
              placeholder="https://…  (optional — the card renders without one)"
            />
          </div>
          <LivePreview
            description="exactly how this slide renders on the homepage"
            contentHeight={430}
          >
            <div className="flex h-full items-center justify-center bg-surface/30 px-6 py-8">
              <TestimonialCard
                testimonial={{
                  quote: form.quote.trim() || "Your quote will appear here as you type.",
                  author_name: form.author_name.trim() || "Author name",
                  author_role: form.author_role.trim() || "Role, Organisation",
                  image_url: form.image_url.trim() || null,
                }}
              />
            </div>
          </LivePreview>

          <Button
            type="submit"
            disabled={create.isPending}
            className="bg-gold text-navy hover:bg-gold/90"
          >
            {create.isPending ? "Saving…" : "Save testimonial"}
          </Button>
        </form>
      )}

      {isLoading && <Skeleton className="h-32 rounded-xl" />}

      {!isLoading && testimonials.length === 0 && (
        <EmptyHint>
          <MessageSquareQuote className="mx-auto mb-2 size-6 text-muted-foreground" />
          No testimonials yet.
        </EmptyHint>
      )}

      <div className="space-y-2">
        {testimonials.map((t) => (
          <div key={t.id} className="card-soft flex flex-wrap items-start gap-4 p-4">
            {t.image_url ? (
              <img
                src={t.image_url}
                alt={t.author_name}
                className="size-12 shrink-0 rounded-full object-cover"
              />
            ) : (
              <div className="grid size-12 shrink-0 place-items-center rounded-full bg-navy font-display font-bold text-white">
                {t.author_name.charAt(0)}
              </div>
            )}

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-medium text-navy">{t.author_name}</span>
                <span className="text-xs text-muted-foreground">{t.author_role}</span>
                <Pill tone={t.is_published ? "success" : "warning"}>
                  {t.is_published ? "live" : "hidden"}
                </Pill>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">"{t.quote}"</p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => togglePublished(t)}
                title={t.is_published ? "Hide from the site" : "Publish to the site"}
                className="rounded-lg p-2 text-navy transition-colors hover:bg-navy/5"
              >
                {t.is_published ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
              <button
                onClick={() => del(t)}
                title="Delete"
                className="rounded-lg p-2 text-red-600 transition-colors hover:bg-red-50"
              >
                <Trash2 className="size-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */

const SUCCESS_STORY_EMPTY_FORM = {
  title: "",
  body: "",
  image_url: "",
  tags: "",
  venture_id: "",
};

/** RES-003: content behind the public /showcase page (is_showcase = true). */
function SuccessStoriesSection() {
  const { data: stories = [], isLoading } = useAllSuccessStories();
  const { data: ventures = [] } = useVentures();
  const create = useCreateSuccessStory();
  const update = useUpdateSuccessStory();
  const remove = useDeleteSuccessStory();

  const [form, setForm] = useState(SUCCESS_STORY_EMPTY_FORM);
  const [showForm, setShowForm] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.body.trim()) {
      toast.error("Title and body are both required.");
      return;
    }
    try {
      await create.mutateAsync({
        title: form.title.trim(),
        body: form.body.trim(),
        image_url: form.image_url.trim() || null,
        tags: form.tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        venture_id: form.venture_id || null,
      });
      toast.success("Success story added.");
      setForm(SUCCESS_STORY_EMPTY_FORM);
      setShowForm(false);
    } catch (err) {
      toast.error("Could not add it", { description: (err as Error).message });
    }
  };

  const toggle = async (s: SuccessStory, field: "is_published" | "is_showcase") => {
    try {
      await update.mutateAsync({ id: s.id, patch: { [field]: !s[field] } });
    } catch (err) {
      toast.error("Could not update it", { description: (err as Error).message });
    }
  };

  const del = async (s: SuccessStory) => {
    try {
      await remove.mutateAsync(s.id);
      toast.success("Success story deleted.");
    } catch (err) {
      toast.error("Could not delete it", { description: (err as Error).message });
    }
  };

  return (
    <section className="mb-12">
      <SectionTitle
        title="Success stories & showcase"
        subtitle='Feeds the public "Showcase" page. Only stories marked both published and showcased appear there.'
        action={
          <Button
            size="sm"
            onClick={() => setShowForm((v) => !v)}
            className="bg-navy text-white hover:bg-navy/90"
          >
            <Plus className="size-4" /> {showForm ? "Cancel" : "Add story"}
          </Button>
        }
      />

      {showForm && (
        <form onSubmit={submit} className="card-soft mb-4 space-y-4 p-5">
          <div className="grid gap-2">
            <Label htmlFor="story_title">Title</Label>
            <Input
              id="story_title"
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="e.g. From campus project to a five-person team"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="story_body">Story</Label>
            <Textarea
              id="story_body"
              rows={4}
              value={form.body}
              onChange={(e) => setForm((f) => ({ ...f, body: e.target.value }))}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="story_image">Photo URL</Label>
              <Input
                id="story_image"
                value={form.image_url}
                onChange={(e) => setForm((f) => ({ ...f, image_url: e.target.value }))}
                placeholder="https://…  (optional)"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="story_tags">Tags</Label>
              <Input
                id="story_tags"
                value={form.tags}
                onChange={(e) => setForm((f) => ({ ...f, tags: e.target.value }))}
                placeholder="agritech, incubation graduate"
              />
            </div>
          </div>
          <div className="grid gap-2">
            <Label>Venture (optional)</Label>
            <Select
              value={form.venture_id || "none"}
              onValueChange={(v) => setForm((f) => ({ ...f, venture_id: v === "none" ? "" : v }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="No venture linked" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">No venture linked</SelectItem>
                {ventures.map((v) => (
                  <SelectItem key={v.id} value={v.id}>
                    {v.business_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button
            type="submit"
            disabled={create.isPending}
            className="bg-gold text-navy hover:bg-gold/90"
          >
            {create.isPending ? "Saving…" : "Save story"}
          </Button>
        </form>
      )}

      {isLoading && <Skeleton className="h-32 rounded-xl" />}

      {!isLoading && stories.length === 0 && (
        <EmptyHint>
          <Star className="mx-auto mb-2 size-6 text-muted-foreground" />
          No success stories yet.
        </EmptyHint>
      )}

      <div className="space-y-2">
        {stories.map((s) => (
          <div key={s.id} className="card-soft flex flex-wrap items-start gap-4 p-4">
            {s.image_url ? (
              <img
                src={s.image_url}
                alt={s.title}
                className="size-12 shrink-0 rounded-lg object-cover"
              />
            ) : (
              <div className="grid size-12 shrink-0 place-items-center rounded-lg bg-navy font-display font-bold text-white">
                {s.title.charAt(0)}
              </div>
            )}

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-medium text-navy">{s.title}</span>
                <Pill tone={s.is_published ? "success" : "warning"}>
                  {s.is_published ? "live" : "hidden"}
                </Pill>
                {s.is_showcase && <Pill tone="gold">showcased</Pill>}
              </div>
              <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{s.body}</p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => toggle(s, "is_showcase")}
                title={s.is_showcase ? "Remove from showcase" : "Add to showcase"}
                className={`rounded-lg p-2 transition-colors hover:bg-gold/10 ${s.is_showcase ? "text-gold" : "text-muted-foreground"}`}
              >
                <Star className={`size-4 ${s.is_showcase ? "fill-gold" : ""}`} />
              </button>
              <button
                onClick={() => toggle(s, "is_published")}
                title={s.is_published ? "Hide from the site" : "Publish to the site"}
                className="rounded-lg p-2 text-navy transition-colors hover:bg-navy/5"
              >
                {s.is_published ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
              <button
                onClick={() => del(s)}
                title="Delete"
                className="rounded-lg p-2 text-red-600 transition-colors hover:bg-red-50"
              >
                <Trash2 className="size-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */

const CONTACT_FIELDS: { key: keyof ContactChannels; label: string; helper?: string }[] = [
  { key: "email", label: "Email address", helper: "Used for every mailto: link on the site." },
  {
    key: "phone",
    label: "Phone number",
    helper: "Shown as the display number on the contact page.",
  },
  {
    key: "whatsapp",
    label: "WhatsApp number",
    helper: "Digits only, including country code — e.g. 254768980297.",
  },
  { key: "sms", label: "SMS number", helper: "Used for the sms: link in the navbar." },
  { key: "address", label: "Address", helper: "Line breaks are preserved." },
];

const SOCIAL_FIELDS: { key: keyof SocialLinks; label: string }[] = [
  { key: "linkedin", label: "LinkedIn URL" },
  { key: "instagram", label: "Instagram URL" },
  { key: "facebook", label: "Facebook URL" },
  { key: "twitter", label: "Twitter / X URL" },
];

function ContactSection() {
  const { contact, socials } = useSiteContact();
  const { saveContact, saveSocials, isPending } = useSaveSiteContact();

  const [contactForm, setContactForm] = useState<ContactChannels>(contact);
  const [socialForm, setSocialForm] = useState<SocialLinks>(socials);
  const [loaded, setLoaded] = useState(false);

  // useSiteContact returns defaults until the query resolves; adopt the real
  // values once, without clobbering edits the manager has already typed.
  useEffect(() => {
    if (loaded) return;
    setContactForm(contact);
    setSocialForm(socials);
    setLoaded(true);
  }, [contact, socials, loaded]);

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!contactForm.email.trim()) {
      toast.error("An email address is required — it backs every mailto: link.");
      return;
    }
    try {
      await Promise.all([saveContact(contactForm), saveSocials(socialForm)]);
      toast.success("Saved. The navbar, footer and contact page now use these.");
    } catch (err) {
      toast.error("Could not save", { description: (err as Error).message });
    }
  };

  return (
    <section>
      <SectionTitle
        title="Contact & social channels"
        subtitle="One place for the details that appear in the navbar, the footer and the contact page. Leave a social URL blank to hide that icon."
      />

      <form onSubmit={save} className="card-soft space-y-6 p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          {CONTACT_FIELDS.map(({ key, label, helper }) => (
            <div key={key} className="grid gap-2">
              <Label htmlFor={`contact-${key}`}>{label}</Label>
              {key === "address" ? (
                <Textarea
                  id={`contact-${key}`}
                  rows={2}
                  value={contactForm[key]}
                  onChange={(e) => setContactForm((f) => ({ ...f, [key]: e.target.value }))}
                />
              ) : (
                <Input
                  id={`contact-${key}`}
                  value={contactForm[key]}
                  onChange={(e) => setContactForm((f) => ({ ...f, [key]: e.target.value }))}
                />
              )}
              {helper && <p className="text-xs text-muted-foreground">{helper}</p>}
            </div>
          ))}
        </div>

        <div className="border-t border-border pt-6">
          <h3 className="mb-4 font-display font-semibold text-navy">Social links</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            {SOCIAL_FIELDS.map(({ key, label }) => (
              <div key={key} className="grid gap-2">
                <Label htmlFor={`social-${key}`}>{label}</Label>
                <Input
                  id={`social-${key}`}
                  value={socialForm[key]}
                  onChange={(e) => setSocialForm((f) => ({ ...f, [key]: e.target.value }))}
                  placeholder="https://…"
                />
              </div>
            ))}
          </div>
        </div>

        <LivePreview
          description="the footer bar and contact page, as visitors will see them"
          contentHeight={330}
        >
          <ContactPreview contact={contactForm} socials={socialForm} />
        </LivePreview>

        <Button type="submit" disabled={isPending} className="bg-navy text-white hover:bg-navy/90">
          <Save className="size-4" /> {isPending ? "Saving…" : "Save contact details"}
        </Button>
      </form>
    </section>
  );
}

/* -------------------------------------------------------------------------- */

/**
 * Hero backgrounds for the four "I am…" role pages. Shipped defaults are
 * generic project imagery — this is where real KCA University photography
 * belongs.
 */
function RoleHeroSection() {
  const images = useRoleHeroImages();
  const { save, isPending } = useSaveRoleHeroImages();

  const [form, setForm] = useState<Record<ApplicationType, string>>(images);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (loaded) return;
    setForm(images);
    setLoaded(true);
  }, [images, loaded]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await save(form);
      toast.success("Role page heroes updated.");
    } catch (err) {
      toast.error("Could not save", { description: (err as Error).message });
    }
  };

  return (
    <section className="mb-12">
      <SectionTitle
        title="Role page hero images"
        subtitle="The background photo behind each 'I am…' page header. Paste an image URL — leave one blank to fall back to the shipped default."
      />
      <form onSubmit={submit} className="card-soft space-y-4 p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          {APPLICATION_TYPES.map((type) => (
            <div key={type} className="grid gap-2">
              <Label htmlFor={`hero-${type}`}>{APPLICATION_CONFIG[type].label}</Label>
              <div className="flex items-center gap-3">
                <img
                  src={form[type]}
                  alt=""
                  className="size-12 shrink-0 rounded-lg border border-border object-cover"
                />
                <Input
                  id={`hero-${type}`}
                  value={form[type]}
                  onChange={(e) => setForm((f) => ({ ...f, [type]: e.target.value }))}
                  placeholder="https://…"
                />
              </div>
            </div>
          ))}
        </div>
        <LivePreview description="the hero on each role page" contentHeight={300}>
          <div className="grid h-full grid-cols-2">
            {APPLICATION_TYPES.map((type) => (
              <div key={type} className="relative overflow-hidden bg-navy text-white">
                <img
                  src={form[type]}
                  alt=""
                  aria-hidden="true"
                  className="absolute inset-0 size-full object-cover opacity-60 mix-blend-overlay"
                />
                <div className="absolute inset-0 bg-linear-to-t from-navy via-navy/80 to-navy/50" />
                <div className="relative p-5">
                  <div className="text-[10px] font-semibold uppercase tracking-widest text-gold">
                    {APPLICATION_CONFIG[type].label}
                  </div>
                  <div className="mt-1.5 font-display text-lg font-bold leading-tight">
                    {APPLICATION_CONFIG[type].tagline}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </LivePreview>

        <Button type="submit" disabled={isPending} className="bg-navy text-white hover:bg-navy/90">
          <Save className="size-4" /> {isPending ? "Saving…" : "Save hero images"}
        </Button>
      </form>
    </section>
  );
}

/* -------------------------------------------------------------------------- */

/** Mirrors the footer social bar and the contact page rows for the preview. */
function ContactPreview({ contact, socials }: { contact: ContactChannels; socials: SocialLinks }) {
  const socialIcons = [
    { url: socials.linkedin, Icon: Linkedin, label: "LinkedIn" },
    { url: socials.instagram, Icon: Instagram, label: "Instagram" },
    { url: socials.facebook, Icon: Facebook, label: "Facebook" },
    { url: socials.twitter, Icon: Twitter, label: "Twitter" },
  ].filter((s) => s.url.trim());

  return (
    <div className="h-full bg-background">
      {/* Footer "connect with us" bar */}
      <div className="flex items-center justify-end gap-6 bg-navy px-6 py-4 text-white/70">
        <span className="text-xs font-bold uppercase tracking-widest">Connect with us</span>
        {socialIcons.length === 0 ? (
          <span className="text-xs italic text-white/40">no social links set</span>
        ) : (
          socialIcons.map(({ Icon, label }) => (
            <Icon key={label} size={20} className="text-gold" aria-label={label} />
          ))
        )}
      </div>

      {/* Contact page rows */}
      <div className="space-y-4 p-6">
        {[
          { Icon: Mail, title: "Email Us", value: contact.email, href: `mailto:${contact.email}` },
          {
            Icon: Phone,
            title: "Call / WhatsApp",
            value: contact.phone,
            href: whatsappUrl(contact.whatsapp),
          },
          { Icon: MapPin, title: "Visit Us", value: contact.address, href: null },
        ].map(({ Icon, title, value, href }) => (
          <div key={title} className="flex items-start gap-3">
            <div className="rounded-2xl bg-gold/10 p-2.5 text-gold">
              <Icon className="size-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-navy">{title}</h3>
              <p className="truncate whitespace-pre-line text-sm text-muted-foreground">
                {value || <span className="italic">not set</span>}
              </p>
              {href && <p className="truncate text-[10px] text-muted-foreground/60">{href}</p>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */

const PAGE_HERO_FIELDS: { key: keyof PageHeroImages; label: string }[] = [
  { key: "community", label: "Community page" },
  { key: "education", label: "Education Hub" },
];

/** Hero backgrounds for the public Community and Education pages. */
function PageHeroSection() {
  const images = usePageHeroImages();
  const { save, isPending } = useSavePageHeroImages();

  const [form, setForm] = useState<PageHeroImages>(images);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (loaded) return;
    setForm(images);
    setLoaded(true);
  }, [images, loaded]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await save(form);
      toast.success("Page heroes updated.");
    } catch (err) {
      toast.error("Could not save", { description: (err as Error).message });
    }
  };

  return (
    <section className="mb-12">
      <SectionTitle
        title="Public page hero images"
        subtitle="Background photos behind the Community and Education Hub headers. Leave blank to fall back to the shipped default."
      />
      <form onSubmit={submit} className="card-soft space-y-4 p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          {PAGE_HERO_FIELDS.map(({ key, label }) => (
            <div key={key} className="grid gap-2">
              <Label htmlFor={`pagehero-${key}`}>{label}</Label>
              <div className="flex items-center gap-3">
                <img
                  src={form[key]}
                  alt=""
                  className="size-12 shrink-0 rounded-lg border border-border object-cover"
                />
                <Input
                  id={`pagehero-${key}`}
                  value={form[key]}
                  onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                  placeholder="https://…"
                />
              </div>
            </div>
          ))}
        </div>

        <LivePreview description="the hero on each page" contentHeight={260}>
          <div className="grid h-full grid-cols-2">
            {PAGE_HERO_FIELDS.map(({ key, label }) => (
              <div key={key} className="relative overflow-hidden bg-navy text-white">
                <img
                  src={form[key]}
                  alt=""
                  aria-hidden="true"
                  className="absolute inset-0 size-full object-cover opacity-60 mix-blend-overlay"
                />
                <div className="absolute inset-0 bg-linear-to-t from-navy via-navy/80 to-navy/50" />
                <div className="relative p-5">
                  <div className="text-[10px] font-semibold uppercase tracking-widest text-gold">
                    {label}
                  </div>
                  <div className="mt-1.5 font-display text-lg font-bold leading-tight">
                    Hero headline sits here
                  </div>
                </div>
              </div>
            ))}
          </div>
        </LivePreview>

        <Button type="submit" disabled={isPending} className="bg-navy text-white hover:bg-navy/90">
          <Save className="size-4" /> {isPending ? "Saving…" : "Save page heroes"}
        </Button>
      </form>
    </section>
  );
}
