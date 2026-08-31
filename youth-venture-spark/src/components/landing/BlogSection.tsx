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
    <section className="py-24 bg-[#0a1835]" id="blog">
      <div className="mx-auto max-w-[1440px] px-4 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-12">
          {/* Left Side: Blogs */}
          <div className="lg:col-span-8 flex flex-col">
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

            <div className={`relative group flex-1 ${posts.length === 0 ? "hidden" : ""}`}>
              <div className="overflow-hidden" ref={emblaRef}>
                <div className="flex -ml-4">
                  {posts.map((post) => (
                    <div key={post.id} className="flex-[0_0_100%] md:flex-[0_0_50%] min-w-0 pl-4">
                      <Link
                        to={`/blog/${post.slug}`}
                        className="cursor-pointer h-full flex flex-col group/card"
                      >
                        <div className="aspect-video w-full overflow-hidden rounded-xl bg-muted mb-4 relative">
                          <AppImage
                            src={post.cover_image_url}
                            alt={post.title}
                            className="h-full w-full object-cover group-hover/card:scale-105 transition-transform duration-700"
                          />
                          <div className="absolute bottom-4 right-4 bg-gold text-navy text-xs font-bold px-3 py-1.5 rounded uppercase tracking-wider">
                            {post.category}
                          </div>
                        </div>
                        <div className="flex flex-col flex-1">
                          <span className="text-gold font-bold text-sm mb-2">
                            {formatDate(post)}
                          </span>
                          <h3 className="font-display text-xl font-bold text-white mb-3 group-hover/card:text-gold transition-colors line-clamp-2 leading-snug">
                            {post.title}
                          </h3>
                          <p className="text-white/70 line-clamp-2 text-sm mb-4">{post.excerpt}</p>
                          <div className="mt-auto flex items-center gap-1 text-gold text-sm font-bold opacity-80 group-hover/card:opacity-100 transition-opacity">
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
