import { useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Pill, EmptyHint, SectionTitle } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/app/auth-context";
import { useAdminResources, useCreateResource } from "@/hooks/useResources";
import {
  useAdminCms,
  useCreateBanner,
  useToggleBanner,
  useCreateAnnouncement,
  useCreateFaq,
} from "@/hooks/useCms";
import { Plus, FileText, Image, Megaphone, HelpCircle } from "lucide-react";
import { toast } from "sonner";

export default function AdminResourcesCms() {
  const { user } = useAuth();
  const { data: resources = [], isLoading: resourcesLoading } = useAdminResources();
  const createResource = useCreateResource();
  const { data: cms, isLoading: cmsLoading } = useAdminCms();
  const createBanner = useCreateBanner();
  const toggleBanner = useToggleBanner();
  const createAnnouncement = useCreateAnnouncement();
  const createFaq = useCreateFaq();

  const [resourceTitle, setResourceTitle] = useState("");
  const [resourceCategory, setResourceCategory] = useState("template");
  const [resourceUrl, setResourceUrl] = useState("");

  const [bannerTitle, setBannerTitle] = useState("");
  const [bannerSubtitle, setBannerSubtitle] = useState("");
  const [bannerLink, setBannerLink] = useState("");

  const [announcementTitle, setAnnouncementTitle] = useState("");
  const [announcementBody, setAnnouncementBody] = useState("");

  const [faqQuestion, setFaqQuestion] = useState("");
  const [faqAnswer, setFaqAnswer] = useState("");

  const addResource = async () => {
    if (!resourceTitle.trim() || !resourceUrl.trim() || !user) return;
    try {
      await createResource.mutateAsync({
        title: resourceTitle,
        category: resourceCategory,
        file_url: resourceUrl,
        uploaded_by: user.id,
      });
      toast.success("Resource added");
      setResourceTitle("");
      setResourceUrl("");
    } catch (err) {
      toast.error("Couldn't add resource", { description: (err as Error).message });
    }
  };

  const addBanner = async () => {
    if (!bannerTitle.trim()) return;
    try {
      await createBanner.mutateAsync({
        title: bannerTitle,
        subtitle: bannerSubtitle,
        link_url: bannerLink,
        placement: "homepage_hero",
      });
      toast.success("Banner published");
      setBannerTitle("");
      setBannerSubtitle("");
      setBannerLink("");
    } catch (err) {
      toast.error("Couldn't add banner", { description: (err as Error).message });
    }
  };

  const addAnnouncement = async () => {
    if (!announcementTitle.trim() || !announcementBody.trim()) return;
    try {
      await createAnnouncement.mutateAsync({
        title: announcementTitle,
        body: announcementBody,
        audience: "all",
      });
      toast.success("Announcement posted");
      setAnnouncementTitle("");
      setAnnouncementBody("");
    } catch (err) {
      toast.error("Couldn't post announcement", { description: (err as Error).message });
    }
  };

  const addFaq = async () => {
    if (!faqQuestion.trim() || !faqAnswer.trim()) return;
    try {
      await createFaq.mutateAsync({
        question: faqQuestion,
        answer: faqAnswer,
        category: "general",
      });
      toast.success("FAQ added");
      setFaqQuestion("");
      setFaqAnswer("");
    } catch (err) {
      toast.error("Couldn't add FAQ", { description: (err as Error).message });
    }
  };

  return (
    <AppShell
      title="Admin · Resources & CMS"
      subtitle="The resource library, homepage banners, announcements and FAQs — all editable without a code deploy."
    >
      <section>
        <SectionTitle title="Resource library" />
        <div className="card-soft mb-4 flex flex-wrap gap-2 p-4">
          <Input
            placeholder="Title"
            value={resourceTitle}
            onChange={(e) => setResourceTitle(e.target.value)}
            className="flex-1 min-w-40"
          />
          <Input
            placeholder="Category"
            value={resourceCategory}
            onChange={(e) => setResourceCategory(e.target.value)}
            className="w-36"
          />
          <Input
            placeholder="File URL"
            value={resourceUrl}
            onChange={(e) => setResourceUrl(e.target.value)}
            className="flex-1 min-w-40"
          />
          <Button
            onClick={addResource}
            disabled={createResource.isPending}
            className="bg-navy text-navy-foreground hover:bg-navy/90"
          >
            <Plus className="size-4" /> Add
          </Button>
        </div>
        {resourcesLoading ? (
          <Skeleton className="h-32 rounded-xl" />
        ) : resources.length === 0 ? (
          <EmptyHint>No resources yet.</EmptyHint>
        ) : (
          <div className="grid gap-2 md:grid-cols-2">
            {resources.map((r) => (
              <div key={r.id} className="card-soft flex items-center gap-3 p-3">
                <FileText className="size-4 text-gold" />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium text-navy">{r.title}</div>
                  <div className="text-xs text-muted-foreground">{r.category}</div>
                </div>
                <Pill tone={r.is_published ? "success" : "warning"}>
                  {r.is_published ? "Published" : "Draft"}
                </Pill>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="mt-10">
        <SectionTitle title="Homepage banners" />
        <div className="card-soft mb-4 flex flex-wrap gap-2 p-4">
          <Input
            placeholder="Headline"
            value={bannerTitle}
            onChange={(e) => setBannerTitle(e.target.value)}
            className="flex-1 min-w-40"
          />
          <Input
            placeholder="Subtitle"
            value={bannerSubtitle}
            onChange={(e) => setBannerSubtitle(e.target.value)}
            className="flex-1 min-w-40"
          />
          <Input
            placeholder="Link URL (optional)"
            value={bannerLink}
            onChange={(e) => setBannerLink(e.target.value)}
            className="w-48"
          />
          <Button
            onClick={addBanner}
            disabled={createBanner.isPending}
            className="bg-navy text-navy-foreground hover:bg-navy/90"
          >
            <Plus className="size-4" /> Publish
          </Button>
        </div>
        {cmsLoading ? (
          <Skeleton className="h-24 rounded-xl" />
        ) : (
          <div className="space-y-2">
            {(cms?.banners ?? []).map((b) => (
              <div key={b.id} className="card-soft flex items-center justify-between p-3">
                <div className="flex items-center gap-3">
                  <Image className="size-4 text-gold" />
                  <div>
                    <div className="text-sm font-medium text-navy">{b.title}</div>
                    <div className="text-xs text-muted-foreground">{b.subtitle}</div>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => toggleBanner.mutate({ id: b.id, is_active: !b.is_active })}
                  disabled={toggleBanner.isPending}
                >
                  {b.is_active ? "Deactivate" : "Activate"}
                </Button>
              </div>
            ))}
            {(cms?.banners ?? []).length === 0 && <EmptyHint>No banners yet.</EmptyHint>}
          </div>
        )}
      </section>

      <section className="mt-10">
        <SectionTitle title="Announcements" />
        <div className="card-soft mb-4 space-y-2 p-4">
          <Input
            placeholder="Title"
            value={announcementTitle}
            onChange={(e) => setAnnouncementTitle(e.target.value)}
          />
          <Textarea
            placeholder="Message"
            value={announcementBody}
            onChange={(e) => setAnnouncementBody(e.target.value)}
            rows={2}
          />
          <Button
            onClick={addAnnouncement}
            disabled={createAnnouncement.isPending}
            className="bg-navy text-navy-foreground hover:bg-navy/90"
          >
            <Megaphone className="size-4" /> Post announcement
          </Button>
        </div>
        <div className="space-y-2">
          {(cms?.announcements ?? []).map((a) => (
            <div key={a.id} className="card-soft p-3">
              <div className="text-sm font-medium text-navy">{a.title}</div>
              <p className="text-xs text-muted-foreground">{a.body}</p>
            </div>
          ))}
          {(cms?.announcements ?? []).length === 0 && <EmptyHint>No announcements yet.</EmptyHint>}
        </div>
      </section>

      <section className="mt-10">
        <SectionTitle title="FAQs" />
        <div className="card-soft mb-4 space-y-2 p-4">
          <Input
            placeholder="Question"
            value={faqQuestion}
            onChange={(e) => setFaqQuestion(e.target.value)}
          />
          <Textarea
            placeholder="Answer"
            value={faqAnswer}
            onChange={(e) => setFaqAnswer(e.target.value)}
            rows={2}
          />
          <Button
            onClick={addFaq}
            disabled={createFaq.isPending}
            className="bg-navy text-navy-foreground hover:bg-navy/90"
          >
            <HelpCircle className="size-4" /> Add FAQ
          </Button>
        </div>
        <div className="space-y-2">
          {(cms?.faqs ?? []).map((f) => (
            <div key={f.id} className="card-soft p-3">
              <div className="text-sm font-medium text-navy">{f.question}</div>
              <p className="text-xs text-muted-foreground">{f.answer}</p>
            </div>
          ))}
          {(cms?.faqs ?? []).length === 0 && <EmptyHint>No FAQs yet.</EmptyHint>}
        </div>
      </section>
    </AppShell>
  );
}
