import re

with open("src/pages/Blog.tsx", "r", encoding="utf-8") as f:
    content = f.read()

# Add useSiteSetting import
content = content.replace('import { useBlogPosts, type BlogPostWithAuthor } from "@/hooks/useBlog";', 'import { useBlogPosts, type BlogPostWithAuthor } from "@/hooks/useBlog";\nimport { useSiteSetting } from "@/hooks/useCms";')

# Define default settings
defaults = """
const DEFAULT_BLOG_PAGE = {
  hero_title: "News & Insights",
  hero_subtitle: "Stay updated with the latest success stories, resources, and platform updates from the YERH community.",
  hero_video_url: "https://videos.pexels.com/video-files/3129671/3129671-hd_1920_1080_30fps.mp4",
  popular_title: "Popular Articles",
  popular_subtitle: "YERH has been using the collective knowledge and experience to empower youth.",
  popular_slugs: [] as string[]
};
"""
content = content.replace('export default function Blog() {', defaults + '\nexport default function Blog() {')

# Hook usage
content = content.replace('const { data: posts = [], isLoading } = useBlogPosts();', 'const { data: posts = [], isLoading } = useBlogPosts();\n  const pageData = useSiteSetting("blog_page").data ?? DEFAULT_BLOG_PAGE;')

# Hero section replacement
hero_pattern = r'<div className="hero-reveal-media absolute inset-0 z-0">.*?</div>.*?<div className="hero-reveal-content container mx-auto px-4 lg:px-8 relative z-10 text-center">\s*<h1 className="font-display text-4xl md:text-5xl lg:text-7xl font-bold text-white mb-6">.*?</h1>\s*<p className="text-white/80 text-lg max-w-2xl mx-auto">.*?</p>'
new_hero = """<div className="hero-reveal-media absolute inset-0 z-0">
            {pageData.hero_video_url ? (
              <video
                src={pageData.hero_video_url}
                autoPlay
                loop
                muted
                playsInline
                className="w-full h-full object-cover opacity-20"
              />
            ) : (
              <img
                src="https://images.unsplash.com/photo-1542744094-24638ea0bc40?w=1600&q=80"
                alt="Blog hero"
                className="w-full h-full object-cover"
              />
            )}
            <div className="absolute inset-0 bg-navy/80 mix-blend-multiply" />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
          </div>
          <div className="hero-reveal-content container mx-auto px-4 lg:px-8 relative z-10 text-center">
            <h1 className="font-display text-4xl md:text-5xl lg:text-7xl font-bold text-white mb-6">
              {pageData.hero_title}
            </h1>
            <p className="text-white/80 text-lg max-w-2xl mx-auto">
              {pageData.hero_subtitle}
            </p>"""
content = re.sub(hero_pattern, new_hero, content, flags=re.DOTALL)

# Popular Articles text replacement
content = content.replace('<h2 className="font-display text-4xl lg:text-5xl font-bold text-navy">\n                    Popular Articles\n                  </h2>', '<h2 className="font-display text-4xl lg:text-5xl font-bold text-navy">\n                    {pageData.popular_title}\n                  </h2>')
content = content.replace('<p className="text-muted-foreground text-sm lg:text-base max-w-sm text-left md:text-right">\n                    YERH has been using the collective knowledge and experience to protect nature.\n                  </p>', '<p className="text-muted-foreground text-sm lg:text-base max-w-sm text-left md:text-right">\n                    {pageData.popular_subtitle}\n                  </p>')

# Logic for featured
featured_logic = """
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
"""
content = re.sub(r'const featured = posts\[0\];\s*const secondary = posts\.slice\(1, 4\);', featured_logic, content)

with open("src/pages/Blog.tsx", "w", encoding="utf-8") as f:
    f.write(content)
