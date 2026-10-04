import re

with open("src/pages/admin/AdminGroupCategoriesTab.tsx", "r") as f:
    content = f.read()

if 'Pencil' not in content:
    content = content.replace('Trash2, Loader2', 'Trash2, Loader2, Pencil')
    content = content.replace('Trash2', 'Trash2, Pencil') # just in case Loader2 wasn't there first? wait Loader2 is there.

# Add state for edit modal
state_search = 'const [isCreateOpen, setIsCreateOpen] = useState(false);\n  const [newCat, setNewCat] = useState({ name: "", description: "" });'
state_replace = 'const [isCreateOpen, setIsCreateOpen] = useState(false);\n  const [newCat, setNewCat] = useState({ name: "", description: "" });\n  const [editCat, setEditCat] = useState<any>(null);'
content = content.replace(state_search, state_replace)

# Hook updateCategory
hook_search = 'const { getCategories, createCategory, deleteCategory } = useGroups();'
hook_replace = 'const { getCategories, createCategory, deleteCategory, updateCategory } = useGroups();'
content = content.replace(hook_search, hook_replace)

# Add handleEdit function
handle_edit = '''  const handleEdit = () => {
    updateCategory.mutate(
      { id: editCat.id, updates: { name: editCat.name, description: editCat.description } },
      { onSuccess: () => setEditCat(null) }
    );
  };'''

content = content.replace('const handleDelete = (id: string) => {', handle_edit + '\n\n  const handleDelete = (id: string) => {')

# Add Pencil button
btn_search = '<Button \n                      variant="ghost" \n                      size="sm" \n                      onClick={() => handleDelete(c.id)}'

btn_replace = '''<Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => setEditCat(c)} 
                      className="text-navy hover:bg-navy/10"
                    >
                      <Pencil className="size-4" />
                    </Button>
                    <Button \n                      variant="ghost" \n                      size="sm" \n                      onClick={() => handleDelete(c.id)}'''
content = content.replace(btn_search, btn_replace)

# Add edit modal
edit_modal = '''      <Dialog open={!!editCat} onOpenChange={(open) => !open && setEditCat(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Category</DialogTitle>
          </DialogHeader>
          {editCat && (
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Name</label>
                <Input
                  value={editCat.name}
                  onChange={(e) => setEditCat({ ...editCat, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Description</label>
                <Input
                  value={editCat.description || ""}
                  onChange={(e) => setEditCat({ ...editCat, description: e.target.value })}
                />
              </div>
            </div>
          )}
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setEditCat(null)}>Cancel</Button>
            <Button onClick={handleEdit} disabled={!editCat?.name || updateCategory.isPending}>
              {updateCategory.isPending ? <Loader2 className="size-4 animate-spin" /> : "Save"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>'''

content = content.replace('</div>\n  );\n}\n', edit_modal + '\n    </div>\n  );\n}\n')

with open("src/pages/admin/AdminGroupCategoriesTab.tsx", "w") as f:
    f.write(content)
