import re

with open("src/pages/admin/AdminBlogCms.tsx", "r", encoding="utf-8") as f:
    content = f.read()

# Replace the broken dialogs with the correct ones
content = content.replace(
    '<PostEditorDialog post={editorTarget} onClose={() => setEditorTarget(null)} />',
    '{editorOpen && <PostEditorDialog post={editing} onClose={() => setEditorOpen(false)} />}'
)

with open("src/pages/admin/AdminBlogCms.tsx", "w", encoding="utf-8") as f:
    f.write(content)
