import re

with open("src/pages/admin/AdminApprovalsTab.tsx", "r") as f:
    content = f.read()

pattern = re.compile(r'<div className="flex justify-between items-center">\s*<h2 className="text-xl font-bold text-navy">Pending Approvals</h2>\s*</div>')

new_header = '''<div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-navy">Pending Approvals</h2>
        <div className="relative w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input 
            placeholder="Search approvals..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>'''

content = pattern.sub(new_header, content)

if "import { Input }" not in content:
    content = content.replace('import { Button } from "@/components/ui/button";', 'import { Button } from "@/components/ui/button";\nimport { Input } from "@/components/ui/input";')
if "Search" not in content[:500]:
    content = content.replace('import { CheckCircle, XCircle, Loader2 } from "lucide-react";', 'import { CheckCircle, XCircle, Loader2, Search } from "lucide-react";')


with open("src/pages/admin/AdminApprovalsTab.tsx", "w") as f:
    f.write(content)
