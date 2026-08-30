import re

with open("src/pages/admin/AdminSiteContent.tsx", "r", encoding="utf-8") as f:
    content = f.read()

# 1. Add lucide-react missing icons
lucide_imports = re.search(r'import \{(.*?)\} from "lucide-react";', content, re.DOTALL)
if lucide_imports:
    current_icons = lucide_imports.group(1)
    if "Pencil" not in current_icons:
        content = content.replace(current_icons, current_icons + "  Pencil,\n")

# 2. Add Switch import
if "import { Switch }" not in content:
    content = 'import { Switch } from "@/components/ui/switch";\n' + content

# 3. Add useAdminCms imports
if "useAdminCms" not in content[:1000]:
    cms_imports = 'import { useAdminCms, useCreateAnnouncement, useUpdateAnnouncement, useDeleteAnnouncement } from "@/hooks/useCms";\n'
    content = cms_imports + content

# 4. AppImage is also used in Testimonial edit view! Let's make sure it's imported.
if "import { AppImage }" not in content and "AppImage" in content:
    content = 'import { AppImage } from "@/components/shared";\n' + content


with open("src/pages/admin/AdminSiteContent.tsx", "w", encoding="utf-8") as f:
    f.write(content)
