import { Link, useParams } from "react-router-dom";
import { Navbar as PublicNav, Footer as PublicFooter } from "@/components/layout";
import { AppImage, Pill, ShareButton } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useBlogPost } from "@/hooks/useBlog";
import { ArrowLeft, Calendar, FileQuestion, User } from "lucide-react";

export default function BlogPostDetail() {
  const { slug } = useParams();
  const { data: post, isLoading } = useBlogPost(slug);

  const publishedDate = post
    ? new Date(post.published_at ?? post.created_at).toLocaleDateString(undefined, {
        year: "numeric",
        month: "long",
        day: "2-digit",
      })
    : "";

  return (
    <div className="min-h-screen bg-background">
      <PublicNav />

      <main className="mx-auto max-w-3xl px-4 py-14 lg:px-8">
        <Link
          to="/blog"
          className="inline-flex items-center gap-2 text-sm font-bold text-navy transition-colors hover:text-gold"
        >
          <ArrowLeft className="size-4" /> Back to all articles
        </Link>

        {isLoading && (
          <div className="mt-8 space-y-4">
            <Skeleton className="aspect-video w-full rounded-2xl" />
            <Skeleton className="h-10 w-3/4 rounded" />
            <Skeleton className="h-4 w-1/2 rounded" />
            <Skeleton className="h-64 w-full rounded" />
          </div>
        )}

        {!isLoading && !post && (
          <div className="mt-10 flex flex-col items-center gap-3 rounded-lg border border-dashed border-border bg-muted/30 p-10 text-center">
            <FileQuestion className="size-10 text-muted-foreground" />
            <div className="font-display text-lg font-semibold text-navy">Article not found</div>
            <p className="max-w-md text-sm text-muted-foreground">
              This article may have been unpublished or the link is out of date.
            </p>
            <Link to="/blog">
              <Button variant="outline" className="mt-2">
                Browse all articles
              </Button>
            </Link>
          </div>
        )}

        {!isLoading && post && (
          <article className="mt-8">
            <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-muted">
              <AppImage
                src={post.cover_image_url}
                alt={post.title}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Pill tone="gold">{post.category}</Pill>
              <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                <Calendar className="size-3.5" /> {publishedDate}
              </span>
              <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                <User className="size-3.5" /> {post.profiles?.full_name ?? "YERH Team"}
              </span>
            </div>

            <h1 className="mt-4 font-display text-3xl font-bold leading-tight text-navy md:text-4xl">
              {post.title}
            </h1>

            {post.excerpt && (
              <p className="mt-4 border-l-2 border-gold pl-4 text-lg text-muted-foreground">
                {post.excerpt}
              </p>
            )}

            <div className="mt-6 flex items-center justify-between border-y border-border/60 py-3">
              <span className="text-xs font-semibold uppercase tracking-widest text-gold">
                YERH Insights
              </span>
              <ShareButton
                url={`/blog/${post.slug}`}
                title={post.title}
                text={post.excerpt ?? post.title}
                variant="outline"
                label="Share"
              />
            </div>

            <div className="mt-8 whitespace-pre-line text-base leading-relaxed text-foreground">
              {post.body}
            </div>

            <div className="mt-12 border-t border-border/60 pt-6">
              <Link
                to="/blog"
                className="inline-flex items-center gap-2 text-sm font-bold text-navy transition-colors hover:text-gold"
              >
                <ArrowLeft className="size-4" /> Back to all articles
              </Link>
            </div>
          </article>
        )}
      </main>

      <PublicFooter />
    </div>
  );
}
