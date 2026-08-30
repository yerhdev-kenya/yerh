import re

with open("src/pages/Blog.tsx", "r", encoding="utf-8") as f:
    content = f.read()

# Change video opacity from opacity-20 to opacity-60
content = content.replace('className="w-full h-full object-cover opacity-20"', 'className="w-full h-full object-cover opacity-60"')

# Change the overlay to be slightly less dark so the video is clearer
content = content.replace('className="absolute inset-0 bg-navy/80 mix-blend-multiply"', 'className="absolute inset-0 bg-navy/60 mix-blend-multiply"')

with open("src/pages/Blog.tsx", "w", encoding="utf-8") as f:
    f.write(content)
