import re

for filename in ["src/pages/admin/AdminGroupCategoriesTab.tsx", "src/pages/admin/AdminGroupsTab.tsx"]:
    with open(filename, "r") as f:
        content = f.read()
    
    # Use regex to replace duplicate 'Pencil'
    content = content.replace("Trash2, Pencil, Loader2, Pencil", "Trash2, Loader2, Pencil")
    content = content.replace("Trash2, Loader2, Pencil, Pencil", "Trash2, Loader2, Pencil")
    
    with open(filename, "w") as f:
        f.write(content)
