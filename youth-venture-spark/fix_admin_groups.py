import re

with open('src/pages/admin/AdminGroupsTab.tsx', 'r') as f:
    content = f.read()

content = content.replace('const { getGroups, createGroup, updateGroup } = useGroups();', 'const { getGroups, getCategories, createGroup, updateGroup, deleteGroup } = useGroups();')
content = content.replace('const { data: groups, isLoading } = getGroups;', 'const { data: groups, isLoading } = getGroups;\n  const { data: categories } = getCategories;')
content = content.replace('name: "", type: "",', 'name: "", category_id: "",')

content = content.replace('const uniqueTypes = Array.from(new Set(groups?.map((g) => g.type) ?? []));', 'const uniqueTypes = Array.from(new Set(groups?.map((g) => g.category_id) ?? []));')

content = content.replace('groups?.filter((g) => g.type === type)', 'groups?.filter((g) => g.category_id === type)')

content = content.replace('<h3 className="text-lg font-bold text-navy capitalize">{type}s</h3>', '<h3 className="text-lg font-bold text-navy capitalize">{categories?.find((c: any) => c.id === type)?.name || "Uncategorized"}s</h3>')

delete_btn = '''<div className="flex justify-end mt-4 pt-4 border-t border-border">
                      <Button variant="ghost" size="sm" onClick={() => { if(confirm("Delete this group? Make sure no members are left!")) { deleteGroup.mutate(g.id) } }} className="text-red-500 hover:text-red-700 hover:bg-red-50"><Trash2 className="size-4" /></Button>
                    </div>'''

content = content.replace('<div className="flex items-center gap-2 mt-4 pt-4 border-t border-border">', '<div className="flex justify-between items-center mt-4 pt-4 border-t border-border"><div className="flex items-center gap-2">')

content = content.replace('Open for applications\n                      </label>\n                    </div>\n                  </div>', 'Open for applications\n                      </label>\n                    </div><Button variant="ghost" size="sm" onClick={() => { if(confirm("Delete this group? Make sure no members are left!")) { deleteGroup.mutate(g.id) } }} className="text-red-500 hover:text-red-700 hover:bg-red-50"><Trash2 className="size-4" /></Button></div>\n                  </div>')

select_html = '''<select
                value={newGroup.category_id}
                onChange={(e) => setNewGroup({ ...newGroup, category_id: e.target.value })}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="">Select a category...</option>
                {categories?.map((c: any) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>'''

content = re.sub(r'<Input\s+value=\{newGroup\.type\}(.*?)\/>', select_html, content, flags=re.DOTALL)
content = content.replace('!newGroup.type', '!newGroup.category_id')
content = content.replace('import { Checkbox } from "@/components/ui/checkbox";', 'import { Checkbox } from "@/components/ui/checkbox";\nimport { Trash2 } from "lucide-react";')

with open('src/pages/admin/AdminGroupsTab.tsx', 'w') as f:
    f.write(content)
