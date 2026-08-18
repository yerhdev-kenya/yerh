import { useState } from "react";
import { Link } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import { Pill, SectionTitle, EmptyHint, AppImage, ImageUploadField } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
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
      title="Admin · Blog"
      subtitle="Write, edit and publish the articles that appear on the public News & Insights page."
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
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="e.g. Success Story"
              />
              <p className="mt-1 text-xs text-muted-foreground">
                Categories become the filter buttons on the public blog.
              </p>
            </div>
          </div>

          <ImageUploadField
            label="Cover image"
            scope="cms"
            value={coverUrl}
            onChange={setCoverUrl}
            hint="Shown on the blog grid and at the top of the article. Landscape works best."
          />

          <div>
            <Label htmlFor="blog-excerpt">Excerpt</Label>
            <Textarea
              id="blog-excerpt"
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
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={16}
              className="font-sans leading-relaxed"
              placeholder="Write the full article here. Line breaks are preserved exactly as typed."
            />
          </div>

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
