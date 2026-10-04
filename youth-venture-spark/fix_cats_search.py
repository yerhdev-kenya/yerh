import re

with open("src/pages/admin/AdminGroupCategoriesTab.tsx", "r") as f:
    content = f.read()

pattern = re.compile(r'<div className="flex justify-between items-center">\s*<h2 className="text-xl font-bold text-navy">Group Categories</h2>\s*<Button onClick=\{\(\) => setIsCreateOpen\(true\)\} className="bg-navy text-white hover:bg-navy/90">\s*Create Category\s*</Button>\s*</div>')

new_header = '''<div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-navy">Group Categories</h2>
        <div className="flex items-center gap-4">
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <Input 
              placeholder="Search categories..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <Button onClick={() => setIsCreateOpen(true)} className="bg-navy text-white hover:bg-navy/90">
            Create Category
          </Button>
        </div>
      </div>'''

content = pattern.sub(new_header, content)

# I also need to ensure Input and Search are imported
if "import { Input }" not in content:
    content = content.replace('import { Button } from "@/components/ui/button";', 'import { Button } from "@/components/ui/button";\nimport { Input } from "@/components/ui/input";')
if "Search" not in content[:500]:
    content = content.replace('import { Trash2, Loader2, Pencil, Folder } from "lucide-react";', 'import { Trash2, Loader2, Pencil, Folder, Search } from "lucide-react";')

with open("src/pages/admin/AdminGroupCategoriesTab.tsx", "w") as f:
    f.write(content)
