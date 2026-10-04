import re

with open("src/pages/admin/AdminGroupsTab.tsx", "r") as f:
    content = f.read()

# Add Search to imports and state
if 'Search' not in content:
    content = content.replace('Trash2, Loader2, Pencil', 'Trash2, Loader2, Pencil, Search')

state_replace = 'const [viewGroup, setViewGroup] = useState<any>(null);\n  const [searchQuery, setSearchQuery] = useState("");'
content = content.replace('const [viewGroup, setViewGroup] = useState<any>(null);', state_replace)

# Filter groups
filter_logic = '''  const filteredGroups = groups?.filter((g: any) => 
    !searchQuery || 
    g.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    g.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    categories?.find((c:any) => c.id === g.category_id)?.name.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];'''
content = content.replace('  const handleEdit = () => {', filter_logic + '\n\n  const handleEdit = () => {')

# Add search bar UI
search_ui = '''      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input 
            placeholder="Search groups..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <Button onClick={() => setIsCreateOpen(true)} className="bg-navy hover:bg-navy/90 text-white shrink-0">
          Create Group
        </Button>
      </div>'''

# Replace existing button div
old_header = '<div className="flex justify-end mb-6">\n        <Button onClick={() => setIsCreateOpen(true)} className="bg-navy hover:bg-navy/90 text-white">\n          Create Group\n        </Button>\n      </div>'
content = content.replace(old_header, search_ui)

# Update map
# Find the actual map in AdminGroupsTab which looks like: categories?.map((cat: any) => { const catGroups = groups?.filter...
# Wait, groups are grouped by category!
content = content.replace('const catGroups = groups?.filter((g: any) => g.category_id === cat.id)', 'const catGroups = filteredGroups.filter((g: any) => g.category_id === cat.id)')
content = content.replace('groups?.length === 0', 'filteredGroups.length === 0')
content = content.replace('const uncategorized = groups?.filter((g: any) => !g.category_id)', 'const uncategorized = filteredGroups.filter((g: any) => !g.category_id)')

with open("src/pages/admin/AdminGroupsTab.tsx", "w") as f:
    f.write(content)
