import { useState, type ReactNode } from "react";
import { AppShell } from "@/components/layout/AppShell";
import {
  Pill,
  EmptyHint,
  SectionTitle,
  ImageUploadField,
  DocumentUploadField,
} from "@/components/shared";
import { LivePreview } from "@/components/admin/LivePreview";
import type { Banner } from "@/lib/rows";

type BannerPlacement = Banner["placement"];

const BANNER_PLACEMENTS: { value: BannerPlacement; label: string }[] = [
  { value: "homepage_hero", label: "Homepage hero" },
  { value: "homepage_secondary", label: "Homepage secondary" },
  { value: "opportunities_hero", label: "Opportunities hero" },
  { value: "about_hero", label: "About page hero" },
  { value: "dashboard", label: "Dashboard" },
];
import {
  Dialog,
  DialogContent,
  DialogTrigger,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { AnnouncementsModal } from "@/components/admin/AnnouncementsModal";
import { FaqsModal } from "@/components/admin/FaqsModal";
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
  useDeleteAnnouncement,
  useCreateFaq,
  useDeleteFaq,
  useSiteSetting,
  useUpsertSiteSetting,
} from "@/hooks/useCms";

import {
  Plus,
  FileText,
  Image,
  Megaphone,
  HelpCircle,
  Save,
  Trash2,
  Users,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";

export default function AdminResourcesCms() {
  const { user } = useAuth();
  const { data: resources = [], isLoading: resourcesLoading } = useAdminResources();
  const createResource = useCreateResource();
  const { data: cms, isLoading: cmsLoading } = useAdminCms();
  const createBanner = useCreateBanner();
  const toggleBanner = useToggleBanner();
  const createAnnouncement = useCreateAnnouncement();
  const deleteAnnouncement = useDeleteAnnouncement();
  const createFaq = useCreateFaq();

  const [resourceTitle, setResourceTitle] = useState("");
  const [resourceCategory, setResourceCategory] = useState("template");
  const [resourceUrl, setResourceUrl] = useState("");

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
        <div className="card-soft mb-4 space-y-3 p-4">
          <div className="flex flex-wrap gap-2">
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
          </div>

          <DocumentUploadField
            label="Resource file"
            scope="cms"
            value={resourceUrl && !/^https?:\/\//i.test(resourceUrl) ? resourceUrl : null}
            onChange={(path) => setResourceUrl(path ?? "")}
            hint="Upload the template, toolkit or guide — or paste an external link below."
          />

          <div className="flex flex-wrap gap-2">
            <Input
              placeholder="…or paste an external link"
              value={/^https?:\/\//i.test(resourceUrl) ? resourceUrl : ""}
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

      <section className="mt-10 flex gap-4">
        <AnnouncementsModal />
        <FaqsModal />
      </section>
    </AppShell>
  );
}

/** Mirrors the dashboard announcement bar. */
function AnnouncementPreview({ title, body }: { title: string; body: string }) {
  return (
    <div className="flex h-full items-center gap-3 border-b border-gold/30 bg-navy px-6 text-white">
      <Megaphone className="size-5 shrink-0 text-gold" />
      <div className="min-w-0">
        <div className="truncate font-bold">{title.trim() || "Announcement title"}</div>
        <p className="truncate text-sm text-white/70">
          {body.trim() || "Your message appears here."}
        </p>
      </div>
    </div>
  );
}
