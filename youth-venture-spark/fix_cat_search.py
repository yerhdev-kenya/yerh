import re

with open("src/pages/admin/AdminGroupCategoriesTab.tsx", "r") as f:
    content = f.read()

# Add Search to imports and state
if 'Search' not in content:
    content = content.replace('Folder, Layers }', 'Folder, Layers, Search }')
    content = content.replace('import { Input } from "@/components/ui/input";', 'import { Input } from "@/components/ui/input";')
    # wait Input might not be imported if I only used Dialog
    if 'import { Input }' not in content:
        content = content.replace('import { Button }', 'import { Input } from "@/components/ui/input";\nimport { Button }')

state_replace = 'const [viewCat, setViewCat] = useState<any>(null);\n  const [searchQuery, setSearchQuery] = useState("");'
content = content.replace('const [viewCat, setViewCat] = useState<any>(null);', state_replace)

# Filter categories
filter_logic = '''  const filteredCategories = categories?.filter((c: any) => 
    !searchQuery || 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    c.description?.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];'''
content = content.replace('  const handleCreate = () => {', filter_logic + '\n\n  const handleCreate = () => {')

# Add search bar UI
search_ui = '''      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input 
            placeholder="Search categories..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <Button onClick={() => setIsCreateOpen(true)} className="bg-navy hover:bg-navy/90 text-white shrink-0">
          Create Category
        </Button>
      </div>'''

# Replace existing button div
old_header = '<div className="flex justify-end mb-6">\n        <Button onClick={() => setIsCreateOpen(true)} className="bg-navy hover:bg-navy/90 text-white">\n          Create Category\n        </Button>\n      </div>'
content = content.replace(old_header, search_ui)

# Update map
content = content.replace('categories?.map((c: any) =>', 'filteredCategories.map((c: any) =>')
content = content.replace('categories?.length === 0 &&', 'filteredCategories.length === 0 &&')

with open("src/pages/admin/AdminGroupCategoriesTab.tsx", "w") as f:
    f.write(content)
