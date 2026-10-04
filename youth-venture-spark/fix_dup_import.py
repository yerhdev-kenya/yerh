import re

with open("src/pages/admin/AdminGroupCategoriesTab.tsx", "r") as f:
    content = f.read()

# Find duplicate import lines and remove one
lines = content.split('\n')
new_lines = []
useGroups_seen = False

for line in lines:
    if 'import { useGroups } from "@/hooks/useGroups";' in line:
        if useGroups_seen:
            continue
        useGroups_seen = True
    new_lines.append(line)

with open("src/pages/admin/AdminGroupCategoriesTab.tsx", "w") as f:
    f.write('\n'.join(new_lines))
