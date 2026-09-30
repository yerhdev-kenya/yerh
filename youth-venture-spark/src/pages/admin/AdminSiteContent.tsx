import { AppImage, ImageUploadField } from "@/components/shared";
import {
  useAdminCms,
  useCreateAnnouncement,
  useUpdateAnnouncement,
  useDeleteAnnouncement,
} from "@/hooks/useCms";
import { Switch } from "@/components/ui/switch";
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
  Pencil,
} from "lucide-react";
import { toast } from "sonner";

const EMPTY_FORM = { author_name: "", author_role: "", quote: "", image_url: "" };

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useCreateFaq, useUpdateFaq, useDeleteFaq } from "@/hooks/useCms";

function PaymentSettingsSection() {
  const { data: config, isLoading } = useSiteSetting('payment_modal_config', {
    enabled: true,
    title: 'Complete Payment',
    description: 'You are paying for {itemName}. This is a sandbox environment. No real money will be charged.',
    fake_price: 25000,
  });
  const upsert = useUpsertSiteSetting();
  const [enabled, setEnabled] = useState(true);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState(25000);

  useEffect(() => {
    if (config) {
      setEnabled(config.enabled ?? true);
      setTitle(config.title ?? 'Complete Payment');
      setDescription(config.description ?? 'You are paying for {itemName}. This is a sandbox environment. No real money will be charged.');
      setPrice(config.fake_price ?? 25000);
    }
  }, [config]);

  const handleSave = () => {
    upsert.mutate({
      key: 'payment_modal_config',
      value: { enabled, title, description, fake_price: price },
    });
  };

  if (isLoading) return <Skeleton className="h-40 w-full" />;

  return (
    <section>
      <div className="flex items-center justify-between mb-6">
        <SectionTitle title="Payment Modal Config" subtitle="Manage fake payment modal settings" />
        <Button onClick={handleSave} disabled={upsert.isPending} className="bg-gold text-navy hover:bg-gold/90">
          {upsert.isPending ? 'Saving...' : 'Save Settings'}
        </Button>
      </div>
      <div className="card-soft p-6 space-y-6 max-w-2xl">
        <div className="flex items-center justify-between border-b pb-4">
          <div>
            <Label className="text-base text-navy font-bold">Enable Fake Payments</Label>
            <p className="text-sm text-muted-foreground">Turn fake payment modals on or off across the site.</p>
          </div>
          <Switch checked={enabled} onCheckedChange={setEnabled} />
        </div>
        <div className="space-y-2">
          <Label>Modal Title</Label>
          <Input value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>Modal Description</Label>
          <Textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} />
          <p className="text-xs text-muted-foreground">Use {itemName} to inject the dynamically requested item name.</p>
        </div>
        <div className="space-y-2">
          <Label>Default Fake Price (If not overridden)</Label>
          <Input type="number" value={price} onChange={(e) => setPrice(Number(e.target.value))} />
        </div>
      </div>
    </section>
  );
}

export function SiteContentInner() {
  return (
    <Tabs defaultValue="stories" className="w-full">
      <TabsList className="mb-6 w-full justify-start border-b border-border bg-transparent p-0 rounded-none h-auto overflow-x-auto overflow-y-hidden">
        <TabsTrigger
          value="stories"
          className="rounded-none border-b-2 border-transparent data-[state=active]:border-gold data-[state=active]:bg-transparent data-[state=active]:shadow-none pb-2 text-base whitespace-nowrap"
        >
          Success Stories
        </TabsTrigger>
        <TabsTrigger
          value="testimonials"
          className="rounded-none border-b-2 border-transparent data-[state=active]:border-gold data-[state=active]:bg-transparent data-[state=active]:shadow-none pb-2 text-base whitespace-nowrap"
        >
          Testimonials
        </TabsTrigger>
        <TabsTrigger
          value="announcements"
          className="rounded-none border-b-2 border-transparent data-[state=active]:border-gold data-[state=active]:bg-transparent data-[state=active]:shadow-none pb-2 text-base whitespace-nowrap"
        >
          Announcements
        </TabsTrigger>
        <TabsTrigger
          value="contact"
          className="rounded-none border-b-2 border-transparent data-[state=active]:border-gold data-[state=active]:bg-transparent data-[state=active]:shadow-none pb-2 text-base whitespace-nowrap"
        >
          Contact & Socials
        </TabsTrigger>
        <TabsTrigger
          value="faqs"
          className="rounded-none border-b-2 border-transparent data-[state=active]:border-gold data-[state=active]:bg-transparent data-[state=active]:shadow-none pb-2 text-base whitespace-nowrap"
        >
          FAQs
        </TabsTrigger>
        <TabsTrigger
          value="payments"
          className="rounded-none border-b-2 border-transparent data-[state=active]:border-gold data-[state=active]:bg-transparent data-[state=active]:shadow-none pb-2 text-base whitespace-nowrap"
        >
          Fake Payments
        </TabsTrigger>
      </TabsList>

      <TabsContent value="stories" className="mt-0 space-y-12 outline-none">
        <SuccessStoriesSection />
      </TabsContent>
      <TabsContent value="testimonials" className="mt-0 space-y-12 outline-none">
        <TestimonialsSection />
      </TabsContent>
      <TabsContent value="announcements" className="mt-0 space-y-12 outline-none">
        <AnnouncementsSection />
      </TabsContent>
      <TabsContent value="contact" className="mt-0 space-y-12 outline-none">
        <ContactSection />
      </TabsContent>
      <TabsContent value="faqs" className="mt-0 space-y-12 outline-none">
        <FaqsSection />
      </TabsContent>
      <TabsContent value="payments" className="mt-0 space-y-12 outline-none">
        <PaymentSettingsSection />
      </TabsContent>
    </Tabs>
  );
}

export default function AdminSiteContent() {
  return (
    <AppShell
      title="Admin · Front Site"
      subtitle="Success stories, testimonials, FAQs, contact channels and social links."
    >
      <SiteContentInner />
    </AppShell>
  );
}

/* -------------------------------------------------------------------------- */

/* -------------------------------------------------------------------------- */
/* Announcements                                                              */
/* -------------------------------------------------------------------------- */

function AnnouncementsSection() {
  const { data: adminCms } = useAdminCms();
  const announcements = adminCms?.announcements ?? [];
  const create = useCreateAnnouncement();
  const update = useUpdateAnnouncement();
  const remove = useDeleteAnnouncement();

  const EMPTY_FORM = {
    title: "",
    body: "",
    audience: "all" as "all" | "founder" | "mentor" | "investor" | "partner",
  };
  const [form, setForm] = useState(EMPTY_FORM);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setShowForm(true);
  };

  const openEdit = (a: any) => {
    setForm({
      title: a.title,
      body: a.body,
      audience: a.audience as any,
    });
    setEditingId(a.id);
    setShowForm(true);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.body.trim()) {
      toast.error("Title and body are required.");
      return;
    }
    try {
      if (editingId) {
        await update.mutateAsync({
          id: editingId,
          patch: {
            title: form.title.trim(),
            body: form.body.trim(),
            audience: form.audience,
          },
        });
        toast.success("Announcement updated.");
      } else {
        await create.mutateAsync({
          title: form.title.trim(),
          body: form.body.trim(),
          audience: form.audience,
        });
        toast.success("Announcement created.");
      }
      setForm(EMPTY_FORM);
      setShowForm(false);
      setEditingId(null);
    } catch (err) {
      toast.error("Could not save it", { description: (err as Error).message });
    }
  };

  const toggleActive = async (a: any) => {
    try {
      await update.mutateAsync({ id: a.id, patch: { is_active: !a.is_active } });
      toast.success(a.is_active ? "Announcement deactivated." : "Announcement activated.");
    } catch (err) {
      toast.error("Could not update it", { description: (err as Error).message });
    }
  };

  const del = async (a: any) => {
    if (!confirm("Are you sure you want to delete this announcement?")) return;
    try {
      await remove.mutateAsync(a.id);
      toast.success("Announcement deleted.");
    } catch (err) {
      toast.error("Could not delete it", { description: (err as Error).message });
    }
  };

  return (
    <section className="mb-12">
      <SectionTitle
        title="Site Announcements"
        subtitle="Global alerts displayed at the top of the dashboard for specific audiences."
        action={
          <Button
            size="sm"
            onClick={
              showForm
                ? () => {
                    setShowForm(false);
                    setEditingId(null);
                  }
                : openCreate
            }
            className="bg-navy text-white hover:bg-navy/90"
          >
            <Plus className="size-4 mr-2" /> {showForm ? "Cancel" : "New announcement"}
          </Button>
        }
      />

      {showForm && (
        <form
          onSubmit={submit}
          className="card-soft mb-4 space-y-4 p-5 animate-in fade-in slide-in-from-top-2 border-gold/30"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="ann_title">Title</Label>
              <Input
                id="ann_title"
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="e.g. Scheduled Maintenance"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="ann_audience">Audience</Label>
              <select
                id="ann_audience"
                value={form.audience}
                onChange={(e) => setForm((f) => ({ ...f, audience: e.target.value as any }))}
                className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="all">Everyone</option>
                <option value="founder">Founders</option>
                <option value="mentor">Mentors</option>
                <option value="investor">Investors</option>
                <option value="partner">Partners</option>
              </select>
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="ann_body">Message</Label>
            <Textarea
              id="ann_body"
              rows={2}
              value={form.body}
              onChange={(e) => setForm((f) => ({ ...f, body: e.target.value }))}
              placeholder="Short, actionable message..."
            />
          </div>
          <div className="flex justify-end pt-2">
            <Button type="submit" className="bg-navy text-white hover:bg-navy/90">
              {editingId ? "Save Changes" : "Create Announcement"}
            </Button>
          </div>
        </form>
      )}

      {announcements.length === 0 ? (
        <EmptyHint>No announcements configured.</EmptyHint>
      ) : (
        <div className="card-soft overflow-x-auto border border-border/50 shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-muted/30 text-xs uppercase tracking-wider text-muted-foreground border-b border-border/50">
              <tr>
                <th className="px-6 py-4 text-left font-semibold">Title</th>
                <th className="px-6 py-4 text-left font-semibold">Audience</th>
                <th className="px-6 py-4 text-left font-semibold">Status</th>
                <th className="px-6 py-4 text-right"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {announcements.map((a: any) => (
                <tr key={a.id} className="hover:bg-muted/20 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="font-bold text-navy">{a.title}</div>
                    <div className="text-xs text-muted-foreground truncate max-w-sm mt-1">
                      {a.body}
                    </div>
                  </td>
                  <td className="px-6 py-4 capitalize">{a.audience}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <Switch checked={a.is_active} onCheckedChange={() => toggleActive(a)} />
                      <span className="text-xs font-medium text-muted-foreground">
                        {a.is_active ? "Active" : "Inactive"}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(a)}>
                        <Pencil className="size-4 text-navy" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => del(a)}>
                        <Trash2 className="size-4 text-destructive" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function TestimonialsSection() {
  const { data: testimonials = [], isLoading } = useAllTestimonials();
  const create = useCreateTestimonial();
  const update = useUpdateTestimonial();
  const remove = useDeleteTestimonial();

  const EMPTY_FORM = { author_name: "", author_role: "", quote: "", image_url: "" };
  const [form, setForm] = useState(EMPTY_FORM);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setShowForm(true);
  };

  const openEdit = (t: Testimonial) => {
    setForm({
      author_name: t.author_name,
      author_role: t.author_role,
      quote: t.quote,
      image_url: t.image_url || "",
    });
    setEditingId(t.id);
    setShowForm(true);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.author_name.trim() || !form.author_role.trim() || !form.quote.trim()) {
      toast.error("Name, role and quote are all required.");
      return;
    }
    try {
      if (editingId) {
        await update.mutateAsync({
          id: editingId,
          patch: {
            author_name: form.author_name.trim(),
            author_role: form.author_role.trim(),
            quote: form.quote.trim(),
            image_url: form.image_url.trim() || null,
          },
        });
        toast.success("Testimonial updated.");
      } else {
        await create.mutateAsync({
          author_name: form.author_name.trim(),
          author_role: form.author_role.trim(),
          quote: form.quote.trim(),
          image_url: form.image_url.trim() || null,
          order_index: testimonials.length,
        });
        toast.success("Testimonial added.");
      }
      setForm(EMPTY_FORM);
      setShowForm(false);
      setEditingId(null);
    } catch (err) {
      toast.error("Could not save it", { description: (err as Error).message });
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
            onClick={
              showForm
                ? () => {
                    setShowForm(false);
                    setEditingId(null);
                  }
                : openCreate
            }
            className="bg-navy text-white hover:bg-navy/90"
          >
            <Plus className="size-4 mr-2" /> {showForm ? "Cancel" : "Add testimonial"}
          </Button>
        }
      />

      {showForm && (
        <form
          onSubmit={submit}
          className="card-soft mb-4 space-y-4 p-5 animate-in fade-in slide-in-from-top-2"
        >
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
            <Label>Avatar Photo (Optional)</Label>
            <div className="space-y-4 rounded-xl border border-border bg-muted/10 p-4">
              <ImageUploadField
                label=""
                value={form.image_url}
                onChange={(url) => setForm((f) => ({ ...f, image_url: url || "" }))}
                scope="cms"
                hint="Upload a professional headshot from your device."
              />

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-border" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-background px-2 text-muted-foreground font-semibold">
                    Or paste a link
                  </span>
                </div>
              </div>

              <Input
                id="image_url"
                value={form.image_url}
                onChange={(e) => setForm((f) => ({ ...f, image_url: e.target.value }))}
                placeholder="https://example.com/avatar.jpg"
              />
            </div>
          </div>
          <div className="flex justify-end pt-2">
            <Button type="submit" className="bg-navy text-white hover:bg-navy/90">
              {editingId ? "Save Changes" : "Create Testimonial"}
            </Button>
          </div>
        </form>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {testimonials.map((t) => (
          <div
            key={t.id}
            className="card-soft flex flex-col justify-between p-5 text-sm shadow-sm group"
          >
            <div>
              <p className="font-medium italic text-muted-foreground">"{t.quote}"</p>
              <div className="mt-4 flex items-center gap-3">
                <div className="size-10 overflow-hidden rounded-full bg-muted">
                  {t.image_url && <AppImage src={t.image_url} alt="" />}
                </div>
                <div>
                  <div className="font-bold text-navy">{t.author_name}</div>
                  <div className="text-xs text-muted-foreground">{t.author_role}</div>
                </div>
              </div>
            </div>
            <div className="mt-6 flex items-center justify-between border-t border-border/50 pt-4">
              <div className="flex items-center gap-2">
                <Switch
                  checked={t.is_published}
                  onCheckedChange={() => togglePublished(t)}
                  aria-label="Toggle publish"
                />
                <span className="text-xs text-muted-foreground">
                  {t.is_published ? "Live" : "Hidden"}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <Button variant="ghost" size="icon" onClick={() => openEdit(t)} className="size-8">
                  <Pencil className="size-4 text-muted-foreground group-hover:text-navy" />
                </Button>
                <Button variant="ghost" size="icon" onClick={() => del(t)} className="size-8">
                  <Trash2 className="size-4 text-muted-foreground group-hover:text-destructive" />
                </Button>
              </div>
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
        is_published: true,
      });
      toast.success("Success story added — now live on the Showcase page.");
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
              <Label>Photo (Optional)</Label>
              <div className="space-y-4 rounded-xl border border-border bg-muted/10 p-4">
                <ImageUploadField
                  label=""
                  value={form.image_url}
                  onChange={(url) => setForm((f) => ({ ...f, image_url: url || "" }))}
                  scope="cms"
                  hint="Upload a professional photo from your device."
                />
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-border" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-background px-2 text-muted-foreground font-semibold">
                      Or paste a link
                    </span>
                  </div>
                </div>
                <Input
                  id="story_image"
                  value={form.image_url}
                  onChange={(e) => setForm((f) => ({ ...f, image_url: e.target.value }))}
                  placeholder="https://…  (optional)"
                />
              </div>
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
              <AppImage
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
/* FAQs                                                                       */
/* -------------------------------------------------------------------------- */

function FaqsSection() {
  const { data: cms } = useAdminCms();
  const createFaq = useCreateFaq();
  const updateFaq = useUpdateFaq();
  const deleteFaq = useDeleteFaq();

  const EMPTY_FORM = { question: "", answer: "" };
  const [form, setForm] = useState(EMPTY_FORM);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setShowForm(true);
  };

  const openEdit = (f: any) => {
    setForm({
      question: f.question,
      answer: f.answer,
    });
    setEditingId(f.id);
    setShowForm(true);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.question.trim() || !form.answer.trim()) {
      toast.error("Question and answer are required.");
      return;
    }
    try {
      if (editingId) {
        await updateFaq.mutateAsync({
          id: editingId,
          patch: {
            question: form.question.trim(),
            answer: form.answer.trim(),
          },
        });
        toast.success("FAQ updated.");
      } else {
        await createFaq.mutateAsync({
          question: form.question.trim(),
          answer: form.answer.trim(),
          category: "general",
        });
        toast.success("FAQ created.");
      }
      setForm(EMPTY_FORM);
      setShowForm(false);
      setEditingId(null);
    } catch (err) {
      toast.error("Could not save it", { description: (err as Error).message });
    }
  };

  const del = async (f: any) => {
    if (!confirm("Are you sure you want to delete this FAQ?")) return;
    try {
      await deleteFaq.mutateAsync(f.id);
      toast.success("FAQ deleted.");
    } catch (err) {
      toast.error("Could not delete it", { description: (err as Error).message });
    }
  };

  const faqs = cms?.faqs ?? [];

  return (
    <section className="mb-12">
      <SectionTitle
        title="Frequently Asked Questions"
        subtitle="Manage the FAQs shown on the public Help & FAQs page."
        action={
          <Button
            size="sm"
            onClick={
              showForm
                ? () => {
                    setShowForm(false);
                    setEditingId(null);
                  }
                : openCreate
            }
            className="bg-navy text-white hover:bg-navy/90"
          >
            <Plus className="size-4 mr-2" /> {showForm ? "Cancel" : "Add FAQ"}
          </Button>
        }
      />

      {showForm && (
        <form
          onSubmit={submit}
          className="card-soft mb-4 space-y-4 p-5 animate-in fade-in slide-in-from-top-2"
        >
          <div className="grid gap-2">
            <Label htmlFor="faq_question">Question</Label>
            <Input
              id="faq_question"
              value={form.question}
              onChange={(e) => setForm((f) => ({ ...f, question: e.target.value }))}
              placeholder="e.g. How do I apply for the incubation program?"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="faq_answer">Answer</Label>
            <Textarea
              id="faq_answer"
              rows={4}
              value={form.answer}
              onChange={(e) => setForm((f) => ({ ...f, answer: e.target.value }))}
              placeholder="Provide a clear, helpful answer..."
            />
          </div>
          <div className="flex justify-end pt-2">
            <Button
              type="submit"
              disabled={createFaq.isPending || updateFaq.isPending}
              className="bg-navy text-white hover:bg-navy/90"
            >
              {editingId ? "Save Changes" : "Create FAQ"}
            </Button>
          </div>
        </form>
      )}

      {faqs.length === 0 ? (
        <EmptyHint>No FAQs configured.</EmptyHint>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {faqs.map((f: any) => (
            <div
              key={f.id}
              className="card-soft flex flex-col justify-between p-5 text-sm shadow-sm group"
            >
              <div>
                <div className="font-bold text-navy text-base">{f.question}</div>
                <p className="mt-2 text-muted-foreground">{f.answer}</p>
              </div>
              <div className="mt-6 flex items-center justify-end border-t border-border/50 pt-4">
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => openEdit(f)}
                    className="size-8"
                  >
                    <Pencil className="size-4 text-muted-foreground group-hover:text-navy" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => del(f)} className="size-8">
                    <Trash2 className="size-4 text-muted-foreground group-hover:text-destructive" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

