import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { useCallback, useEffect } from "react";
import { CommunityLiveFeed } from "./CommunityLiveFeed";
import { AppImage } from "@/components/shared";
import { useBlogPosts, type BlogPostWithAuthor } from "@/hooks/useBlog";

function formatDate(post: BlogPostWithAuthor) {
  return new Date(post.published_at ?? post.created_at).toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "2-digit",
  });
}

export function BlogSection() {
  const { data: posts = [], isLoading } = useBlogPosts();
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, align: "start" }, [
    Autoplay({ delay: 6000 }),
  ]);

  // Slides arrive after the first render, so embla has to recount them.
  useEffect(() => {
    emblaApi?.reInit();
  }, [emblaApi, posts.length]);

  const scrollPrev = useCallback(() => emblaApi && emblaApi.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi && emblaApi.scrollNext(), [emblaApi]);

  return (
    <section className="w-full max-w-full overflow-hidden py-24 bg-[#0a1835]" id="blog">
      <div className="mx-auto max-w-[1440px] px-4 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Left Side: Blogs */}
          <div className="lg:col-span-8 flex flex-col min-w-0">
            <div className="flex items-center justify-between mb-8 border-b border-white/20 pb-4">
              <h2 className="font-display text-2xl md:text-3xl font-bold text-white">
                News & Updates
              </h2>
              <Link
                to="/blog"
                className="flex items-center gap-1 text-gold font-bold hover:text-gold/80 transition-colors text-sm"
              >
                See All News & Media <ArrowRight size={16} />
              </Link>
            </div>

            {!isLoading && posts.length === 0 && (
              <p className="py-10 text-white/60">No news published yet — check back soon.</p>
            )}

            <div
              className={`relative group flex-1 max-w-full overflow-hidden ${posts.length === 0 ? "hidden" : ""}`}
            >
              <div className="overflow-hidden max-w-full" ref={emblaRef}>
                <div className="flex -ml-4 max-w-full">
                  {posts.map((post) => (
                    <div
                      key={post.id}
                      className="flex-[0_0_100%] md:flex-[0_0_50%] min-w-0 max-w-full pl-4"
                    >
                      <Link
                        to={`/blog/${post.slug}`}
                        className="group/card flex h-full w-full max-w-full cursor-pointer flex-col overflow-hidden"
                      >
                        <div className="relative mb-4 aspect-video w-full overflow-hidden rounded-xl bg-muted">
                          <AppImage
                            src={post.cover_image_url}
                            alt={post.title}
                            className="h-full w-full object-cover transition-transform duration-700 group-hover/card:scale-105"
                          />
                          <div className="absolute bottom-4 right-4 rounded bg-gold px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-navy">
                            {post.category}
                          </div>
                        </div>
                        <div className="flex min-w-0 flex-1 flex-col">
                          <span className="mb-2 text-sm font-bold text-gold">
                            {formatDate(post)}
                          </span>
                          <h3 className="mb-3 min-w-0 break-words font-display text-xl font-bold leading-snug text-white transition-colors group-hover/card:text-gold line-clamp-2">
                            {post.title}
                          </h3>
                          <p className="mb-4 min-w-0 break-words text-sm text-white/70 line-clamp-2">
                            {post.excerpt}
                          </p>
                          <div className="mt-auto flex items-center gap-1 text-sm font-bold text-gold opacity-80 transition-opacity group-hover/card:opacity-100">
                            View More <ArrowRight className="size-4" />
                          </div>
                        </div>
                      </Link>
                    </div>
                  ))}
                </div>
              </div>

              {/* Navigation Arrows for Carousel */}
              <button
                onClick={scrollPrev}
                className="absolute -left-4 md:-left-6 top-[30%] size-10 bg-white rounded-full flex items-center justify-center shadow-lg border border-border/50 text-navy hover:text-gold transition-colors opacity-0 group-hover:opacity-100 z-10"
              >
                <ChevronLeft size={20} />
              </button>
              <button
                onClick={scrollNext}
                className="absolute -right-4 md:-right-6 top-[30%] size-10 bg-white rounded-full flex items-center justify-center shadow-lg border border-border/50 text-navy hover:text-gold transition-colors opacity-0 group-hover:opacity-100 z-10"
              >
                <ChevronRight size={20} />
              </button>
            </div>

            <div className="mt-8 flex justify-start">
              <Link
                to="/blog"
                className="flex items-center gap-2 text-white/90 hover:text-gold transition-colors font-medium border border-white/20 hover:border-gold px-6 py-2.5 rounded-full"
              >
                View all News & Updates <ArrowRight size={16} />
              </Link>
            </div>
          </div>

          {/* Right Side: Community Live Feed */}
          <div className="lg:col-span-4">
            <CommunityLiveFeed />
          </div>
        </div>
      </div>
    </section>
  );
}
