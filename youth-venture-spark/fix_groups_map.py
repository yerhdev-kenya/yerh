import re

with open("src/pages/admin/AdminGroupsTab.tsx", "r") as f:
    content = f.read()

content = content.replace('const uniqueTypes = Array.from(new Set(groups?.map((g) => g.category_id) ?? []));', 'const uniqueTypes = Array.from(new Set(filteredGroups.map((g) => g.category_id) ?? []));')
content = content.replace('{groups?.filter((g) => g.category_id === type).map((g) => (', '{filteredGroups.filter((g: any) => g.category_id === type).map((g: any) => (')
content = content.replace('{filteredGroups.length === 0 && (', '{!isLoading && filteredGroups.length === 0 && (')

with open("src/pages/admin/AdminGroupsTab.tsx", "w") as f:
    f.write(content)
