import re

with open("src/pages/admin/AdminBlogCms.tsx", "r", encoding="utf-8") as f:
    content = f.read()

content = content.replace(
    'import { useAuth } from "@/app/auth-context";',
    'import { useAuth } from "@/app/auth-context";\nimport { supabase } from "@/lib/client";'
)

with open("src/pages/admin/AdminBlogCms.tsx", "w", encoding="utf-8") as f:
    f.write(content)
