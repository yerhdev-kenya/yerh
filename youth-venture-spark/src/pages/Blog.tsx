import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Navbar, Footer } from "@/components/layout";
import { AppImage } from "@/components/shared";
import { Search, Tag, Calendar, User, ChevronRight, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useBlogPosts, type BlogPostWithAuthor } from "@/hooks/useBlog";
import { useSiteSetting } from "@/hooks/useCms";

function formatDate(post: BlogPostWithAuthor) {
  const iso = post.published_at ?? post.created_at;
  return new Date(iso).toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "2-digit",
  });
}

function authorName(post: BlogPostWithAuthor) {
  return post.profiles?.full_name ?? "YERH Team";
}


const DEFAULT_BLOG_PAGE = {
  hero_title: "News & Insights",
  hero_subtitle: "Stay updated with the latest success stories, resources, and platform updates from the YERH community.",
  hero_video_url: "https://videos.pexels.com/video-files/3129671/3129671-hd_1920_1080_30fps.mp4",
  popular_title: "Popular Articles",
  popular_subtitle: "YERH has been using the collective knowledge and experience to empower youth.",
  popular_slugs: [] as string[]
};

export default function Blog() {
  const { data: posts = [], isLoading } = useBlogPosts();
  const pageData = useSiteSetting("blog_page").data ?? DEFAULT_BLOG_PAGE;
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [visibleCount, setVisibleCount] = useState(6);

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(posts.map((p) => p.category)))],
    [posts],
  );

  const filteredPosts = useMemo(() => {
    const term = search.trim().toLowerCase();
    return posts.filter((post) => {
      const matchesCategory = activeCategory === "All" || post.category === activeCategory;
      const matchesSearch =
        !term ||
        post.title.toLowerCase().includes(term) ||
        (post.excerpt ?? "").toLowerCase().includes(term);
      return matchesCategory && matchesSearch;
    });
  }, [posts, activeCategory, search]);

  const displayedPosts = filteredPosts.slice(0, visibleCount);
  
  // Determine featured and secondary based on CMS slugs or default to latest
  const popularPosts = useMemo(() => {
    if (pageData.popular_slugs && pageData.popular_slugs.length > 0) {
      const selected = pageData.popular_slugs.map(slug => posts.find(p => p.slug === slug)).filter(Boolean) as BlogPostWithAuthor[];
      if (selected.length > 0) return selected;
    }
    return posts.slice(0, 4);
  }, [posts, pageData.popular_slugs]);
  
  const featured = popularPosts[0];
  const secondary = popularPosts.slice(1, 4);


  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />

      {/* Hero Section */}
      <div className="hero-reveal bg-navy pt-16 pb-24 relative overflow-hidden">
        <div className="hero-reveal-media absolute inset-0 z-0">
            {pageData.hero_video_url ? (
              <video
                src={pageData.hero_video_url}
                autoPlay
                loop
                muted
                playsInline
                className="w-full h-full object-cover opacity-60"
              />
            ) : (
              <img
                src="https://images.unsplash.com/photo-1542744094-24638ea0bc40?w=1600&q=80"
                alt="Blog hero"
                className="w-full h-full object-cover"
              />
            )}
            <div className="absolute inset-0 bg-navy/60 mix-blend-multiply" />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
          </div>
          <div className="hero-reveal-content container mx-auto px-4 lg:px-8 relative z-10 text-center">
            <h1 className="font-display text-4xl md:text-5xl lg:text-7xl font-bold text-white mb-6">
              {pageData.hero_title}
            </h1>
            <p className="text-white/80 text-lg max-w-2xl mx-auto">
              {pageData.hero_subtitle}
            </p>

          {/* Search Bar */}
          <div className="max-w-xl mx-auto mt-10 relative">
            <input
              type="text"
              placeholder="Search articles..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setVisibleCount(6);
              }}
              className="w-full h-14 pl-12 pr-4 rounded-full border-none focus:ring-2 focus:ring-gold shadow-lg outline-none text-navy"
            />
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Button className="absolute right-1.5 top-1.5 rounded-full bg-gold text-navy hover:bg-gold/90">
              Search
            </Button>
          </div>
        </div>
      </div>

      <main className="flex-grow container mx-auto px-4 lg:px-8 py-16">
        {isLoading ? (
          <BlogSkeleton />
        ) : posts.length === 0 ? (
          <div className="text-center py-24 text-muted-foreground">
            <Tag className="size-12 mx-auto mb-4 opacity-20" />
            <h3 className="font-display text-2xl font-bold text-navy mb-2">No articles yet</h3>
            <p className="max-w-md mx-auto">
              The YERH team hasn't published anything here yet. Check back soon for success stories,
              guides and platform updates.
            </p>
          </div>
        ) : (
          <>
            {/* Popular Articles Section */}
            <div className="mb-20">
              <div className="flex flex-col md:flex-row justify-between items-end mb-10 gap-6">
                <h2 className="font-display text-4xl lg:text-5xl font-bold text-navy">
                  Popular Articles
                </h2>
                <p className="text-muted-foreground text-sm lg:text-base max-w-sm text-left md:text-right">
                  YERH has been using the collective knowledge and experience to protect nature.
                </p>
              </div>

              <div className="grid lg:grid-cols-2 gap-8">
                {/* Left large article */}
                {featured && (
                  <Link to={`/blog/${featured.slug}`} className="group flex flex-col">
                    <div className="relative rounded-2xl overflow-hidden aspect-[4/3] mb-6">
                      <AppImage
                        src={featured.cover_image_url}
                        alt={featured.title}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    </div>
                    <h3 className="font-display text-3xl font-bold text-navy mb-4 group-hover:text-gold transition-colors leading-tight pr-8">
                      {featured.title}
                    </h3>
                    <div className="flex items-center gap-2">
                      <span className="px-4 py-1.5 rounded-full border border-border text-xs font-medium text-muted-foreground">
                        {featured.category}
                      </span>
                    </div>
                  </Link>
                )}

                {/* Right smaller articles */}
                <div className="flex flex-col gap-6 justify-between">
                  {secondary.map((post) => (
                    <Link
                      key={post.id}
                      to={`/blog/${post.slug}`}
                      className="group flex items-center gap-6"
                    >
                      <div className="relative rounded-2xl overflow-hidden w-40 h-40 shrink-0">
                        <AppImage
                          src={post.cover_image_url}
                          alt={post.title}
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                      </div>
                      <div className="flex flex-col py-2">
                        <h3 className="font-display text-xl font-bold text-navy mb-2 group-hover:text-gold transition-colors leading-snug">
                          {post.title}
                        </h3>
                        <p className="text-muted-foreground text-sm line-clamp-2 mb-4">
                          {post.excerpt}
                        </p>
                        <div className="flex items-center gap-2 mt-auto">
                          <span className="px-4 py-1 rounded-full border border-border text-xs font-medium text-muted-foreground">
                            {post.category}
                          </span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {/* Divider */}
            <hr className="border-border/50 mb-16" />

            {/* Category Filters */}
            <div className="flex flex-wrap items-center justify-center gap-3 mb-12">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => {
                    setActiveCategory(category);
                    setVisibleCount(6);
                  }}
                  className={`px-6 py-2 rounded-full text-sm font-bold transition-all ${
                    activeCategory === category
                      ? "bg-navy text-white shadow-md scale-105"
                      : "bg-surface text-navy hover:bg-navy/10 border border-border/50"
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>

            {/* Blog Grid */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {displayedPosts.map((post) => (
                <article
                  key={post.id}
                  className="group bg-white border border-border/50 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col"
                >
                  <Link
                    to={`/blog/${post.slug}`}
                    className="relative aspect-video overflow-hidden bg-muted block"
                  >
                    <AppImage
                      src={post.cover_image_url}
                      alt={post.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 text-xs font-bold text-navy uppercase tracking-wider rounded">
                      {post.category}
                    </div>
                  </Link>

                  <div className="p-6 flex flex-col flex-grow">
                    <div className="flex items-center gap-4 text-xs font-medium text-muted-foreground mb-4">
                      <span className="flex items-center gap-1">
                        <Calendar size={14} /> {formatDate(post)}
                      </span>
                      <span className="flex items-center gap-1">
                        <User size={14} /> {authorName(post)}
                      </span>
                    </div>

                    <h2 className="font-display text-xl font-bold text-navy mb-3 group-hover:text-gold transition-colors line-clamp-2">
                      <Link to={`/blog/${post.slug}`}>{post.title}</Link>
                    </h2>

                    <p className="text-muted-foreground text-sm line-clamp-3 mb-6 flex-grow">
                      {post.excerpt}
                    </p>

                    <Link
                      to={`/blog/${post.slug}`}
                      className="flex items-center gap-2 text-navy font-bold text-sm hover:text-gold transition-colors mt-auto w-max"
                    >
                      Read Article <ChevronRight size={16} />
                    </Link>
                  </div>
                </article>
              ))}
            </div>

            {filteredPosts.length === 0 && (
              <div className="text-center py-24 text-muted-foreground">
                <Tag className="size-12 mx-auto mb-4 opacity-20" />
                <h3 className="text-xl font-bold text-navy mb-2">No articles found</h3>
                <p>
                  We couldn't find any articles
                  {activeCategory !== "All" ? ` in the "${activeCategory}" category` : ""}
                  {search.trim() ? ` matching "${search.trim()}"` : ""}.
                </p>
              </div>
            )}

            <div className="flex justify-center mt-12 mb-8">
              {visibleCount < filteredPosts.length ? (
                <Button
                  onClick={() => setVisibleCount(filteredPosts.length)}
                  variant="outline"
                  className="px-8 h-12 rounded-full border-navy/20 hover:bg-navy/5 text-navy font-bold flex items-center gap-2"
                >
                  View More <ChevronDown className="size-4" />
                </Button>
              ) : filteredPosts.length > 6 ? (
                <Button
                  onClick={() => setVisibleCount(6)}
                  variant="outline"
                  className="px-8 h-12 rounded-full border-navy/20 hover:bg-navy/5 text-navy font-bold flex items-center gap-2"
                >
                  View Less <ChevronUp className="size-4" />
                </Button>
              ) : null}
            </div>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}

function BlogSkeleton() {
  return (
    <div>
      <div className="mb-20 grid lg:grid-cols-2 gap-8">
        <div>
          <Skeleton className="aspect-[4/3] w-full rounded-2xl" />
          <Skeleton className="mt-6 h-8 w-3/4 rounded" />
          <Skeleton className="mt-3 h-6 w-28 rounded-full" />
        </div>
        <div className="flex flex-col gap-6">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex items-center gap-6">
              <Skeleton className="size-40 shrink-0 rounded-2xl" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-6 w-3/4 rounded" />
                <Skeleton className="h-4 w-full rounded" />
                <Skeleton className="h-4 w-2/3 rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="rounded-2xl border border-border/50 overflow-hidden">
            <Skeleton className="aspect-video w-full" />
            <div className="p-6 space-y-3">
              <Skeleton className="h-3 w-1/2 rounded" />
              <Skeleton className="h-6 w-3/4 rounded" />
              <Skeleton className="h-4 w-full rounded" />
              <Skeleton className="h-4 w-5/6 rounded" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
