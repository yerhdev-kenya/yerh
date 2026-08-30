import sys

with open('src/pages/admin/AdminCourses.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

import_str = "import { useSetApproval } from '@/hooks/useAdmin';\nimport { supabase } from '@/lib/client';\n"
if "useSetApproval" not in content:
    content = import_str + content

with open('src/pages/admin/AdminCourses.tsx', 'w', encoding='utf-8') as f:
    f.write(content)
