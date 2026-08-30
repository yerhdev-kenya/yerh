import re

# Update useCms.ts
with open("src/hooks/useCms.ts", "r", encoding="utf-8") as f:
    content = f.read()

content = content.replace(
    'queryKey: ["site_settings", key],',
    'queryKey: ["site_settings", key],\n      refetchInterval: 3000,'
)
with open("src/hooks/useCms.ts", "w", encoding="utf-8") as f:
    f.write(content)

# Update useBlog.ts
with open("src/hooks/useBlog.ts", "r", encoding="utf-8") as f:
    content_blog = f.read()

content_blog = content_blog.replace(
    'queryKey: ["blog_posts"],',
    'queryKey: ["blog_posts"],\n      refetchInterval: 3000,'
)
with open("src/hooks/useBlog.ts", "w", encoding="utf-8") as f:
    f.write(content_blog)
