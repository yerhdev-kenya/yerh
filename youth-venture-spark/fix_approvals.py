import re

with open("src/pages/admin/AdminApprovalsTab.tsx", "r") as f:
    content = f.read()

# Add useState import
if "import { useState }" not in content:
    content = content.replace('import { useGroups } from "@/hooks/useGroups";', 'import { useState } from "react";\nimport { useGroups } from "@/hooks/useGroups";')

# Inject state and filter
pattern = re.compile(r'const \{ data: pending, isLoading \} = getPendingApprovals;')
new_vars = '''const { data: pending, isLoading } = getPendingApprovals;
  const [searchQuery, setSearchQuery] = useState("");

  const filteredPending = pending?.filter((p: any) => 
    !searchQuery || 
    p.profiles?.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
    p.profiles?.email?.toLowerCase().includes(searchQuery.toLowerCase()) || 
    p.groups?.name?.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];'''

content = pattern.sub(new_vars, content)

# Map over filteredPending
content = content.replace('pending?.length === 0 ? (', 'filteredPending.length === 0 ? (')
content = content.replace('pending?.map((p: any) => (', 'filteredPending.map((p: any) => (')

with open("src/pages/admin/AdminApprovalsTab.tsx", "w") as f:
    f.write(content)
