import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import { Pill, SectionTitle, EmptyHint, AppImage, ImageUploadField } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { LivePreview } from "@/components/admin/LivePreview";
import { previewHighlight } from "@/components/admin/preview-highlight";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useSiteSetting, useUpsertSiteSetting } from "@/hooks/useCms";
import { Star, GripVertical, Check, RefreshCw, Move } from "lucide-react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  horizontalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SiteContentInner } from "./AdminSiteContent";
import { PagesContentInner } from "./AdminPagesContent";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useAuth } from "@/app/auth-context";
import { supabase } from "@/lib/client";
import {
  useAdminBlogPosts,
  useCreateBlogPost,
  useUpdateBlogPost,
  useDeleteBlogPost,
  slugify,
  type BlogPostWithAuthor,
} from "@/hooks/useBlog";
import type { BlogPost } from "@/lib/rows";
import { Plus, Pencil, Trash2, ExternalLink, Newspaper, X } from "lucide-react";
import { toast } from "sonner";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "2-digit",
  });
}

export default function AdminBlogCms() {
  const { data: posts = [], isLoading } = useAdminBlogPosts();
  const updatePost = useUpdateBlogPost();
  const deletePost = useDeleteBlogPost();

  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<BlogPost | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<BlogPost | null>(null);

  const publishedCount = posts.filter((p) => p.is_published).length;

  const openCreate = () => {
    setEditing(null);
    setEditorOpen(true);
  };

  const openEdit = (post: BlogPostWithAuthor) => {
    setEditing(post);
    setEditorOpen(true);
  };

  const togglePublish = async (post: BlogPost) => {
    try {
      await updatePost.mutateAsync({ id: post.id, is_published: !post.is_published });
      toast.success(post.is_published ? "Post unpublished" : "Post published", {
        description: post.title,
      });
    } catch (err) {
      toast.error("Couldn't change the publish status", { description: (err as Error).message });
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deletePost.mutateAsync(deleteTarget.id);
      toast.success("Post deleted", { description: deleteTarget.title });
    } catch (err) {
      toast.error("Couldn't delete post", { description: (err as Error).message });
    }
    setDeleteTarget(null);
  };

  return (
    <AppShell
      title="Admin · Content Manager"
      subtitle="Manage all your site's articles, news, testimonials, and static content from one place."
      actions={
        <div className="flex gap-2">
          <Link to="/blog" target="_blank" rel="noopener noreferrer">
            <Button size="sm" variant="outline">
              <ExternalLink className="size-4" /> View blog
            </Button>
          </Link>

          <Button
            size="sm"
            className="bg-navy text-navy-foreground hover:bg-navy/90"
            onClick={openCreate}
          >
            <Plus className="size-4" /> New post
          </Button>
        </div>
      }
    >
      <Tabs defaultValue="blog" className="w-full">
        <TabsList className="mb-6 w-full justify-start border-b border-border bg-transparent p-0 rounded-none h-auto">
          <TabsTrigger
            value="blog"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-gold data-[state=active]:bg-transparent data-[state=active]:shadow-none pb-2 text-base"
          >
            Blog & News
          </TabsTrigger>
          <TabsTrigger
            value="site"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-gold data-[state=active]:bg-transparent data-[state=active]:shadow-none pb-2 text-base"
          >
            Front Site
          </TabsTrigger>
          <TabsTrigger
            value="pages"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-gold data-[state=active]:bg-transparent data-[state=active]:shadow-none pb-2 text-base"
          >
            Pages & Heroes
          </TabsTrigger>
        </TabsList>
        <TabsContent value="blog" className="mt-0 space-y-12">
          {/* POPULAR ARTICLES EDITOR */}
          <section>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-xl font-bold font-display text-navy">Featured & Popular</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Select the top articles to showcase on the Blog hero section.
                </p>
              </div>
            </div>
            <PopularArticlesEditor posts={posts} />
          </section>

          {/* ALL ARTICLES LIST */}
          <section>
            <SectionTitle
              title="All Articles"
              subtitle={`${posts.length} total · ${publishedCount} published · ${posts.length - publishedCount} draft`}
            />

            {isLoading ? (
              <Skeleton className="h-64 rounded-xl" />
            ) : posts.length === 0 ? (
              <EmptyHint>No articles yet — write the first one.</EmptyHint>
            ) : (
              <div className="card-soft overflow-x-auto border border-border/50 shadow-sm">
                <table className="w-full text-sm">
                  <thead className="bg-muted/30 text-xs uppercase tracking-wider text-muted-foreground border-b border-border/50">
                    <tr>
                      <th className="px-6 py-4 text-left font-semibold">Article</th>
                      <th className="px-6 py-4 text-left font-semibold">Category</th>
                      <th className="px-6 py-4 text-left font-semibold">Status</th>
                      <th className="px-6 py-4 text-left font-semibold">Date</th>
                      <th className="px-6 py-4"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/50">
                    {posts.map((p) => (
                      <tr key={p.id} className="hover:bg-muted/20 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-4">
                            <AppImage
                              src={p.cover_image_url}
                              alt=""
                              className="size-14 shrink-0 rounded-lg shadow-sm object-cover"
                            />
                            <div className="min-w-0">
                              <div className="truncate font-bold text-navy text-base">
                                {p.title}
                              </div>
                              <div className="truncate text-xs text-muted-foreground mt-1 font-medium">
                                /blog/{p.slug} · {p.profiles?.full_name ?? "YERH Team"}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="px-3 py-1 bg-surface border border-border rounded-md text-xs font-bold text-navy uppercase tracking-wider">
                            {p.category}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <Pill tone={p.is_published ? "success" : "warning"}>
                            {p.is_published ? "Published" : "Draft"}
                          </Pill>
                        </td>
                        <td className="px-6 py-4 text-muted-foreground text-xs font-medium">
                          {new Date(p.published_at ?? p.created_at).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-navy hover:bg-navy/10 hover:text-navy"
                              onClick={() => openEdit(p)}
                            >
                              <Pencil className="size-4 mr-2" /> Edit
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-destructive hover:bg-destructive/10 hover:text-destructive px-2"
                              onClick={() => setDeleteTarget(p)}
                              title="Delete Article"
                            >
                              <Trash2 className="size-4" />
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
        </TabsContent>
        <TabsContent value="site" className="mt-0 pt-4">
          <SiteContentInner />
        </TabsContent>
        <TabsContent value="pages" className="mt-0 pt-4">
          <PagesContentInner />
        </TabsContent>
      </Tabs>
      {editorOpen && <PostEditorDialog post={editing} onClose={() => setEditorOpen(false)} />}
      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete "{deleteTarget?.title}". This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppShell>
  );
}

function PostEditorDialog({ post, onClose }: { post: BlogPost | null; onClose: () => void }) {
  const { user } = useAuth();
  const createPost = useCreateBlogPost();
  const updatePost = useUpdateBlogPost();
  const isEdit = !!post;

  const categoriesSetting = useSiteSetting<string[]>("blog_categories");
  const saveSetting = useUpsertSiteSetting();
  const defaultCategories = ["Insights", "News", "Resources", "Community"];
  const availableCategories = categoriesSetting.data ?? defaultCategories;

  const [isManagingCategories, setIsManagingCategories] = useState(false);
  const [newCategory, setNewCategory] = useState("");

  const addCategory = async () => {
    if (!newCategory.trim()) return;
    const updated = [...new Set([...availableCategories, newCategory.trim()])];
    await saveSetting.mutateAsync({ key: "blog_categories", value: updated });
    setNewCategory("");
  };

  const removeCategory = async (catToRemove: string) => {
    const updated = availableCategories.filter((c) => c !== catToRemove);
    await saveSetting.mutateAsync({ key: "blog_categories", value: updated });
  };

  const [title, setTitle] = useState(post?.title ?? "");
  const [slug, setSlug] = useState(post?.slug ?? "");
  // Once the editor types their own slug we stop deriving it from the title.
  const [slugLocked, setSlugLocked] = useState(!!post);
  const [category, setCategory] = useState(post?.category ?? "general");
  const [excerpt, setExcerpt] = useState(post?.excerpt ?? "");
  const [body, setBody] = useState(post?.body ?? "");
  const [coverUrl, setCoverUrl] = useState<string | null>(post?.cover_image_url ?? null);
  const [isPublished, setIsPublished] = useState(post?.is_published ?? true);

  /** Which editor field has focus, so the preview can highlight what it drives. */
  const [activeField, setActiveField] = useState<PreviewField | null>(null);
  /** A post shows up in two places; the preview follows whichever is relevant. */
  const [surface, setSurface] = useState<PreviewSurface>("article");

  // Body only exists on the article page â€” jump there rather than leaving the
  // manager typing against a card that cannot show what they are writing.
  useEffect(() => {
    if (activeField === "body") setSurface("article");
  }, [activeField]);

  // Focus/blur handlers for a field, wired onto the inputs below.
  const fieldProps = (field: PreviewField) => ({
    onFocus: () => setActiveField(field),
    onBlur: () => setActiveField((current) => (current === field ? null : current)),
  });

  const isPending = createPost.isPending || updatePost.isPending;

  const handleTitleChange = (value: string) => {
    setTitle(value);
    if (!slugLocked) setSlug(slugify(value));
  };

  const save = async () => {
    if (!title.trim()) {
      toast.error("A title is required.");
      return;
    }
    if (!body.trim()) {
      toast.error("The article body can't be empty.");
      return;
    }
    const finalSlug = slugify(slug || title);
    if (!finalSlug) {
      toast.error("Couldn't build a URL slug â€” add letters or numbers to the title.");
      return;
    }

    try {
      if (isEdit && post) {
        await updatePost.mutateAsync({
          id: post.id,
          title: title.trim(),
          slug: finalSlug,
          category: category.trim() || "general",
          excerpt: excerpt.trim() || null,
          body,
          cover_image_url: coverUrl,
          is_published: isPublished,
        });
        toast.success("Article saved", { description: title.trim() });
      } else {
        await createPost.mutateAsync({
          title: title.trim(),
          slug: finalSlug,
          category: category.trim() || "general",
          excerpt: excerpt.trim() || null,
          body,
          cover_image_url: coverUrl,
          is_published: isPublished,
          author_id: user?.id ?? null,
        });
        toast.success(
          isPublished
            ? "Article published — now live on /blog"
            : "Draft created — toggle 'Published' to make it live",
          {
            description: title.trim(),
          },
        );
      }
      onClose();
    } catch (err) {
      toast.error(isEdit ? "Couldn't save the article" : "Couldn't create the article", {
        description: (err as Error).message,
      });
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto w-full max-w-[95vw] md:max-w-4xl">
        <DialogHeader>
          <DialogTitle>
            <Newspaper className="mr-2 inline size-4 text-gold" />
            {isEdit ? "Edit article" : "New article"}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div>
            <Label htmlFor="blog-title">Title</Label>
            <Input
              id="blog-title"
              {...fieldProps("title")}
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="e.g. How AgriLink Scaled to 10k Farmers"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="blog-slug">URL slug</Label>
              <Input
                id="blog-slug"
                {...fieldProps("slug")}
                value={slug}
                onChange={(e) => {
                  setSlugLocked(true);
                  setSlug(e.target.value);
                }}
                placeholder="how-agrilink-scaled"
              />
              <p className="mt-1 text-xs text-muted-foreground">
                Public link: /blog/{slugify(slug || title) || "â€¦"}
              </p>
            </div>
            <div className="relative flex flex-col min-w-0 overflow-hidden">
              <div className="flex items-center justify-between mb-1 w-full">
                <Label htmlFor="blog-category">Category</Label>
                <Button
                  type="button"
                  variant="link"
                  size="sm"
                  className="h-auto p-0 text-xs"
                  onClick={() => setIsManagingCategories(!isManagingCategories)}
                >
                  {isManagingCategories ? "Done" : "Manage Categories"}
                </Button>
              </div>

              {isManagingCategories ? (
                <div className="border border-border rounded-md p-3 bg-muted/30 space-y-3 w-full">
                  <div className="flex gap-2 w-full">
                    <Input
                      className="min-w-0"
                      placeholder="New category..."
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          addCategory();
                        }
                      }}
                    />
                    <Button type="button" size="sm" onClick={addCategory} className="shrink-0">
                      Add
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto w-full">
                    {availableCategories.map((cat) => (
                      <div
                        key={cat}
                        className="flex items-center gap-1 bg-white border border-border rounded-full px-2 py-1 text-xs whitespace-nowrap"
                      >
                        {cat}
                        <button
                          type="button"
                          onClick={() => removeCategory(cat)}
                          className="text-muted-foreground hover:text-destructive p-0.5"
                        >
                          <X className="size-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="w-full min-w-0 relative">
                  <Select value={category} onValueChange={setCategory}>
                    <SelectTrigger
                      id="blog-category"
                      className={`w-full bg-background ${activeField === "category" ? "ring-2 ring-gold" : ""}`}
                    >
                      <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableCategories.map((cat) => (
                        <SelectItem key={cat} value={cat}>
                          {cat}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
              <p className="mt-1 text-xs text-muted-foreground truncate w-full">
                Categories become filter buttons on the public blog.
              </p>
            </div>
          </div>

          <div
            onFocusCapture={() => setActiveField("cover")}
            onBlurCapture={() => setActiveField((c) => (c === "cover" ? null : c))}
          >
            <ImageUploadField
              label="Cover image"
              scope="cms"
              value={coverUrl}
              onChange={setCoverUrl}
              hint="Shown on the blog grid and at the top of the article. Landscape works best."
            />
          </div>

          <div>
            <Label htmlFor="blog-excerpt">Excerpt</Label>
            <Textarea
              id="blog-excerpt"
              {...fieldProps("excerpt")}
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              rows={2}
              placeholder="One or two sentences shown on the article card."
            />
          </div>

          <div>
            <Label htmlFor="blog-body">Body</Label>
            <Textarea
              id="blog-body"
              {...fieldProps("body")}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={16}
              className="font-sans leading-relaxed"
              placeholder="Write the full article here. Line breaks are preserved exactly as typed."
            />
          </div>

          <LivePreview
            description={
              activeField
                ? `editing ${FIELD_LABELS[activeField]} \u2014 highlighted below`
                : "focus any field above to see what it controls"
            }
            contentHeight={560}
            activeAnchor={activeField}
            toolbar={
              <div className="flex flex-wrap items-center gap-1 rounded-lg bg-background p-0.5 ring-1 ring-border">
                {SURFACES.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setSurface(item.key)}
                    aria-pressed={surface === item.key}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                      surface === item.key
                        ? "bg-gold text-navy"
                        : "text-muted-foreground hover:bg-muted hover:text-navy"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            }
          >
            {surface === "article" ? (
              <ArticlePreview
                title={title}
                excerpt={excerpt}
                body={body}
                coverUrl={coverUrl}
                category={category}
                slug={slugify(slug || title)}
                activeField={activeField}
              />
            ) : (
              <CardPreview
                title={title}
                excerpt={excerpt}
                coverUrl={coverUrl}
                category={category}
                activeField={activeField}
              />
            )}
          </LivePreview>

          <div className="flex items-center gap-3 rounded-md border border-border p-3">
            <Switch id="blog-published" checked={isPublished} onCheckedChange={setIsPublished} />
            <div>
              <Label htmlFor="blog-published">Published</Label>
              <p className="text-xs text-muted-foreground">
                Drafts stay invisible to the public until this is on.
              </p>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isPending}>
            Cancel
          </Button>
          <Button
            className="bg-navy text-navy-foreground hover:bg-navy/90"
            onClick={save}
            disabled={isPending}
          >
            {isPending ? "Savingâ€¦" : isEdit ? "Save changes" : "Create article"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

type PreviewField = "title" | "slug" | "category" | "excerpt" | "body" | "cover";
type PreviewSurface = "article" | "card";

const FIELD_LABELS: Record<PreviewField, string> = {
  title: "the title",
  slug: "the URL",
  category: "the category",
  excerpt: "the excerpt",
  body: "the body",
  cover: "the cover image",
};

const SURFACES: { key: PreviewSurface; label: string }[] = [
  { key: "article", label: "Article page" },
  { key: "card", label: "News card" },
];

/**
 * Mirrors the public article layout (see BlogPostDetail). Each region carries a
 * `data-preview-anchor` so LivePreview can scroll it into frame, plus a
 * highlight outline driven by whichever editor field currently has focus.
 */
function ArticlePreview({
  title,
  excerpt,
  body,
  coverUrl,
  category,
  slug,
  activeField,
}: {
  title: string;
  excerpt: string;
  body: string;
  coverUrl: string | null;
  category: string;
  slug: string;
  activeField: PreviewField | null;
}) {
  return (
    <article className="min-h-full bg-background">
      <div data-preview-anchor="cover" className={previewHighlight("cover", activeField)}>
        {coverUrl ? (
          <img src={coverUrl} alt="" className="h-48 w-full object-cover" aria-hidden="true" />
        ) : (
          <div className="flex h-24 items-center justify-center bg-muted text-sm text-muted-foreground">
            No cover image
          </div>
        )}
      </div>

      <div className="px-10 py-8">
        <div
          data-preview-anchor="slug"
          className={`mb-3 inline-block text-xs text-muted-foreground ${previewHighlight("slug", activeField)}`}
        >
          /blog/{slug || "\u2026"}
        </div>

        <div
          data-preview-anchor="category"
          className={`block ${previewHighlight("category", activeField)}`}
        >
          <span className="text-xs font-semibold uppercase tracking-widest text-gold">
            {category.trim() || "general"}
          </span>
        </div>

        <h1
          data-preview-anchor="title"
          className={`mt-3 font-display text-4xl font-bold leading-tight text-navy ${previewHighlight("title", activeField)}`}
        >
          {title.trim() || "Your headline appears here"}
        </h1>

        <div data-preview-anchor="excerpt" className={previewHighlight("excerpt", activeField)}>
          {excerpt.trim() ? (
            <p className="mt-4 border-l-2 border-gold pl-4 text-lg text-muted-foreground">
              {excerpt}
            </p>
          ) : (
            <p className="mt-4 border-l-2 border-dashed border-border pl-4 text-lg italic text-muted-foreground/60">
              No excerpt yet
            </p>
          )}
        </div>

        <div className="mt-6 flex items-center justify-between border-y border-border/60 py-3">
          <span className="text-xs font-semibold uppercase tracking-widest text-gold">
            YERH Insights
          </span>
        </div>

        <div
          data-preview-anchor="body"
          className={`mt-8 whitespace-pre-line text-base leading-relaxed text-foreground ${previewHighlight("body", activeField)}`}
        >
          {body.trim() || "The article body will render here, preserving your line breaks."}
        </div>
      </div>
    </article>
  );
}

/**
 * Mirrors the card used on /blog and in the landing News & Updates grid - the
 * surface most readers see first, and the one the excerpt is written for.
 */
function CardPreview({
  title,
  excerpt,
  coverUrl,
  category,
  activeField,
}: {
  title: string;
  excerpt: string;
  coverUrl: string | null;
  category: string;
  activeField: PreviewField | null;
}) {
  return (
    <div className="min-h-full bg-surface/40 p-10">
      <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
        As it appears in the News &amp; Updates grid
      </p>
      <article className="flex max-w-sm flex-col overflow-hidden rounded-2xl border border-border/50 bg-white shadow-sm">
        <div
          data-preview-anchor="cover"
          className={`relative block aspect-video overflow-hidden bg-muted ${previewHighlight("cover", activeField)}`}
        >
          {coverUrl ? (
            <img src={coverUrl} alt="" aria-hidden="true" className="size-full object-cover" />
          ) : (
            <div className="flex size-full items-center justify-center text-sm text-muted-foreground">
              No cover image
            </div>
          )}
          <div
            data-preview-anchor="category"
            className={`absolute right-4 top-4 rounded bg-white/90 px-3 py-1 text-xs font-bold uppercase tracking-wider text-navy backdrop-blur-sm ${previewHighlight("category", activeField)}`}
          >
            {category.trim() || "general"}
          </div>
        </div>

        <div className="flex flex-grow flex-col p-6">
          <div className="mb-4 flex items-center gap-4 text-xs font-medium text-muted-foreground">
            <span>Today</span>
            <span>YERH Team</span>
          </div>

          <h2
            data-preview-anchor="title"
            className={`mb-3 line-clamp-2 font-display text-xl font-bold text-navy ${previewHighlight("title", activeField)}`}
          >
            {title.trim() || "Your headline appears here"}
          </h2>

          <p
            data-preview-anchor="excerpt"
            className={`mb-6 line-clamp-3 flex-grow text-sm text-muted-foreground ${previewHighlight("excerpt", activeField)}`}
          >
            {excerpt.trim() || "The excerpt teases the article on this card."}
          </p>

          <span className="mt-auto w-max text-sm font-bold text-navy">Read more</span>
        </div>
      </article>
    </div>
  );
}

function SortableArticleCard({
  slug,
  post,
  i,
  isEditing,
  onRemove,
}: {
  slug: string;
  post: BlogPost;
  i: number;
  isEditing: boolean;
  onRemove: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: slug,
    disabled: !isEditing,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : 1,
    opacity: isDragging ? 0.8 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`relative rounded-xl overflow-hidden border bg-white transition-all duration-300 ${isDragging ? "shadow-2xl scale-105 border-gold ring-2 ring-gold/50" : i === 0 ? "border-gold shadow-md scale-[1.02]" : "border-border/50 shadow-sm hover:border-gold/50"} group`}
    >
      {i === 0 && (
        <div className="absolute top-0 left-0 bg-gold text-white text-[10px] font-bold uppercase tracking-wider px-2 py-1 z-10 rounded-br-lg shadow-sm">
          Hero Feature
        </div>
      )}

      {isEditing && (
        <div
          {...attributes}
          {...listeners}
          className="absolute top-2 right-2 z-20 bg-black/50 text-white p-1.5 rounded cursor-grab active:cursor-grabbing hover:bg-black/80 backdrop-blur-sm"
        >
          <GripVertical className="size-4" />
        </div>
      )}

      <div className="aspect-[4/3] bg-muted relative">
        <img
          src={post.cover_image_url ?? undefined}
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
        />
        {isEditing && (
          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm z-10 pointer-events-none">
            <Button
              size="sm"
              variant="destructive"
              onClick={(e) => {
                e.stopPropagation();
                onRemove();
              }}
              className="shadow-lg pointer-events-auto"
            >
              <Trash2 className="size-4 mr-2" /> Remove
            </Button>
          </div>
        )}
      </div>
      <div className="p-3 bg-white h-full relative z-0">
        <div className="text-[10px] font-bold text-navy/60 uppercase tracking-wider mb-1 truncate">
          {post.category}
        </div>
        <div className="text-sm font-bold text-navy leading-tight line-clamp-2" title={post.title}>
          {post.title}
        </div>
      </div>
    </div>
  );
}

function PopularArticlesEditor({ posts }: { posts: BlogPost[] }) {
  const setting = useSiteSetting<any>("blog_page");
  const save = useUpsertSiteSetting();

  const [selectedSlugs, setSelectedSlugs] = useState<string[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [justSaved, setJustSaved] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  useEffect(() => {
    if (!isEditing && setting.data?.popular_slugs) {
      // Filter out any slugs that no longer exist or aren't published
      const validSlugs = setting.data.popular_slugs.filter((slug: string) =>
        posts.some((p) => p.slug === slug),
      );
      setSelectedSlugs(validSlugs);
    }
  }, [setting.data, isEditing, posts]);

  const originalSlugs = (setting.data?.popular_slugs || []).filter((slug: string) =>
    posts.some((p) => p.slug === slug),
  );
  const isDirty =
    selectedSlugs.length !== originalSlugs.length ||
    selectedSlugs.some((slug, i) => slug !== originalSlugs[i]);

  const toggleSlug = (slug: string) => {
    if (selectedSlugs.includes(slug)) {
      setSelectedSlugs(selectedSlugs.filter((s) => s !== slug));
    } else {
      if (selectedSlugs.length >= 4) return;
      setSelectedSlugs([...selectedSlugs, slug]);
    }
  };

  const handleDragEnd = async (event: any) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = selectedSlugs.indexOf(active.id);
      const newIndex = selectedSlugs.indexOf(over.id);
      const newOrder = arrayMove(selectedSlugs, oldIndex, newIndex);
      setSelectedSlugs(newOrder);

      // Auto-save on drag
      await save.mutateAsync({
        key: "blog_page",
        value: {
          ...(setting.data || {}),
          popular_slugs: newOrder,
        },
      });
      setJustSaved(true);
      setTimeout(() => setJustSaved(false), 2000);
    }
  };

  const handleSave = async () => {
    if (!isDirty) {
      setIsEditing(false);
      return;
    }

    await save.mutateAsync({
      key: "blog_page",
      value: {
        ...(setting.data || {}),
        popular_slugs: selectedSlugs,
      },
    });

    setJustSaved(true);
    setTimeout(() => {
      setJustSaved(false);
      setIsEditing(false);
    }, 2000);
  };

  const handleCancel = () => {
    setSelectedSlugs(originalSlugs);
    setIsEditing(false);
  };

  const availablePosts = posts.filter((p) => p.is_published && !selectedSlugs.includes(p.slug));

  return (
    <div className="card-soft border border-border/50 shadow-sm p-6 space-y-6">
      <div className="flex items-center justify-between border-b border-border/50 pb-4">
        <div>
          <h4 className="font-bold text-navy text-lg flex items-center gap-2">
            <Star className="size-5 text-gold fill-gold" />
            Featured Queue
          </h4>
          <p className="text-sm text-muted-foreground mt-1">
            Choose up to 4 published articles. Drag and drop to reorder. The first card becomes the
            Hero Feature.
          </p>
        </div>
        {!isEditing ? (
          <Button
            onClick={() => setIsEditing(true)}
            variant="outline"
            size="sm"
            className="transition-all hover:border-gold hover:text-gold"
          >
            <Pencil className="size-4 mr-2" />
            Edit Queue
          </Button>
        ) : (
          <div className="flex items-center gap-2">
            {!justSaved && (
              <Button onClick={handleCancel} variant="ghost" size="sm">
                Cancel
              </Button>
            )}
            <Button
              onClick={handleSave}
              disabled={save.isPending || justSaved || !isDirty}
              size="sm"
              className={`transition-all duration-300 ${
                justSaved
                  ? "bg-green-600 text-white hover:bg-green-600"
                  : isDirty
                    ? "bg-navy text-white hover:bg-navy/90"
                    : "bg-muted text-muted-foreground"
              }`}
            >
              {save.isPending ? (
                <RefreshCw className="size-4 animate-spin mr-2" />
              ) : justSaved ? (
                <Check className="size-4 mr-2" />
              ) : (
                <Check className="size-4 mr-2" />
              )}
              {justSaved ? "Saved Successfully!" : "Save Changes"}
            </Button>
          </div>
        )}
      </div>

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={selectedSlugs} strategy={horizontalListSortingStrategy}>
          <div className="grid md:grid-cols-4 gap-4">
            {selectedSlugs.length === 0 && !isEditing && (
              <div className="md:col-span-4 text-center py-8 text-muted-foreground bg-muted/20 rounded-xl border border-dashed border-border">
                No articles selected. The blog will automatically show the latest articles.
              </div>
            )}

            {selectedSlugs.map((slug, i) => {
              const post = posts.find((p) => p.slug === slug);
              if (!post) return null;
              return (
                <SortableArticleCard
                  key={slug}
                  slug={slug}
                  post={post}
                  i={i}
                  isEditing={isEditing}
                  onRemove={() => toggleSlug(slug)}
                />
              );
            })}

            {isEditing && selectedSlugs.length < 4 && (
              <div className="aspect-[4/3] rounded-xl border-2 border-dashed border-border flex flex-col items-center justify-center text-muted-foreground bg-muted/10 transition-colors hover:bg-muted/20 hover:border-gold/50 cursor-default">
                <Star className="size-6 mb-2 opacity-30" />
                <span className="text-xs font-medium">Select {4 - selectedSlugs.length} more</span>
              </div>
            )}
          </div>
        </SortableContext>
      </DndContext>

      {isEditing && (
        <div className="pt-6 border-t border-border/50 mt-6 animate-in fade-in slide-in-from-top-4 duration-300">
          <h4 className="font-bold text-navy text-sm uppercase tracking-wider mb-4 flex items-center gap-2">
            <Plus className="size-4 text-gold" />
            Available Published Articles
          </h4>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
            {availablePosts.map((post) => (
              <div
                key={post.slug}
                className="flex gap-3 items-center p-2 rounded-lg hover:bg-muted/30 border border-transparent hover:border-gold/30 cursor-pointer transition-all duration-200 group"
                onClick={() => toggleSlug(post.slug)}
              >
                <img
                  src={post.cover_image_url ?? undefined}
                  alt=""
                  className="size-14 rounded object-cover shadow-sm group-hover:scale-105 transition-transform"
                />
                <div className="min-w-0 flex-grow">
                  <div className="text-[10px] font-bold text-gold uppercase tracking-wider">
                    {post.category}
                  </div>
                  <div className="text-sm font-medium text-navy truncate group-hover:text-gold transition-colors">
                    {post.title}
                  </div>
                </div>
                <div className="shrink-0 text-muted-foreground opacity-30 group-hover:opacity-100 group-hover:text-gold transition-all bg-white rounded-full p-1 shadow-sm border border-transparent group-hover:border-gold/30">
                  <Plus className="size-4" />
                </div>
              </div>
            ))}
            {availablePosts.length === 0 && (
              <div className="col-span-full text-center py-8 text-sm text-muted-foreground bg-muted/10 rounded-lg border border-dashed border-border/50">
                No other published articles available to select.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
