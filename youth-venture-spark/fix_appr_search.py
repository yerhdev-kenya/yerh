import re

with open("src/pages/admin/AdminApprovalsTab.tsx", "r") as f:
    content = f.read()

# Check current imports
if 'Search' not in content:
    content = content.replace('import { CheckCircle, XCircle } from "lucide-react";', 'import { CheckCircle, XCircle, Search } from "lucide-react";')
    content = content.replace('import { Button } from "@/components/ui/button";', 'import { Button } from "@/components/ui/button";\nimport { Input } from "@/components/ui/input";')

state_replace = 'const [tab, setTab] = useState("all");\n  const [searchQuery, setSearchQuery] = useState("");'
content = content.replace('const [tab, setTab] = useState("all");', state_replace)

# AdminApprovalsTab currently filters by tab.
# Let's find where filtered list is defined.
# It might just map over approvals.
content = content.replace('const pending = approvals?.filter((a: any) => a.status === "pending")', 'const filteredApprovals = approvals?.filter((a:any) => !searchQuery || a.profiles?.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) || a.profiles?.email?.toLowerCase().includes(searchQuery.toLowerCase()) || a.groups?.name?.toLowerCase().includes(searchQuery.toLowerCase())) || [];\n  const pending = filteredApprovals.filter((a: any) => a.status === "pending")')
content = content.replace('const allList = approvals || []', 'const allList = filteredApprovals')
content = content.replace('const history = approvals?.filter((a: any) => a.status !== "pending")', 'const history = filteredApprovals.filter((a: any) => a.status !== "pending")')

# Inject Search UI next to the tabs
ui_search = '''<TabsList className="mb-4 bg-muted/50 w-full sm:w-auto h-auto flex flex-wrap justify-start p-1">\n        <TabsTrigger value="all" className="rounded-none px-6 py-2">All Requests</TabsTrigger>\n        <TabsTrigger value="pending" className="rounded-none px-6 py-2">Pending</TabsTrigger>\n        <TabsTrigger value="history" className="rounded-none px-6 py-2">History</TabsTrigger>\n      </TabsList>'''
ui_replace = '''<div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
        <TabsList className="bg-muted/50 w-full sm:w-auto h-auto flex flex-wrap justify-start p-1">
          <TabsTrigger value="all" className="rounded-none px-6 py-2">All Requests</TabsTrigger>
          <TabsTrigger value="pending" className="rounded-none px-6 py-2">Pending</TabsTrigger>
          <TabsTrigger value="history" className="rounded-none px-6 py-2">History</TabsTrigger>
        </TabsList>
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input 
            placeholder="Search by name, email, or group..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 bg-white"
          />
        </div>
      </div>'''

content = content.replace(ui_search, ui_replace)

with open("src/pages/admin/AdminApprovalsTab.tsx", "w") as f:
    f.write(content)
