import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { useCallback } from "react";
import { CommunityLiveFeed } from "./CommunityLiveFeed";

const POSTS = [
  {
    id: 1,
    category: "Success Story",
    title: "How AgriLink Scaled to 10k Farmers",
    excerpt:
      "Discover how one young founder used the YERH platform to connect smallholder farmers with buyers across East Africa.",
    image: "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?w=600&q=80",
    date: "October 12, 2026",
  },
  {
    id: 2,
    category: "Resource",
    title: "5 Things Investors Look for in Seed Rounds",
    excerpt:
      "Preparing for your first raise? Here is what top venture capitalists in our network are looking for.",
    image: "https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=600&q=80",
    date: "September 05, 2026",
  },
  {
    id: 3,
    category: "Platform Update",
    title: "New Modules Added to YERH Curriculum",
    excerpt:
      "We've just launched 3 new intensive courses on Financial Modeling and Go-to-Market strategy.",
    image: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=600&q=80",
    date: "August 28, 2026",
  },
];

export function BlogSection() {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, align: "start" }, [
    Autoplay({ delay: 6000 }),
  ]);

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

            <div className="relative group flex-1">
              <div className="overflow-hidden" ref={emblaRef}>
                <div className="flex -ml-4">
                  {POSTS.map((post) => (
                    <div key={post.id} className="flex-[0_0_100%] md:flex-[0_0_50%] min-w-0 pl-4">
                      <div className="cursor-pointer h-full flex flex-col group/card">
                        <div className="aspect-video w-full overflow-hidden rounded-xl bg-muted mb-4 relative">
                          <img
                            src={post.image}
                            alt={post.title}
                            className="h-full w-full object-cover group-hover/card:scale-105 transition-transform duration-700"
                          />
                          <div className="absolute bottom-4 right-4 bg-gold text-navy text-xs font-bold px-3 py-1.5 rounded uppercase tracking-wider">
                            {post.category}
                          </div>
                        </div>
                        <div className="flex flex-col flex-1">
                          <span className="text-gold font-bold text-sm mb-2">{post.date}</span>
                          <h3 className="font-display text-xl font-bold text-white mb-3 group-hover/card:text-gold transition-colors line-clamp-2 leading-snug">
                            {post.title}
                          </h3>
                          <p className="text-white/70 line-clamp-2 text-sm mb-4">{post.excerpt}</p>
                          <div className="mt-auto flex items-center gap-1 text-gold text-sm font-bold opacity-80 group-hover/card:opacity-100 transition-opacity">
                            View More <ArrowRight className="size-4" />
                          </div>
                        </div>
                      </div>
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
