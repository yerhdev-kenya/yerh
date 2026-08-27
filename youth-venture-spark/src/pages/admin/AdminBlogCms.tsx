import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import { Pill, SectionTitle, EmptyHint, AppImage, ImageUploadField } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LivePreview } from "@/components/admin/LivePreview";
import { previewHighlight } from "@/components/admin/preview-highlight";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SiteContentInner } from "./AdminSiteContent";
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
import {
  useAdminBlogPosts,
  useCreateBlogPost,
  useUpdateBlogPost,
  useDeleteBlogPost,
  slugify,
  type BlogPostWithAuthor,
} from "@/hooks/useBlog";
import type { BlogPost } from "@/lib/rows";
import { Plus, Pencil, Trash2, ExternalLink, Newspaper } from "lucide-react";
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
          <Link to="/blog">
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
          <TabsTrigger value="blog" className="rounded-none border-b-2 border-transparent data-[state=active]:border-gold data-[state=active]:bg-transparent data-[state=active]:shadow-none pb-2 text-base">Blog & News</TabsTrigger>
          <TabsTrigger value="site" className="rounded-none border-b-2 border-transparent data-[state=active]:border-gold data-[state=active]:bg-transparent data-[state=active]:shadow-none pb-2 text-base">Site Content</TabsTrigger>
        </TabsList>
        <TabsContent value="blog" className="mt-0">
<section>
        <SectionTitle
          title="All articles"
          subtitle={`${posts.length} total · ${publishedCount} published · ${posts.length - publishedCount} draft${
            posts.length - publishedCount === 1 ? "" : "s"
          }`}
        />

        {isLoading ? (
          <Skeleton className="h-64 rounded-xl" />
        ) : posts.length === 0 ? (
          <EmptyHint>No articles yet — write the first one.</EmptyHint>
        ) : (
          <div className="card-soft overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 text-left">Article</th>
                  <th className="px-4 py-3 text-left">Category</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-left">Date</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {posts.map((p) => (
                  <tr key={p.id} className="hover:bg-muted/30">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <AppImage
                          src={p.cover_image_url}
                          alt=""
                          className="size-12 shrink-0 rounded-md"
                        />
                        <div className="min-w-0">
                          <div className="truncate font-medium text-navy">{p.title}</div>
                          <div className="truncate text-xs text-muted-foreground">
                            /blog/{p.slug} · {p.profiles?.full_name ?? "YERH Team"}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Pill>{p.category}</Pill>
                    </td>
                    <td className="px-4 py-3">
                      <Pill tone={p.is_published ? "success" : "warning"}>
                        {p.is_published ? "Published" : "Draft"}
                      </Pill>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {formatDate(p.published_at ?? p.created_at)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => togglePublish(p)}
                          disabled={updatePost.isPending}
                        >
                          {p.is_published ? "Unpublish" : "Publish"}
                        </Button>
                        {p.is_published && (
                          <Link to={`/blog/${p.slug}`} aria-label={`Open ${p.title}`}>
                            <Button size="sm" variant="ghost">
                              <ExternalLink className="size-4" />
                            </Button>
                          </Link>
                        )}
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => openEdit(p)}
                          aria-label={`Edit ${p.title}`}
                        >
                          <Pencil className="size-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setDeleteTarget(p)}
                          aria-label={`Delete ${p.title}`}
                        >
                          <Trash2 className="size-4 text-rose-500" />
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

      {editorOpen && (
        <PostEditorDialog
          key={editing?.id ?? "new"}
          post={editing}
          onClose={() => setEditorOpen(false)}
        />
      )}

      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete "{deleteTarget?.title}"?</AlertDialogTitle>
            <AlertDialogDescription>
              This permanently removes the article. Anyone holding a link to /blog/
              {deleteTarget?.slug} will get a "not found" page.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              disabled={deletePost.isPending}
              className="bg-rose-600 hover:bg-rose-700"
            >
              {deletePost.isPending ? "Deleting…" : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
        </TabsContent>
        <TabsContent value="site" className="mt-0 pt-4">
          <SiteContentInner />
        </TabsContent>
      </Tabs>
    </AppShell>
  );
}

function PostEditorDialog({ post, onClose }: { post: BlogPost | null; onClose: () => void }) {
  const { user } = useAuth();
  const createPost = useCreateBlogPost();
  const updatePost = useUpdateBlogPost();
  const isEdit = !!post;

  const [title, setTitle] = useState(post?.title ?? "");
  const [slug, setSlug] = useState(post?.slug ?? "");
  // Once the editor types their own slug we stop deriving it from the title.
  const [slugLocked, setSlugLocked] = useState(!!post);
  const [category, setCategory] = useState(post?.category ?? "general");
  const [excerpt, setExcerpt] = useState(post?.excerpt ?? "");
  const [body, setBody] = useState(post?.body ?? "");
  const [coverUrl, setCoverUrl] = useState<string | null>(post?.cover_image_url ?? null);
  const [isPublished, setIsPublished] = useState(post?.is_published ?? false);

  /** Which editor field has focus, so the preview can highlight what it drives. */
  const [activeField, setActiveField] = useState<PreviewField | null>(null);
  /** A post shows up in two places; the preview follows whichever is relevant. */
  const [surface, setSurface] = useState<PreviewSurface>("article");

  // Body only exists on the article page — jump there rather than leaving the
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
      toast.error("Couldn't build a URL slug — add letters or numbers to the title.");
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
        toast.success(isPublished ? "Article published" : "Draft created", {
          description: title.trim(),
        });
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
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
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
                Public link: /blog/{slugify(slug || title) || "…"}
              </p>
            </div>
            <div>
              <Label htmlFor="blog-category">Category</Label>
              <Input
                id="blog-category"
                {...fieldProps("category")}
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="e.g. Success Story"
              />
              <p className="mt-1 text-xs text-muted-foreground">
                Categories become the filter buttons on the public blog.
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
              <div className="flex items-center gap-1 rounded-lg bg-background p-0.5 ring-1 ring-border">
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
            {isPending ? "Saving…" : isEdit ? "Save changes" : "Create article"}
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
