import re

with open("src/pages/admin/AdminGroupCategoriesTab.tsx", "r") as f:
    content = f.read()

filter_logic = '''  const filteredCategories = categories?.filter((c: any) => 
    !searchQuery || 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    c.description?.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];'''

content = content.replace('const { data: groups } = useGroups().getGroups;', 'const { data: groups } = useGroups().getGroups;\n' + filter_logic)

with open("src/pages/admin/AdminGroupCategoriesTab.tsx", "w") as f:
    f.write(content)
