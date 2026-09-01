import { useEffect, useState, type FormEvent } from "react";
import {
  Pill,
  EmptyHint,
  SectionTitle,
  ImageUploadField,
  DocumentUploadField,
} from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { LivePreview } from "@/components/admin/LivePreview";
import {
  Save,
  Plus,
  Trash2,
  GripVertical,
  ArrowUp,
  ArrowDown,
  LayoutTemplate,
  Users,
  BookOpen,
  Folder,
  ChevronRight,
} from "lucide-react";
import { toast } from "sonner";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  useRoleHeroImages,
  useSaveRoleHeroImages,
  usePageHeroImages,
  useSavePageHeroImages,
} from "@/hooks/useSiteContent";
import { useSiteSetting, useUpsertSiteSetting } from "@/hooks/useCms";
import { APPLICATION_TYPES, APPLICATION_CONFIG, type ApplicationType } from "@/config/roles";
import type { PageHeroImages } from "@/config/site-contact";
import { DEFAULT_ABOUT_HERO, type AboutHeroContent } from "@/components/about/AboutHero";
import {
  DEFAULT_ABOUT_BACKGROUND,
  type AboutBackgroundContent,
} from "@/components/about/BackgroundSection";
import { DEFAULT_TEAM_MEMBERS, type AboutTeamMember } from "@/components/about/TeamSection";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

/* -------------------------------------------------------------------------- */
/* Hero backgrounds for the four "I amâ€¦" role pages.                          */
/* -------------------------------------------------------------------------- */
export function RoleHeroSection() {
  const images = useRoleHeroImages();
  const { save, isPending } = useSaveRoleHeroImages();

  const [form, setForm] = useState<Record<ApplicationType, string>>(images);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (loaded) return;
    setForm(images);
    setLoaded(true);
  }, [images, loaded]);

  const saveSingle = async (type: ApplicationType) => {
    const updated = { ...images, [type]: form[type] };
    try {
      await save(updated);
      toast.success(`${APPLICATION_CONFIG[type].label} hero updated.`);
    } catch (err) {
      toast.error("Could not save", { description: (err as Error).message });
    }
  };

  return (
    <section>
      <SectionTitle
        title="Role page hero images"
        subtitle="The background photo behind each 'I amâ€¦' page header. Paste an image/video URL."
      />
      <div className="card-soft space-y-6 p-5">
        <div className="grid gap-6 sm:grid-cols-2">
          {APPLICATION_TYPES.map((type) => {
            const isChanged = form[type] !== images[type];
            return (
              <div
                key={type}
                className="grid gap-2 p-3 border border-border/50 rounded-lg bg-background/50 relative group"
              >
                <Label htmlFor={`hero-${type}`} className="font-bold text-navy">
                  {APPLICATION_CONFIG[type].label}
                </Label>
                <div className="flex flex-col gap-3">
                  <ImageUploadField
                    label=""
                    scope="cms"
                    value={form[type]}
                    onChange={(val) => setForm((f) => ({ ...f, [type]: val || "" }))}
                    hint=""
                  />
                  {isChanged && (
                    <div className="flex justify-end animate-in fade-in slide-in-from-bottom-2 duration-300">
                      <Button
                        size="sm"
                        onClick={() => saveSingle(type)}
                        disabled={isPending}
                        className="bg-navy text-white hover:bg-navy/90"
                      >
                        <Save className="size-3.5 mr-2" /> Save this hero
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* PageHeroSection                                                            */
/* -------------------------------------------------------------------------- */
const PAGE_HERO_FIELDS: { key: keyof PageHeroImages; label: string }[] = [
  { key: "community", label: "Community Hub" },
  { key: "education", label: "Education Hub" },
  { key: "help", label: "Help & FAQs" },
  { key: "newsletter", label: "Newsletter" },
  { key: "showcase", label: "Showcase" },
  { key: "accelerators", label: "Accelerators" },
  { key: "pre_accelerator", label: "Pre-Accelerator" },
  { key: "events", label: "Events Hub" },
  { key: "marketplace", label: "Marketplace" },
  { key: "blog", label: "Blog Hub" },
];

export function PageHeroSection({ fieldKey }: { fieldKey?: keyof PageHeroImages }) {
  const images = usePageHeroImages();
  const { save, isPending } = useSavePageHeroImages();

  const [form, setForm] = useState<PageHeroImages>(images);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (loaded) return;
    setForm(images);
    setLoaded(true);
  }, [images, loaded]);

  const saveSingle = async (key: keyof PageHeroImages) => {
    const updated = { ...images, [key]: form[key] };
    try {
      await save(updated);
      toast.success(`${PAGE_HERO_FIELDS.find((f) => f.key === key)?.label} hero updated.`);
    } catch (err) {
      toast.error("Could not save", { description: (err as Error).message });
    }
  };

  const fieldsToRender = fieldKey
    ? PAGE_HERO_FIELDS.filter((f) => f.key === fieldKey)
    : PAGE_HERO_FIELDS;

  return (
    <section>
      <SectionTitle
        title={fieldKey ? `${fieldsToRender[0]?.label} hero` : "Public page hero images"}
        subtitle="Background photo behind the page header."
      />
      <div className="card-soft space-y-6 p-5">
        <div className="grid gap-6 sm:grid-cols-2">
          {fieldsToRender.map(({ key, label }) => {
            const isChanged = form[key] !== images[key];
            return (
              <div
                key={key}
                className="grid gap-2 p-3 border border-border/50 rounded-lg bg-background/50 relative group"
              >
                <Label htmlFor={`pagehero-${key}`} className="font-bold text-navy">
                  {label}
                </Label>
                <div className="flex flex-col gap-3">
                  <ImageUploadField
                    label=""
                    scope="cms"
                    value={form[key]}
                    onChange={(val) => setForm((f) => ({ ...f, [key]: val || "" }))}
                    hint=""
                  />
                  {isChanged && (
                    <div className="flex justify-end animate-in fade-in slide-in-from-bottom-2 duration-300">
                      <Button
                        size="sm"
                        onClick={() => saveSingle(key)}
                        disabled={isPending}
                        className="bg-navy text-white hover:bg-navy/90"
                      >
                        <Save className="size-3.5 mr-2" /> Save this hero
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* About Us & Meet Our Team CMS                                       */
/* ------------------------------------------------------------------ */
export function PagesContentInner() {
  const [activeFolder, setActiveFolder] = useState<string | null>(null);

  const folders = [
    {
      id: "events",
      name: "Events",
      description: "Manage events and calendar.",
      icon: <LayoutTemplate className="size-8 text-gold" />,
    },
    {
      id: "community",
      name: "Community",
      description: "Manage Community Hub content.",
      icon: <Users className="size-8 text-gold" />,
    },
    {
      id: "marketplace",
      name: "Marketplace",
      description: "Manage marketplace assets.",
      icon: <BookOpen className="size-8 text-gold" />,
    },
    {
      id: "join",
      name: "Join Us",
      description: "Manage applications and paths.",
      icon: <LayoutTemplate className="size-8 text-gold" />,
    },
    {
      id: "iam",
      name: "I Am...",
      description: "Manage hero banners for Founders, Mentors, Partners, Investors.",
      icon: <LayoutTemplate className="size-8 text-gold" />,
    },
    {
      id: "resources",
      name: "Resources",
      description: "Manage Education, Blog, and Help FAQs.",
      icon: <BookOpen className="size-8 text-gold" />,
    },
    {
      id: "about",
      name: "About Us",
      description: "Manage Hero, Mission Statement, and Meet the Team.",
      icon: <Users className="size-8 text-gold" />,
    },
  ];

  return (
    <div className="space-y-6">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink
              href="#"
              onClick={(e) => {
                e.preventDefault();
                setActiveFolder(null);
              }}
              className={!activeFolder ? "text-navy font-bold" : ""}
            >
              Navbar & Pages
            </BreadcrumbLink>
          </BreadcrumbItem>
          {activeFolder && (
            <>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage className="text-navy font-bold">
                  {folders.find((f) => f.id === activeFolder)?.name}
                </BreadcrumbPage>
              </BreadcrumbItem>
            </>
          )}
        </BreadcrumbList>
      </Breadcrumb>

      {!activeFolder ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
          {folders.map((folder) => (
            <div
              key={folder.id}
              className="card-soft p-6 flex flex-col items-center text-center cursor-pointer hover:border-gold hover:shadow-lg transition-all group"
              onClick={() => setActiveFolder(folder.id)}
            >
              <div className="p-4 bg-background rounded-full mb-4 group-hover:scale-110 transition-transform shadow-sm">
                {folder.icon}
              </div>
              <h3 className="font-display font-bold text-navy text-lg">{folder.name}</h3>
              <p className="text-sm text-muted-foreground mt-2">{folder.description}</p>
            </div>
          ))}
        </div>
      ) : (
        <div className="animate-in fade-in slide-in-from-right-4 duration-300">
          {activeFolder === "events" && <PageHeroSection fieldKey="events" />}
          {activeFolder === "marketplace" && <PageHeroSection fieldKey="marketplace" />}
          {activeFolder === "join" && (
            <div className="space-y-12">
              <PageHeroSection fieldKey="accelerators" />
              <PageHeroSection fieldKey="pre_accelerator" />
            </div>
          )}
          {activeFolder === "community" && <PageHeroSection fieldKey="community" />}
          {activeFolder === "resources" && (
            <div className="space-y-12">
              <PageHeroSection fieldKey="help" />
              <PageHeroSection fieldKey="blog" />
              <PageHeroSection fieldKey="education" />
              <PageHeroSection fieldKey="newsletter" />
              <PageHeroSection fieldKey="showcase" />
            </div>
          )}
          {activeFolder === "iam" && <RoleHeroSection />}
          {activeFolder === "about" && (
            <div className="space-y-12">
              <AboutUsCmsSection />
              <TeamCmsSection />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function FieldLabel({ children }: { children: React.ReactNode }) {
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
  const [mediaUrl, setMediaUrl] = useState((initial as any).media_url || "");

  const save = async () => {
    try {
      await upsert.mutateAsync({
        key: "about_hero",
        value: { headline, subheadline, media_url: mediaUrl },
      });
      toast.success("About hero saved");
    } catch (err) {
      toast.error("Couldn't save the About hero", { description: (err as Error).message });
    }
  };

  const hasChanges =
    headline !== initial.headline ||
    subheadline !== initial.subheadline ||
    mediaUrl !== ((initial as any).media_url || "");

  return (
    <div className="card-soft space-y-3 p-4 relative">
      <h3 className="font-display text-sm font-bold text-navy">Hero Section Content & Media</h3>
      <div>
        <FieldLabel>Headline</FieldLabel>
        <Input value={headline} onChange={(e) => setHeadline(e.target.value)} />
      </div>
      <div>
        <FieldLabel>Subheadline</FieldLabel>
        <Input value={subheadline} onChange={(e) => setSubheadline(e.target.value)} />
      </div>
      <div>
        <FieldLabel>Hero Background Image/Video</FieldLabel>
        <ImageUploadField
          label=""
          scope="cms"
          value={mediaUrl}
          onChange={(val) => setMediaUrl(val || "")}
          hint="Upload an image or video to display in the About Us hero section."
        />
      </div>

      {hasChanges && (
        <div className="pt-4 border-t border-border mt-4 flex justify-end animate-in fade-in slide-in-from-bottom-2 duration-300">
          <Button
            onClick={save}
            disabled={upsert.isPending}
            className="bg-navy text-navy-foreground hover:bg-navy/90"
          >
            <Save className="size-4 mr-2" /> Save hero
          </Button>
        </div>
      )}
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
  const [mediaUrl, setMediaUrl] = useState((initial as any).media_url || "");

  const save = async () => {
    const value = {
      background_heading: backgroundHeading,
      background_paragraphs: textToParagraphs(paragraphs),
      mission_heading: missionHeading,
      mission_statement: missionStatement,
      media_url: mediaUrl,
    };
    try {
      await upsert.mutateAsync({ key: "about_background", value });
      toast.success("Background & mission saved");
    } catch (err) {
      toast.error("Couldn't save background & mission", { description: (err as Error).message });
    }
  };

  const hasChanges =
    backgroundHeading !== initial.background_heading ||
    paragraphs !== paragraphsToText(initial.background_paragraphs) ||
    missionHeading !== initial.mission_heading ||
    missionStatement !== initial.mission_statement ||
    mediaUrl !== ((initial as any).media_url || "");

  return (
    <div className="card-soft space-y-3 p-4 relative">
      <h3 className="font-display text-sm font-bold text-navy">Background &amp; mission</h3>
      <div>
        <FieldLabel>Section Image/Video</FieldLabel>
        <ImageUploadField
          label=""
          scope="cms"
          value={mediaUrl}
          onChange={(val) => setMediaUrl(val || "")}
          hint="Media shown alongside the background text."
        />
      </div>
      <div>
        <FieldLabel>Background heading</FieldLabel>
        <Input value={backgroundHeading} onChange={(e) => setBackgroundHeading(e.target.value)} />
      </div>
      <div>
        <FieldLabel>Background copy â€” leave a blank line between paragraphs</FieldLabel>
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

      {hasChanges && (
        <div className="pt-4 border-t border-border mt-4 flex justify-end animate-in fade-in slide-in-from-bottom-2 duration-300">
          <Button
            onClick={save}
            disabled={upsert.isPending}
            className="bg-navy text-navy-foreground hover:bg-navy/90"
          >
            <Save className="size-4 mr-2" /> Save background &amp; mission
          </Button>
        </div>
      )}
    </div>
  );
}

function AboutUsCmsSection() {
  const hero = useSiteSetting<AboutHeroContent & { media_url?: string }>("about_hero");
  const background = useSiteSetting<AboutBackgroundContent & { media_url?: string }>(
    "about_background",
  );

  const loading = hero.isLoading || background.isLoading;

  return (
    <section>
      <SectionTitle title="About Us page" subtitle="Content and media for the About Us page." />
      {loading ? (
        <Skeleton className="h-64 rounded-xl" />
      ) : (
        <div className="space-y-4">
          <AboutHeroEditor initial={hero.data ?? DEFAULT_ABOUT_HERO} />
          <AboutBackgroundEditor initial={background.data ?? DEFAULT_ABOUT_BACKGROUND} />
        </div>
      )}
    </section>
  );
}

function TeamCmsSection() {
  const teamSetting = useSiteSetting<AboutTeamMember[]>("team_members");
  const teamMediaSetting = useSiteSetting<{ media_url?: string }>("team_media");
  const upsert = useUpsertSiteSetting();

  const loading = teamSetting.isLoading || teamMediaSetting.isLoading;
  const [members, setMembers] = useState<AboutTeamMember[]>([]);
  const [mediaUrl, setMediaUrl] = useState("");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (loading || loaded) return;
    setMembers(
      teamSetting.data && teamSetting.data.length > 0 ? teamSetting.data : DEFAULT_TEAM_MEMBERS,
    );
    if (teamMediaSetting.data?.media_url) setMediaUrl(teamMediaSetting.data.media_url);
    setLoaded(true);
  }, [teamSetting.data, teamMediaSetting.data, loading, loaded]);

  const addMember = () => {
    setMembers([...members, { name: "", role: "", bio: "", photo_url: "" }]);
  };

  const updateMember = (index: number, field: keyof AboutTeamMember, value: string) => {
    const newMembers = [...members];
    newMembers[index] = { ...newMembers[index], [field]: value };
    setMembers(newMembers);
  };

  const removeMember = (index: number) => {
    setMembers(members.filter((_, i) => i !== index));
  };

  const moveToPosition = (oldIndex: number, newIndex: number) => {
    if (oldIndex === newIndex) return;
    const newMembers = [...members];
    const [removed] = newMembers.splice(oldIndex, 1);
    newMembers.splice(newIndex, 0, removed);
    setMembers(newMembers);
  };

  const saveTeamMedia = async () => {
    try {
      await upsert.mutateAsync({ key: "team_media", value: { media_url: mediaUrl } });
      toast.success("Team media updated!");
    } catch (err) {
      toast.error("Couldn't save team media", { description: (err as Error).message });
    }
  };

  const saveWholeTeam = async () => {
    try {
      await upsert.mutateAsync({ key: "team_members", value: members });
      toast.success("Team updated!");
    } catch (err) {
      toast.error("Couldn't save team", { description: (err as Error).message });
    }
  };

  const initialMembers =
    teamSetting.data && teamSetting.data.length > 0 ? teamSetting.data : DEFAULT_TEAM_MEMBERS;
  const initialMedia = teamMediaSetting.data?.media_url || "";

  const hasStructuralChanges =
    members.length !== initialMembers.length ||
    members.some((m, i) => m.name !== initialMembers[i]?.name);
  const mediaHasChanges = mediaUrl !== initialMedia;

  if (loading) return <Skeleton className="h-64 rounded-xl" />;

  return (
    <section className="relative">
      <SectionTitle title="Meet Our Team" subtitle="Manage team members and section media." />

      <div className="card-soft space-y-4 p-5 mb-8">
        <h3 className="font-display text-sm font-bold text-navy">Team Section Media</h3>
        <FieldLabel>Main Video/Image for the Team Section</FieldLabel>
        <ImageUploadField
          label=""
          scope="cms"
          value={mediaUrl}
          onChange={(val) => setMediaUrl(val || "")}
          hint="Optional media to showcase the team on the About Us page."
        />
        {mediaHasChanges && (
          <div className="pt-2 flex justify-end animate-in fade-in slide-in-from-bottom-2 duration-300">
            <Button
              size="sm"
              onClick={saveTeamMedia}
              disabled={upsert.isPending}
              className="bg-navy text-white hover:bg-navy/90"
            >
              <Save className="size-3.5 mr-2" /> Save team media
            </Button>
          </div>
        )}
      </div>

      <div className="space-y-6">
        {members.map((member, i) => {
          const isChanged = JSON.stringify(member) !== JSON.stringify(initialMembers[i]);
          return (
            <div
              key={i}
              className="card-soft p-6 border border-border/50 relative group transition-all"
            >
              <div className="flex flex-wrap items-center justify-between mb-6 pb-4 border-b border-border/50 gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center size-8 rounded-full bg-gold/20 text-gold font-bold">
                    #{i + 1}
                  </div>
                  <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Display Position:
                  </span>
                  <Select
                    value={i.toString()}
                    onValueChange={(val) => moveToPosition(i, parseInt(val))}
                  >
                    <SelectTrigger className="w-[140px] h-8 text-xs font-medium bg-background border-border shadow-sm hover:border-gold transition-colors">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {members.map((_, idx) => (
                        <SelectItem key={idx} value={idx.toString()}>
                          Position {idx + 1}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <Button
                  variant="ghost"
                  size="sm"
                  className="text-red-500 hover:bg-red-50 hover:text-red-600 h-8"
                  onClick={() => removeMember(i)}
                >
                  <Trash2 className="size-4 mr-2" /> Remove Member
                </Button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 mb-4">
                <div>
                  <FieldLabel>Name</FieldLabel>
                  <Input
                    value={member.name}
                    onChange={(e) => updateMember(i, "name", e.target.value)}
                    placeholder="e.g. Dr. Abraham Rotich"
                  />
                </div>
                <div>
                  <FieldLabel>Role (Designation)</FieldLabel>
                  <Input
                    value={member.role}
                    onChange={(e) => updateMember(i, "role", e.target.value)}
                    placeholder="e.g. Director, Innovation"
                  />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 mb-4">
                <div>
                  <FieldLabel>Positioning (Expertise / Tagline)</FieldLabel>
                  <Input
                    value={member.positioning || ""}
                    onChange={(e) => updateMember(i, "positioning", e.target.value)}
                    placeholder="e.g. Strategic Director & Ecosystem Visionary"
                  />
                </div>
                <div>
                  <FieldLabel>LinkedIn URL (Optional)</FieldLabel>
                  <Input
                    value={member.linkedin || ""}
                    onChange={(e) => updateMember(i, "linkedin", e.target.value)}
                    placeholder="https://linkedin.com/in/..."
                  />
                </div>
              </div>
              <div className="mb-4">
                <FieldLabel>Bio (Description)</FieldLabel>
                <Textarea
                  value={member.bio}
                  onChange={(e) => updateMember(i, "bio", e.target.value)}
                  rows={3}
                  placeholder="Write a short bio about this team member."
                />
              </div>
              <div>
                <FieldLabel>Profile Photo</FieldLabel>
                <ImageUploadField
                  label=""
                  scope="cms"
                  value={member.photo_url || ""}
                  onChange={(val) => updateMember(i, "photo_url", val || "")}
                  hint="A square profile photo works best."
                />
              </div>

              {isChanged && (
                <div className="pt-4 mt-4 border-t border-border/50 flex justify-end animate-in fade-in slide-in-from-bottom-2 duration-300">
                  <Button
                    size="sm"
                    onClick={saveWholeTeam}
                    disabled={upsert.isPending}
                    className="bg-navy text-white hover:bg-navy/90"
                  >
                    <Save className="size-3.5 mr-2" /> Save this member
                  </Button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex justify-between items-center mt-6">
        <Button variant="outline" onClick={addMember}>
          <Plus className="size-4 mr-2" /> Add Team Member
        </Button>
        {hasStructuralChanges && (
          <div className="animate-in fade-in slide-in-from-right-2 duration-300">
            <Button
              onClick={saveWholeTeam}
              disabled={upsert.isPending}
              className="bg-navy text-white hover:bg-navy/90 shadow-md"
            >
              <Save className="size-4 mr-2" /> Save Team Order & Structure
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}
