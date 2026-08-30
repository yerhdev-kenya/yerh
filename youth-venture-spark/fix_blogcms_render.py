import re

with open("src/pages/admin/AdminBlogCms.tsx", "r", encoding="utf-8") as f:
    content = f.read()

content = content.replace('{/* Create / Edit Dialog */}\n      <Dialog', '<BlogPageCmsSection posts={posts as BlogPost[]} />\n\n      {/* Create / Edit Dialog */}\n      <Dialog')

# If it's not exactly that string, let's use a regex to inject it before <Dialog open={createOpen}
content = re.sub(r'(?=<Dialog open=\{createOpen\})', '<BlogPageCmsSection posts={posts as BlogPost[]} />\n\n      ', content)

with open("src/pages/admin/AdminBlogCms.tsx", "w", encoding="utf-8") as f:
    f.write(content)
