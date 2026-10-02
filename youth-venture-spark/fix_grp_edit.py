import re

with open("src/pages/admin/AdminGroupsTab.tsx", "r") as f:
    content = f.read()

if 'Pencil' not in content:
    content = content.replace('Trash2, Loader2', 'Trash2, Loader2, Pencil')
    content = content.replace('Trash2', 'Trash2, Pencil')

# Add state for edit modal
state_search = 'const [isCreateOpen, setIsCreateOpen] = useState(false);\n    const [newGroup, setNewGroup] = useState({ name: "", category_id: "", parent_group_id: "", description: "", \nis_open_for_applications: false });'
state_replace = 'const [isCreateOpen, setIsCreateOpen] = useState(false);\n    const [newGroup, setNewGroup] = useState({ name: "", category_id: "", parent_group_id: "", description: "", \nis_open_for_applications: false });\n  const [editGroup, setEditGroup] = useState<any>(null);'
content = content.replace(state_search, state_replace)

# Add handleEdit function
handle_edit = '''  const handleEdit = () => {
    const payload: any = { ...editGroup };
    if (!payload.parent_group_id) {
      payload.parent_group_id = null;
    }
    delete payload.group_categories; // clean joined data
    updateGroup.mutate(
      { id: editGroup.id, updates: { name: payload.name, category_id: payload.category_id, parent_group_id: payload.parent_group_id, description: payload.description, is_open_for_applications: payload.is_open_for_applications } },
      { onSuccess: () => setEditGroup(null) }
    );
  };'''

content = content.replace('const handleCreate = () => {', handle_edit + '\n\n  const handleCreate = () => {')

# Add Pencil button
btn_search = '<Button \n                      variant="ghost" \n                      size="sm" \n                      onClick={() => { if(confirm("Delete this group? Make sure no members are left!")) { deleteGroup.mutate(g.id) } }}'

btn_replace = '''<Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => setEditGroup(g)} 
                      className="text-navy hover:bg-navy/10"
                    >
                      <Pencil className="size-4" />
                    </Button>
                    <Button \n                      variant="ghost" \n                      size="sm" \n                      onClick={() => { if(confirm("Delete this group? Make sure no members are left!")) { deleteGroup.mutate(g.id) } }}'''
content = content.replace(btn_search, btn_replace)

# Add edit modal
edit_modal = '''      <Dialog open={!!editGroup} onOpenChange={(open) => !open && setEditGroup(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Group</DialogTitle>
          </DialogHeader>
          {editGroup && (
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Name</label>
                <Input
                  value={editGroup.name}
                  onChange={(e) => setEditGroup({ ...editGroup, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Category</label>
                <select
                  value={editGroup.category_id}
                  onChange={(e) => setEditGroup({ ...editGroup, category_id: e.target.value })}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  {categories?.map((c: any) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Parent Group</label>
                <select
                  value={editGroup.parent_group_id || ""}
                  onChange={(e) => setEditGroup({ ...editGroup, parent_group_id: e.target.value })}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="">None</option>
                  {groups?.filter((g: any) => g.id !== editGroup.id).map((g: any) => (
                    <option key={g.id} value={g.id}>{g.name}</option>
                  ))}
                </select>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox
                  id="edit-open"
                  checked={editGroup.is_open_for_applications}
                  onCheckedChange={(checked) => setEditGroup({ ...editGroup, is_open_for_applications: checked as boolean })}
                />
                <label htmlFor="edit-open" className="text-sm font-medium">Open for applications</label>
              </div>
            </div>
          )}
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setEditGroup(null)}>Cancel</Button>
            <Button onClick={handleEdit} disabled={!editGroup?.name || !editGroup?.category_id || updateGroup.isPending}>
              {updateGroup.isPending ? <Loader2 className="size-4 animate-spin" /> : "Save"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>'''

content = content.replace('</div>\n    );\n  }', edit_modal + '\n      </div>\n    );\n  }')

with open("src/pages/admin/AdminGroupsTab.tsx", "w") as f:
    f.write(content)
