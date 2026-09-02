import { Link, useParams } from "react-router-dom";
import { Navbar as PublicNav, Footer as PublicFooter } from "@/components/layout";
import { AppImage, Pill, ShareButton } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useBlogPost, useBlogPosts } from "@/hooks/useBlog";
import {
  ArrowLeft,
  Calendar,
  FileQuestion,
  User,
  Home,
  ChevronRight,
  TrendingUp,
} from "lucide-react";

export default function BlogPostDetail() {
  const { slug } = useParams();
  const { data: post, isLoading } = useBlogPost(slug);
  const { data: allPosts, isLoading: isLoadingAll } = useBlogPosts();

  const publishedDate = post
    ? new Date(post.published_at ?? post.created_at).toLocaleDateString(undefined, {
        year: "numeric",
        month: "long",
        day: "2-digit",
      })
    : "";

  const otherPosts = allPosts?.filter((p) => p.id !== post?.id).slice(0, 5) || [];

  return (
    <div className="min-h-screen bg-background selection:bg-gold/30">
      <PublicNav />

      {/* BREADCRUMBS & TOP NAV */}
      <div className="border-b border-border/50 bg-muted/10 hidden md:block">
        <div className="mx-auto max-w-7xl px-4 py-3 lg:px-8">
          <nav className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
            <Link to="/" className="flex items-center gap-1 hover:text-gold transition-colors">
              <Home className="size-3.5" /> Home
            </Link>
            <ChevronRight className="size-3" />
            <Link to="/blog" className="hover:text-gold transition-colors">
              Blog & News
            </Link>
            {post && (
              <>
                <ChevronRight className="size-3" />
                <span className="text-navy truncate max-w-[200px]">{post.title}</span>
              </>
            )}
          </nav>
        </div>
      </div>

      <main className="mx-auto max-w-7xl px-4 py-8 lg:py-14 lg:px-8">
        {/* MOBILE BACK BUTTON */}
        <div className="mb-6 md:hidden">
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 text-sm font-bold text-navy transition-colors hover:text-gold"
          >
            <ArrowLeft className="size-4" /> Back to all articles
          </Link>
        </div>

        {isLoading && (
          <div className="grid lg:grid-cols-3 gap-12">
            <div className="lg:col-span-2 space-y-4">
              <Skeleton className="aspect-video w-full rounded-2xl" />
              <Skeleton className="h-10 w-3/4 rounded" />
              <Skeleton className="h-4 w-1/2 rounded" />
              <Skeleton className="h-64 w-full rounded" />
            </div>
            <div className="space-y-6">
              <Skeleton className="h-8 w-1/2 rounded" />
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex gap-4">
                  <Skeleton className="size-24 rounded-lg shrink-0" />
                  <div className="space-y-2 flex-grow">
                    <Skeleton className="h-4 w-full rounded" />
                    <Skeleton className="h-4 w-2/3 rounded" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {!isLoading && !post && (
          <div className="mt-10 flex flex-col items-center gap-3 rounded-lg border border-dashed border-border bg-muted/30 p-10 text-center">
            <FileQuestion className="size-10 text-muted-foreground" />
            <div className="font-display text-lg font-semibold text-navy">Article not found</div>
            <p className="max-w-md text-sm text-muted-foreground">
              This article may have been unpublished or the link is out of date.
            </p>
            <div className="flex gap-3 mt-4">
              <Link to="/blog">
                <Button variant="outline">Browse all articles</Button>
              </Link>
              <Link to="/">
                <Button className="bg-navy text-white hover:bg-navy/90">Go Home</Button>
              </Link>
            </div>
          </div>
        )}

        {!isLoading && post && (
          <div className="grid lg:grid-cols-3 gap-12">
            {/* MAIN ARTICLE CONTENT (2/3 width) */}
            <article className="lg:col-span-2">
              <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-muted shadow-sm group">
                <AppImage
                  src={post.cover_image_url}
                  alt={post.title}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Pill tone="gold" className="uppercase tracking-wider text-[10px]">
                  {post.category}
                </Pill>
                <div className="flex items-center gap-4 text-xs font-medium text-muted-foreground border-l border-border/60 pl-4">
                  <span className="flex items-center gap-1.5">
                    <Calendar className="size-3.5" /> {publishedDate}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <User className="size-3.5" /> {post.profiles?.full_name ?? "YERH Team"}
                  </span>
                </div>
              </div>

              <h1 className="mt-5 font-display text-3xl font-bold leading-tight text-navy md:text-5xl lg:leading-[1.1]">
                {post.title}
              </h1>

              {post.excerpt && (
                <p className="mt-6 border-l-4 border-gold pl-5 text-xl font-medium text-muted-foreground leading-relaxed italic">
                  {post.excerpt}
                </p>
              )}

              <div className="mt-8 flex items-center justify-between border-y border-border/60 py-4 bg-muted/5 px-2">
                <span className="text-xs font-bold uppercase tracking-widest text-navy/40">
                  YERH Insights
                </span>
                <ShareButton
                  url={`/blog/${post.slug}`}
                  title={post.title}
                  text={post.excerpt ?? post.title}
                  variant="outline"
                  label="Share Article"
                />
              </div>

              <div className="mt-10 whitespace-pre-line text-[17px] leading-loose text-foreground prose prose-navy max-w-none prose-headings:font-display prose-headings:font-bold prose-a:text-gold prose-a:no-underline hover:prose-a:underline">
                {post.body}
              </div>
            </article>

            {/* SIDEBAR WIDGETS (1/3 width) */}
            <aside className="space-y-10">
              {/* LATEST NEWS WIDGET */}
              <div className="card-soft border border-border/50 p-6 shadow-sm sticky top-24">
                <h3 className="font-display text-lg font-bold text-navy flex items-center gap-2 mb-6 border-b border-border/50 pb-4">
                  <TrendingUp className="size-5 text-gold" /> Keep Reading
                </h3>

                {isLoadingAll ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} className="h-20 w-full rounded-lg" />
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col gap-6">
                    {otherPosts.map((p) => (
                      <Link
                        key={p.id}
                        to={`/blog/${p.slug}`}
                        className="group flex gap-4 items-start"
                      >
                        <div className="relative size-20 shrink-0 overflow-hidden rounded-lg bg-muted shadow-sm">
                          <AppImage
                            src={p.cover_image_url}
                            alt={p.title}
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                          />
                        </div>
                        <div className="min-w-0">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-gold mb-1 block">
                            {p.category}
                          </span>
                          <h4 className="text-sm font-bold text-navy leading-tight line-clamp-3 group-hover:text-gold transition-colors">
                            {p.title}
                          </h4>
                          <span className="text-[10px] text-muted-foreground mt-2 block font-medium">
                            {new Date(p.published_at ?? p.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      </Link>
                    ))}

                    {otherPosts.length === 0 && (
                      <p className="text-sm text-muted-foreground italic">
                        No other articles available.
                      </p>
                    )}
                  </div>
                )}

                <div className="mt-8 pt-4 border-t border-border/50">
                  <Link to="/blog">
                    <Button
                      variant="outline"
                      className="w-full font-bold text-navy hover:text-gold hover:border-gold transition-all"
                    >
                      View all articles <ArrowLeft className="size-4 ml-2 rotate-180" />
                    </Button>
                  </Link>
                </div>
              </div>

              {/* QUICK NAV WIDGET */}
              <div className="rounded-2xl bg-navy text-white p-6 shadow-lg relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10">
                  <Home className="size-24" />
                </div>
                <div className="relative z-10">
                  <h3 className="font-display text-xl font-bold mb-2">Join the Hub</h3>
                  <p className="text-sm text-white/70 mb-6 leading-relaxed">
                    Ready to take your entrepreneurial journey to the next level? Return to the
                    homepage to explore programs, resources, and networking opportunities.
                  </p>
                  <Link to="/">
                    <Button className="bg-gold text-navy hover:bg-gold/90 w-full font-bold">
                      Back to Homepage
                    </Button>
                  </Link>
                </div>
              </div>
            </aside>
          </div>
        )}
      </main>

      <PublicFooter />
    </div>
  );
}
