import re

# Fix import in ViewGroupModal
with open("src/pages/admin/ViewGroupModal.tsx", "r") as f:
    content = f.read()

content = content.replace('import { useAdminUsers } from "@/hooks/useAdminUsers";', 'import { useAdminUsers } from "@/hooks/useAdmin";')

with open("src/pages/admin/ViewGroupModal.tsx", "w") as f:
    f.write(content)

# Add hover styles to card in AdminGroupsTab
with open("src/pages/admin/AdminGroupsTab.tsx", "r") as f:
    content = f.read()

old_card = 'className="border border-border p-4 rounded-md flex flex-col justify-between cursor-pointer hover:border-navy hover:shadow-sm transition-all"'
new_card = 'className="border border-border p-4 rounded-md flex flex-col justify-between cursor-pointer hover:border-navy hover:shadow-md hover:-translate-y-1 transition-all duration-200"'

content = content.replace(old_card, new_card)

with open("src/pages/admin/AdminGroupsTab.tsx", "w") as f:
    f.write(content)
