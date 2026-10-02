import re

with open("src/pages/admin/AdminGroupsTab.tsx", "r") as f:
    content = f.read()

select_parent_html = '''<div className="space-y-2">
              <label className="text-sm font-medium">Parent Group (Optional)</label>
              <select
                value={newGroup.parent_group_id || ""}
                onChange={(e) => setNewGroup({ ...newGroup, parent_group_id: e.target.value })}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="">None (Top-Level Group)</option>
                {groups?.map((g: any) => (
                  <option key={g.id} value={g.id}>{g.name}</option>
                ))}
              </select>
            </div>'''

content = content.replace('name: "", category_id: "",', 'name: "", category_id: "", parent_group_id: "",')
content = content.replace('setNewGroup({ ...newGroup, description: e.target.value })}\n                placeholder="Optional description"\n              />\n            </div>', 'setNewGroup({ ...newGroup, description: e.target.value })}\n                placeholder="Optional description"\n              />\n            </div>\n            ' + select_parent_html)

content = content.replace('<h4 className="font-bold text-navy">{g.name}</h4>', '<h4 className="font-bold text-navy">{g.name}</h4>\n                      {g.parent_group_id && <div className="text-xs font-semibold text-navy/70 uppercase tracking-wider mb-1">Subgroup of: {groups?.find((p:any) => p.id === g.parent_group_id)?.name}</div>}')

with open("src/pages/admin/AdminGroupsTab.tsx", "w") as f:
    f.write(content)
