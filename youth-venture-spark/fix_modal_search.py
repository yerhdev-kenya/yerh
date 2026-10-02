import re

with open("src/pages/admin/ViewGroupModal.tsx", "r") as f:
    content = f.read()

# Import Input and Search
if 'Search' not in content:
    content = content.replace('Trash2, Users', 'Trash2, Users, Search')
    content = content.replace('import { Checkbox } from "@/components/ui/checkbox";', 'import { Checkbox } from "@/components/ui/checkbox";\nimport { Input } from "@/components/ui/input";')

# Add searchQuery state
state_replace = 'const [selectedUsers, setSelectedUsers] = useState<string[]>([]);\n  const [searchQuery, setSearchQuery] = useState("");'
content = content.replace('const [selectedUsers, setSelectedUsers] = useState<string[]>([]);', state_replace)

# Filter users
filter_replace = '''const otherUsers = allUsers?.filter((u: any) => !memberUserIds.has(u.id)) || [];
  const filteredOtherUsers = otherUsers.filter((u: any) => 
    !searchQuery || 
    u.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
    u.email?.toLowerCase().includes(searchQuery.toLowerCase())
  );'''
content = content.replace('const otherUsers = allUsers?.filter((u: any) => !memberUserIds.has(u.id)) || [];', filter_replace)

# Update Select All to use filtered users
select_all_replace = '''  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      // Add all currently filtered users to the selection (keeping existing selections)
      const newSelections = new Set([...selectedUsers, ...filteredOtherUsers.map((u: any) => u.id)]);
      setSelectedUsers(Array.from(newSelections));
    } else {
      // Remove all currently filtered users from the selection
      const filteredIds = new Set(filteredOtherUsers.map((u: any) => u.id));
      setSelectedUsers(selectedUsers.filter(id => !filteredIds.has(id)));
    }
  };'''
content = re.sub(r'  const handleSelectAll = \(checked: boolean\) => \{[\s\S]*?  \};', select_all_replace, content)

# Add search input UI and change mapped array
ui_search = '''<div className="flex justify-between items-center mb-4 sticky top-0 bg-white z-10 pb-2 border-b">
              <div className="flex items-center gap-2">
                <Checkbox 
                  id="select-all" 
                  checked={selectedUsers.length === otherUsers.length && otherUsers.length > 0} 
                  onCheckedChange={(c) => handleSelectAll(c as boolean)} 
                />
                <label htmlFor="select-all" className="text-sm font-medium">Select All</label>
              </div>'''

ui_replace = '''<div className="flex flex-col gap-4 mb-4 sticky top-0 bg-white z-10 pb-2 border-b">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <Input 
                  placeholder="Search users by name or email..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <Checkbox 
                    id="select-all" 
                    checked={filteredOtherUsers.length > 0 && filteredOtherUsers.every((u:any) => selectedUsers.includes(u.id))} 
                    onCheckedChange={(c) => handleSelectAll(c as boolean)} 
                  />
                  <label htmlFor="select-all" className="text-sm font-medium">Select All {searchQuery && "Filtered"}</label>
                </div>'''

content = content.replace(ui_search, ui_replace)
content = content.replace('</div>\n            \n            {loadingUsers', '</div>\n            </div>\n            \n            {loadingUsers')
content = content.replace('{otherUsers.map((u: any) => (', '{filteredOtherUsers.map((u: any) => (')
content = content.replace('{otherUsers.length === 0 && (', '{filteredOtherUsers.length === 0 && (')

with open("src/pages/admin/ViewGroupModal.tsx", "w") as f:
    f.write(content)
