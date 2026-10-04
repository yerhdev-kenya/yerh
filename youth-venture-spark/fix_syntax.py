import re

with open("src/pages/admin/AdminGroupCategoriesTab.tsx", "r") as f:
    content = f.read()

content = content.replace('<Trash2, Pencil className="size-4" />', '<Trash2 className="size-4" />')

with open("src/pages/admin/AdminGroupCategoriesTab.tsx", "w") as f:
    f.write(content)

with open("src/pages/admin/AdminGroupsTab.tsx", "r") as f:
    content = f.read()

content = content.replace('<Trash2, Pencil className="size-4" />', '<Trash2 className="size-4" />')

with open("src/pages/admin/AdminGroupsTab.tsx", "w") as f:
    f.write(content)
