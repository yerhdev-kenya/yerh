import re

with open("src/pages/admin/AdminBlogCms.tsx", "r", encoding="utf-8") as f:
    content = f.read()

# Fix the mutateAsync data -> value
content = content.replace('await save.mutateAsync({\n        key: "blog_page",\n        data: {', 'await save.mutateAsync({\n        key: "blog_page",\n        value: {')

with open("src/pages/admin/AdminBlogCms.tsx", "w", encoding="utf-8") as f:
    f.write(content)
