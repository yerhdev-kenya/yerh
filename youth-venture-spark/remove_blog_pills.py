import re

with open("src/pages/Blog.tsx", "r", encoding="utf-8") as f:
    content = f.read()

# Remove pills inside the blog post cards
# Replace:
# <span className="px-4 py-1.5 rounded-full border border-border text-xs font-medium text-muted-foreground">
#   {featured.category}
# </span>
# With:
# <span className="text-xs font-bold text-gold uppercase tracking-wider">
#   {featured.category}
# </span>

content = re.sub(
    r'<span className="px-4 py-1\.5 rounded-full border border-border text-xs font-medium text-muted-foreground">\s*\{featured\.category\}\s*</span>',
    '<span className="text-xs font-bold text-gold uppercase tracking-wider">{featured.category}</span>',
    content
)

content = re.sub(
    r'<span className="px-4 py-1 rounded-full border border-border text-xs font-medium text-muted-foreground">\s*\{post\.category\}\s*</span>',
    '<span className="text-xs font-bold text-gold uppercase tracking-wider">{post.category}</span>',
    content
)

# And the absolute positioned category on hover?
content = re.sub(
    r'<div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 text-xs font-bold text-navy uppercase tracking-wider rounded">\s*\{post\.category\}\s*</div>',
    '', # Remove it entirely to clean up
    content
)

# Also category filters? The user said "remove all pills on the news page, find a way to show that information other than putting it in a pill."
# The category filter itself is a pill! Let's change the category filters to be a subtle underline list.
filters_replacement = """              <div className="flex flex-wrap items-center justify-center gap-6 mb-12 border-b border-border/50 pb-4">
                {categories.map((category) => (
                  <button
                    key={category}
                    onClick={() => {
                      setActiveCategory(category);
                      setVisibleCount(6);
                    }}
                    className={`text-sm font-bold uppercase tracking-wider pb-4 -mb-[17px] border-b-2 transition-colors ${
                      activeCategory === category
                        ? "border-gold text-navy"
                        : "border-transparent text-muted-foreground hover:text-navy"
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>"""

content = re.sub(r'<div className="flex flex-wrap items-center justify-center gap-3 mb-12">.*?</div>', filters_replacement, content, flags=re.DOTALL)

with open("src/pages/Blog.tsx", "w", encoding="utf-8") as f:
    f.write(content)
