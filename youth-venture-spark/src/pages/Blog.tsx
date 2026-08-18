import { useState } from "react";
import { Navbar, Footer } from "@/components/layout";
import {
  ArrowRight,
  Search,
  Tag,
  Calendar,
  User,
  ChevronRight,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const BLOG_POSTS = [
  {
    id: 1,
    category: "Success Story",
    title: "How AgriLink Scaled to 10k Farmers",
    excerpt:
      "Discover how one young founder used the YERH platform to connect smallholder farmers with buyers across East Africa, drastically improving crop yield.",
    image: "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?w=800&q=80",
    date: "October 12, 2026",
    author: "Jane Doe",
  },
  {
    id: 2,
    category: "Resource",
    title: "5 Things Investors Look for in Seed Rounds",
    excerpt:
      "Preparing for your first raise? Here is what top venture capitalists in our network are looking for when reviewing early stage pitch decks.",
    image: "https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=800&q=80",
    date: "September 05, 2026",
    author: "Michael Smith",
  },
  {
    id: 3,
    category: "Platform Update",
    title: "New Modules Added to YERH Curriculum",
    excerpt:
      "We've just launched 3 new intensive courses on Financial Modeling and Go-to-Market strategy based on direct feedback from our last cohort.",
    image: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&q=80",
    date: "August 28, 2026",
    author: "YERH Team",
  },
  {
    id: 4,
    category: "Event",
    title: "Recap: Nairobi Founders Meetup 2026",
    excerpt:
      "Over 500 aspiring entrepreneurs gathered in Nairobi to network, share ideas, and pitch their startups to local angel investors.",
    image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80",
    date: "August 15, 2026",
    author: "Sarah W.",
  },
  {
    id: 5,
    category: "Guide",
    title: "Navigating Legal Compliance for Startups",
    excerpt:
      "A comprehensive guide on intellectual property, business registration, and navigating the legal landscape for tech startups in Africa.",
    image: "https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=800&q=80",
    date: "July 30, 2026",
    author: "Dr. Kamau",
  },
  {
    id: 6,
    category: "Success Story",
    title: "EcoBuild Wins Global Innovation Challenge",
    excerpt:
      "YERH alumni EcoBuild takes home the top prize at the Global Sustainability Awards for their recycled building materials.",
    image: "https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&q=80",
    date: "July 12, 2026",
    author: "Jane Doe",
  },
  {
    id: 7,
    category: "Resource",
    title: "The Ultimate Guide to Pitching",
    excerpt:
      "Master the art of the pitch with this comprehensive guide designed for African startups seeking early-stage funding.",
    image: "https://images.unsplash.com/photo-1556761175-4b46a572b786?w=800&q=80",
    date: "July 01, 2026",
    author: "Michael Smith",
  },
  {
    id: 8,
    category: "Platform Update",
    title: "Introducing the New Mentor Network",
    excerpt:
      "Connect seamlessly with over 200 vetted mentors using our new intelligent matching algorithm.",
    image: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=800&q=80",
    date: "June 25, 2026",
    author: "YERH Team",
  },
  {
    id: 9,
    category: "Success Story",
    title: "From Campus to Series A: The Finova Story",
    excerpt:
      "How three university friends built a leading fintech infrastructure provider with the help of the YERH incubator.",
    image: "https://images.unsplash.com/photo-1553877522-43269d4ea984?w=800&q=80",
    date: "June 10, 2026",
    author: "Sarah W.",
  },
];

const CATEGORIES = ["All", "Success Story", "Resource", "Platform Update", "Event", "Guide"];

export default function Blog() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [visibleCount, setVisibleCount] = useState(6);

  const filteredPosts =
    activeCategory === "All"
      ? BLOG_POSTS
      : BLOG_POSTS.filter((post) => post.category === activeCategory);

  const displayedPosts = filteredPosts.slice(0, visibleCount);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />

      {/* Hero Section */}
      <div className="bg-navy pt-16 pb-24 relative overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1542744094-24638ea0bc40?w=1600&q=80"
            alt="Blog hero"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-navy/80 mix-blend-multiply" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
        </div>
        <div className="container mx-auto px-4 lg:px-8 relative z-10 text-center">
          <h1 className="font-display text-4xl md:text-5xl lg:text-7xl font-bold text-white mb-6">
            News & <span className="text-gold">Insights</span>
          </h1>
          <p className="text-white/80 text-lg max-w-2xl mx-auto">
            Stay updated with the latest success stories, resources, and platform updates from the
            YERH community.
          </p>

          {/* Search Bar */}
          <div className="max-w-xl mx-auto mt-10 relative">
            <input
              type="text"
              placeholder="Search articles..."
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
            <article className="group cursor-pointer flex flex-col">
              <div className="relative rounded-2xl overflow-hidden aspect-[4/3] mb-6">
                <img
                  src={BLOG_POSTS[0].image}
                  alt={BLOG_POSTS[0].title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <h3 className="font-display text-3xl font-bold text-navy mb-4 group-hover:text-gold transition-colors leading-tight pr-8">
                {BLOG_POSTS[0].title}
              </h3>
              <div className="flex items-center gap-2">
                <span className="px-4 py-1.5 rounded-full border border-border text-xs font-medium text-muted-foreground">
                  {BLOG_POSTS[0].category}
                </span>
              </div>
            </article>

            {/* Right smaller articles */}
            <div className="flex flex-col gap-6 justify-between">
              {BLOG_POSTS.slice(1, 4).map((post) => (
                <article key={post.id} className="group cursor-pointer flex items-center gap-6">
                  <div className="relative rounded-2xl overflow-hidden w-40 h-40 shrink-0">
                    <img
                      src={post.image}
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
                </article>
              ))}
            </div>
          </div>
        </div>

        {/* Divider */}
        <hr className="border-border/50 mb-16" />

        {/* Category Filters */}
        <div className="flex flex-wrap items-center justify-center gap-3 mb-12">
          {CATEGORIES.map((category) => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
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
              <div className="relative aspect-video overflow-hidden bg-muted">
                <img
                  src={post.image}
                  alt={post.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 text-xs font-bold text-navy uppercase tracking-wider rounded">
                  {post.category}
                </div>
              </div>

              <div className="p-6 flex flex-col flex-grow">
                <div className="flex items-center gap-4 text-xs font-medium text-muted-foreground mb-4">
                  <span className="flex items-center gap-1">
                    <Calendar size={14} /> {post.date}
                  </span>
                  <span className="flex items-center gap-1">
                    <User size={14} /> {post.author}
                  </span>
                </div>

                <h2 className="font-display text-xl font-bold text-navy mb-3 group-hover:text-gold transition-colors line-clamp-2">
                  {post.title}
                </h2>

                <p className="text-muted-foreground text-sm line-clamp-3 mb-6 flex-grow">
                  {post.excerpt}
                </p>

                <button className="flex items-center gap-2 text-navy font-bold text-sm hover:text-gold transition-colors mt-auto w-max">
                  Read Article <ChevronRight size={16} />
                </button>
              </div>
            </article>
          ))}
        </div>

        {filteredPosts.length === 0 && (
          <div className="text-center py-24 text-muted-foreground">
            <Tag className="size-12 mx-auto mb-4 opacity-20" />
            <h3 className="text-xl font-bold text-navy mb-2">No articles found</h3>
            <p>We couldn't find any articles in the "{activeCategory}" category.</p>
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
      </main>

      <Footer />
    </div>
  );
}
