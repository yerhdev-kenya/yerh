import re

with open("src/pages/admin/AdminGroupsTab.tsx", "r") as f:
    content = f.read()

bad_filter = '''  const filteredGroups = groups?.filter((g: any) => 
    !searchQuery || 
    g.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    g.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    categories?.find((c:any) => c.id === g.category_id)?.name.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];'''

good_filter = '''  const filteredGroups = groups?.filter((g: any) => 
    !searchQuery || 
    g.name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
    g.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    categories?.find((c:any) => c.id === g.category_id)?.name?.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];'''

content = content.replace(bad_filter, good_filter)

with open("src/pages/admin/AdminGroupsTab.tsx", "w") as f:
    f.write(content)
