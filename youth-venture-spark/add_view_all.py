import re

with open("src/components/landing/BlogSection.tsx", "r", encoding="utf-8") as f:
    content = f.read()

# Add a "View all" link at the bottom of the left side (after the carousel)
replacement = """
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
"""

content = content.replace("""
            </div>
          </div>

          {/* Right Side: Community Live Feed */}
""", replacement)

with open("src/components/landing/BlogSection.tsx", "w", encoding="utf-8") as f:
    f.write(content)
