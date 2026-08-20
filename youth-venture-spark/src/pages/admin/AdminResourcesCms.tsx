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
  useSiteSetting,
  useUpsertSiteSetting,
} from "@/hooks/useCms";
import { DEFAULT_ABOUT_HERO, type AboutHeroContent } from "@/components/about/AboutHero";
import {
  DEFAULT_ABOUT_BACKGROUND,
  type AboutBackgroundContent,
} from "@/components/about/BackgroundSection";
import {
  DEFAULT_ABOUT_PILLARS,
  PILLAR_ICON_NAMES,
  type AboutPillarsContent,
} from "@/components/about/CorePillars";
import {
  DEFAULT_ABOUT_TEAM,
  TEAM_ICON_NAMES,
  type AboutTeamContent,
  type AboutTeamMember,
  type AboutTeamTier,
} from "@/components/about/TeamSection";
import { Plus, FileText, Image, Megaphone, HelpCircle, Save, Trash2, Users } from "lucide-react";
import { toast } from "sonner";

function iconLabel(name: string) {
  return name
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

/** Picks from a fixed set of icon keys — a content manager shouldn't have to remember or type one. */
function IconPicker({
  value,
  onChange,
  options,
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  options: readonly string[];
  className?: string;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`h-9 rounded-md border border-input bg-background px-2 text-sm ${className ?? ""}`}
    >
      {options.map((name) => (
        <option key={name} value={name}>
          {iconLabel(name)}
        </option>
      ))}
    </select>
  );
}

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
  const [bannerImageUrl, setBannerImageUrl] = useState<string | null>(null);
  const [bannerPlacement, setBannerPlacement] = useState<BannerPlacement>("homepage_hero");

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
        image_url: bannerImageUrl ?? undefined,
        placement: bannerPlacement,
      });
      toast.success("Banner published");
      setBannerTitle("");
      setBannerSubtitle("");
      setBannerLink("");
      setBannerImageUrl(null);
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

      <section className="mt-10">
        <SectionTitle
          title="Banners"
          subtitle="Shown on the homepage hero, the Opportunities page hero, and the About page."
        />
        <div className="card-soft mb-4 space-y-3 p-4">
          <div className="flex flex-wrap gap-2">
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
          </div>

          <div className="flex flex-wrap gap-2">
            <select
              value={bannerPlacement}
              onChange={(e) => setBannerPlacement(e.target.value as BannerPlacement)}
              className="h-9 rounded-md border border-input bg-background px-2 text-sm"
            >
              {BANNER_PLACEMENTS.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>
            <Input
              placeholder="Link URL (optional)"
              value={bannerLink}
              onChange={(e) => setBannerLink(e.target.value)}
              className="flex-1 min-w-40"
            />
          </div>

          <ImageUploadField
            label="Background image"
            scope="cms"
            value={bannerImageUrl}
            onChange={setBannerImageUrl}
            hint="Wide landscape images work best. Text is overlaid, so avoid busy centres."
          />

          <LivePreview description="the banner as it will appear on its page" contentHeight={280}>
            <BannerPreview
              title={bannerTitle}
              subtitle={bannerSubtitle}
              imageUrl={bannerImageUrl}
            />
          </LivePreview>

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
          <LivePreview
            description="the dashboard announcement bar"
            devices={["desktop"]}
            contentHeight={120}
          >
            <AnnouncementPreview title={announcementTitle} body={announcementBody} />
          </LivePreview>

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

      <AboutUsCmsSection />
    </AppShell>
  );
}

/* ------------------------------------------------------------------ */
/* About Us page — CMS editor for the four `about_*` site settings.     */
/* ------------------------------------------------------------------ */

function AboutUsCmsSection() {
  const hero = useSiteSetting<AboutHeroContent>("about_hero");
  const background = useSiteSetting<AboutBackgroundContent>("about_background");
  const pillars = useSiteSetting<AboutPillarsContent>("about_pillars");
  const team = useSiteSetting<AboutTeamContent>("about_team");

  const loading = hero.isLoading || background.isLoading || pillars.isLoading || team.isLoading;

  return (
    <section className="mt-10">
      <SectionTitle title="About Us page" />
      <p className="mb-4 text-sm text-muted-foreground">
        Everything on <span className="font-medium text-navy">/about</span>. Leave a section
        untouched and the site keeps showing the copy it ships with.
      </p>
      {loading ? (
        <Skeleton className="h-64 rounded-xl" />
      ) : (
        <div className="space-y-4">
          <AboutHeroEditor initial={hero.data ?? DEFAULT_ABOUT_HERO} />
          <AboutBackgroundEditor initial={background.data ?? DEFAULT_ABOUT_BACKGROUND} />
          <AboutPillarsEditor initial={pillars.data ?? DEFAULT_ABOUT_PILLARS} />
          <AboutTeamEditor initial={team.data ?? DEFAULT_ABOUT_TEAM} />
        </div>
      )}
    </section>
  );
}

function FieldLabel({ children }: { children: ReactNode }) {
  return (
    <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
      {children}
    </label>
  );
}

function AboutHeroEditor({ initial }: { initial: AboutHeroContent }) {
  const upsert = useUpsertSiteSetting();
  const [headline, setHeadline] = useState(initial.headline);
  const [subheadline, setSubheadline] = useState(initial.subheadline);

  const save = async () => {
    try {
      await upsert.mutateAsync({ key: "about_hero", value: { headline, subheadline } });
      toast.success("About hero saved");
    } catch (err) {
      toast.error("Couldn't save the About hero", { description: (err as Error).message });
    }
  };

  return (
    <div className="card-soft space-y-3 p-4">
      <h3 className="font-display text-sm font-bold text-navy">Hero</h3>
      <div>
        <FieldLabel>Headline</FieldLabel>
        <Input value={headline} onChange={(e) => setHeadline(e.target.value)} />
      </div>
      <div>
        <FieldLabel>Subheadline</FieldLabel>
        <Input value={subheadline} onChange={(e) => setSubheadline(e.target.value)} />
      </div>
      <Button
        onClick={save}
        disabled={upsert.isPending}
        className="bg-navy text-navy-foreground hover:bg-navy/90"
      >
        <Save className="size-4" /> Save hero
      </Button>
    </div>
  );
}

const paragraphsToText = (paragraphs: string[]) => (paragraphs ?? []).join("\n\n");
const textToParagraphs = (text: string) =>
  text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

function AboutBackgroundEditor({ initial }: { initial: AboutBackgroundContent }) {
  const upsert = useUpsertSiteSetting();
  const [backgroundHeading, setBackgroundHeading] = useState(initial.background_heading);
  const [paragraphs, setParagraphs] = useState(paragraphsToText(initial.background_paragraphs));
  const [missionHeading, setMissionHeading] = useState(initial.mission_heading);
  const [missionStatement, setMissionStatement] = useState(initial.mission_statement);

  const save = async () => {
    const value: AboutBackgroundContent = {
      background_heading: backgroundHeading,
      background_paragraphs: textToParagraphs(paragraphs),
      mission_heading: missionHeading,
      mission_statement: missionStatement,
    };
    try {
      await upsert.mutateAsync({ key: "about_background", value });
      toast.success("Background & mission saved");
    } catch (err) {
      toast.error("Couldn't save background & mission", { description: (err as Error).message });
    }
  };

  return (
    <div className="card-soft space-y-3 p-4">
      <h3 className="font-display text-sm font-bold text-navy">Background &amp; mission</h3>
      <div>
        <FieldLabel>Background heading</FieldLabel>
        <Input value={backgroundHeading} onChange={(e) => setBackgroundHeading(e.target.value)} />
      </div>
      <div>
        <FieldLabel>Background copy — leave a blank line between paragraphs</FieldLabel>
        <Textarea value={paragraphs} onChange={(e) => setParagraphs(e.target.value)} rows={6} />
      </div>
      <div>
        <FieldLabel>Mission heading</FieldLabel>
        <Input value={missionHeading} onChange={(e) => setMissionHeading(e.target.value)} />
      </div>
      <div>
        <FieldLabel>Mission statement</FieldLabel>
        <Textarea
          value={missionStatement}
          onChange={(e) => setMissionStatement(e.target.value)}
          rows={4}
        />
      </div>
      <Button
        onClick={save}
        disabled={upsert.isPending}
        className="bg-navy text-navy-foreground hover:bg-navy/90"
      >
        <Save className="size-4" /> Save background &amp; mission
      </Button>
    </div>
  );
}

function AboutPillarsEditor({ initial }: { initial: AboutPillarsContent }) {
  const upsert = useUpsertSiteSetting();
  const [heading, setHeading] = useState(initial.heading);
  const [pillars, setPillars] = useState(initial.pillars ?? []);

  const updatePillar = (idx: number, patch: Partial<AboutPillarsContent["pillars"][number]>) =>
    setPillars((prev) => prev.map((p, i) => (i === idx ? { ...p, ...patch } : p)));

  const save = async () => {
    try {
      await upsert.mutateAsync({ key: "about_pillars", value: { heading, pillars } });
      toast.success("Core pillars saved");
    } catch (err) {
      toast.error("Couldn't save core pillars", { description: (err as Error).message });
    }
  };

  return (
    <div className="card-soft space-y-3 p-4">
      <h3 className="font-display text-sm font-bold text-navy">Core pillars</h3>
      <div>
        <FieldLabel>Section heading</FieldLabel>
        <Input value={heading} onChange={(e) => setHeading(e.target.value)} />
      </div>

      <div className="space-y-3">
        {pillars.map((pillar, idx) => (
          <div key={idx} className="rounded-xl border border-border p-3">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <Input
                placeholder="Pillar title"
                value={pillar.title}
                onChange={(e) => updatePillar(idx, { title: e.target.value })}
                className="min-w-40 flex-1"
              />
              <IconPicker
                value={pillar.icon ?? PILLAR_ICON_NAMES[0]}
                onChange={(icon) => updatePillar(idx, { icon })}
                options={PILLAR_ICON_NAMES}
                className="w-44"
              />
              <Button
                size="sm"
                variant="outline"
                onClick={() => setPillars((prev) => prev.filter((_, i) => i !== idx))}
                aria-label="Remove pillar"
              >
                <Trash2 className="size-4" />
              </Button>
            </div>
            <Textarea
              placeholder="Pillar description"
              value={pillar.body}
              onChange={(e) => updatePillar(idx, { body: e.target.value })}
              rows={2}
            />
          </div>
        ))}
        {pillars.length === 0 && <EmptyHint>No pillars — add one below.</EmptyHint>}
      </div>

      <div className="flex flex-wrap gap-2">
        <Button
          variant="outline"
          onClick={() => setPillars((prev) => [...prev, { title: "", body: "", icon: "globe" }])}
        >
          <Plus className="size-4" /> Add pillar
        </Button>
        <Button
          onClick={save}
          disabled={upsert.isPending}
          className="bg-navy text-navy-foreground hover:bg-navy/90"
        >
          <Save className="size-4" /> Save pillars
        </Button>
      </div>
    </div>
  );
}

const EMPTY_MEMBER: AboutTeamMember = {
  name: "",
  role: "",
  positioning: "",
  bio: "",
  photo_url: "",
  linkedin: "",
};

const EMPTY_TIER: AboutTeamTier = {
  label: "",
  subtitle: "",
  description: "",
  icon: "users",
  members: [],
};

function AboutTeamEditor({ initial }: { initial: AboutTeamContent }) {
  const upsert = useUpsertSiteSetting();
  const [heading, setHeading] = useState(initial.heading);
  const [intro, setIntro] = useState(initial.intro);
  const [tiers, setTiers] = useState<AboutTeamTier[]>(initial.tiers ?? []);

  const updateTier = (idx: number, patch: Partial<AboutTeamTier>) =>
    setTiers((prev) => prev.map((t, i) => (i === idx ? { ...t, ...patch } : t)));

  const updateMember = (tierIdx: number, memberIdx: number, patch: Partial<AboutTeamMember>) =>
    setTiers((prev) =>
      prev.map((t, i) =>
        i === tierIdx
          ? {
              ...t,
              members: t.members.map((m, j) => (j === memberIdx ? { ...m, ...patch } : m)),
            }
          : t,
      ),
    );

  const save = async () => {
    try {
      await upsert.mutateAsync({ key: "about_team", value: { heading, intro, tiers } });
      toast.success("Team section saved");
    } catch (err) {
      toast.error("Couldn't save the team section", { description: (err as Error).message });
    }
  };

  return (
    <div className="card-soft space-y-3 p-4">
      <h3 className="font-display text-sm font-bold text-navy">Team</h3>
      <div>
        <FieldLabel>Section heading</FieldLabel>
        <Input value={heading} onChange={(e) => setHeading(e.target.value)} />
      </div>
      <div>
        <FieldLabel>Section intro</FieldLabel>
        <Textarea value={intro} onChange={(e) => setIntro(e.target.value)} rows={2} />
      </div>

      <div className="space-y-4">
        {tiers.map((tier, tierIdx) => (
          <div key={tierIdx} className="rounded-xl border border-border p-3">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <Users className="size-4 text-gold" />
              <Input
                placeholder="Tier name (e.g. The Strategic Leadership)"
                value={tier.label}
                onChange={(e) => updateTier(tierIdx, { label: e.target.value })}
                className="min-w-40 flex-1"
              />
              <Input
                placeholder="Subtitle"
                value={tier.subtitle ?? ""}
                onChange={(e) => updateTier(tierIdx, { subtitle: e.target.value })}
                className="w-44"
              />
              <IconPicker
                value={tier.icon ?? TEAM_ICON_NAMES[0]}
                onChange={(icon) => updateTier(tierIdx, { icon })}
                options={TEAM_ICON_NAMES}
                className="w-44"
              />
              <Button
                size="sm"
                variant="outline"
                onClick={() => setTiers((prev) => prev.filter((_, i) => i !== tierIdx))}
                aria-label="Remove tier"
              >
                <Trash2 className="size-4" />
              </Button>
            </div>
            <Textarea
              placeholder="Tier description"
              value={tier.description ?? ""}
              onChange={(e) => updateTier(tierIdx, { description: e.target.value })}
              rows={2}
            />

            <div className="mt-3 space-y-3 border-l-2 border-gold/40 pl-3">
              {tier.members.map((member, memberIdx) => (
                <div key={memberIdx} className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Input
                      placeholder="Name"
                      value={member.name}
                      onChange={(e) => updateMember(tierIdx, memberIdx, { name: e.target.value })}
                      className="min-w-36 flex-1"
                    />
                    <Input
                      placeholder="Role / job title"
                      value={member.role}
                      onChange={(e) => updateMember(tierIdx, memberIdx, { role: e.target.value })}
                      className="min-w-36 flex-1"
                    />
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        updateTier(tierIdx, {
                          members: tier.members.filter((_, j) => j !== memberIdx),
                        })
                      }
                      aria-label="Remove member"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Input
                      placeholder="Positioning line (optional)"
                      value={member.positioning ?? ""}
                      onChange={(e) =>
                        updateMember(tierIdx, memberIdx, { positioning: e.target.value })
                      }
                      className="min-w-36 flex-1"
                    />
                    <Input
                      placeholder="Photo URL (optional)"
                      value={member.photo_url ?? ""}
                      onChange={(e) =>
                        updateMember(tierIdx, memberIdx, { photo_url: e.target.value })
                      }
                      className="min-w-36 flex-1"
                    />
                    <Input
                      placeholder="LinkedIn URL (optional)"
                      value={member.linkedin ?? ""}
                      onChange={(e) =>
                        updateMember(tierIdx, memberIdx, { linkedin: e.target.value })
                      }
                      className="min-w-36 flex-1"
                    />
                  </div>
                  <Textarea
                    placeholder="Short bio"
                    value={member.bio}
                    onChange={(e) => updateMember(tierIdx, memberIdx, { bio: e.target.value })}
                    rows={2}
                  />
                </div>
              ))}
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  updateTier(tierIdx, { members: [...tier.members, { ...EMPTY_MEMBER }] })
                }
              >
                <Plus className="size-4" /> Add member
              </Button>
            </div>
          </div>
        ))}
        {tiers.length === 0 && <EmptyHint>No team tiers — add one below.</EmptyHint>}
      </div>

      <div className="flex flex-wrap gap-2">
        <Button
          variant="outline"
          onClick={() => setTiers((prev) => [...prev, { ...EMPTY_TIER, members: [] }])}
        >
          <Plus className="size-4" /> Add tier
        </Button>
        <Button
          onClick={save}
          disabled={upsert.isPending}
          className="bg-navy text-navy-foreground hover:bg-navy/90"
        >
          <Save className="size-4" /> Save team
        </Button>
      </div>
    </div>
  );
}

/** Mirrors the hero banner treatment used on the homepage / Opportunities page. */
function BannerPreview({
  title,
  subtitle,
  imageUrl,
}: {
  title: string;
  subtitle: string;
  imageUrl: string | null;
}) {
  return (
    <div className="relative flex h-full items-center justify-center overflow-hidden bg-navy text-center text-white">
      {imageUrl && (
        <img
          src={imageUrl}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 size-full object-cover opacity-60 mix-blend-overlay"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-navy to-transparent opacity-80" />
      <div className="relative px-10">
        <h2 className="font-display text-4xl font-bold leading-tight">
          {title.trim() || "Your headline appears here"}
        </h2>
        {subtitle.trim() && <p className="mt-3 text-lg text-white/90">{subtitle}</p>}
      </div>
    </div>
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
