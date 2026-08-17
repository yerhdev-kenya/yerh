import { Link } from "react-router-dom";
import { ScrollReveal } from "@/components/yerh/ScrollReveal";
import { PRODUCTS } from "@/app/mock-data";
import { Button } from "@/components/ui/button";
import { Star, ArrowRight } from "lucide-react";

export function MarketplaceSection() {
  return (
    <section id="marketplace" className="border-t border-border bg-background overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 py-24 lg:px-8">
        <ScrollReveal direction="left" distance="60px">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-12">
            <div>
              <h2 className="mt-3 font-display text-4xl font-bold tracking-tight text-navy md:text-5xl">Our Marketplace</h2>
            </div>
            <Link to="/marketplace" className="group flex items-center gap-1 text-sm font-medium text-navy hover:text-gold transition-colors">
              Explore all products
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </ScrollReveal>

        <div className="mt-12 flex flex-col md:flex-row h-[400px] lg:h-[450px] w-full gap-4">
          {PRODUCTS.slice(0, 4).map((product, idx) => (
            <ScrollReveal
              key={product.id}
              delay={idx * 150}
              direction="up"
              distance="40px"
              className="group relative flex-1 min-w-0 transition-[flex] duration-[800ms] ease-[cubic-bezier(0.22,1,0.36,1)] hover:flex-[4] rounded-3xl overflow-hidden shadow-elevated cursor-pointer"
            >
              {/* Background */}
              <div className={`absolute inset-0 bg-gradient-to-br ${product.imageGradient || "from-navy to-navy/80"}`} />

              {/* Image Overlay */}
              <div className="absolute inset-0 bg-navy z-10 flex items-center justify-center overflow-hidden">
                <img
                  src={`https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=1000&auto=format&fit=crop&sig=${idx}`}
                  alt="Video Placeholder"
                  className="absolute inset-0 w-full h-full object-cover opacity-40 group-hover:opacity-60 mix-blend-overlay scale-100 group-hover:scale-110 transition-all duration-[8s] ease-linear"
                />
                <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors duration-500" />
                <div className="size-16 md:size-20 rounded-full border border-white/30 bg-white/10 backdrop-blur-md flex items-center justify-center z-20 group-hover:scale-110 transition-all duration-[800ms]">
                  <div className="w-0 h-0 border-t-[8px] md:border-t-[10px] border-t-transparent border-l-[12px] md:border-l-[16px] border-l-white border-b-[8px] md:border-b-[10px] border-b-transparent ml-1" />
                </div>
              </div>

              {/* Gradient for readability */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent z-20" />

              {/* Content */}
              <div className="absolute inset-x-0 bottom-0 p-6 flex flex-col justify-end z-30 transition-all duration-[800ms]">
                <div className="translate-y-0 transition-transform duration-[800ms]">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-gold/90 whitespace-nowrap">
                      {product.category}
                    </span>
                    <div className="flex items-center gap-1 text-xs text-white/90 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-[800ms] delay-300">
                      <Star className="size-3 fill-gold text-gold" />
                      <span className="font-medium">{product.rating}</span>
                      <span className="opacity-75 mx-1">•</span>
                      <span>{product.seller}</span>
                    </div>
                  </div>

                  <h3 className="font-display font-bold text-xl md:text-2xl text-white leading-tight mb-2 line-clamp-2 group-hover:line-clamp-none transition-all duration-500">
                    {product.name}
                  </h3>

                  <div className="grid grid-rows-[0fr] group-hover:grid-rows-[1fr] transition-all duration-[800ms] overflow-hidden opacity-0 group-hover:opacity-100">
                    <div className="min-h-0">
                      <p className="text-sm text-white/80 line-clamp-2 mt-2 mb-6 max-w-lg">{product.description}</p>
                      <div className="flex items-center justify-between pt-4 border-t border-white/20">
                        <div className="flex flex-col">
                          <span className="text-xs text-white/60 mb-1">Asking Price</span>
                          <span className="font-display font-bold text-xl text-gold">KES {product.price.toLocaleString()}</span>
                        </div>
                        <Link to="/marketplace">
                          <Button size="sm" className="rounded-full bg-white text-navy hover:bg-gold hover:text-navy group/btn">
                            Explore Listing <ArrowRight className="ml-2 size-4 transition-transform group-hover/btn:translate-x-1" />
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
