import re

with open("src/pages/admin/AdminGroupCategoriesTab.tsx", "r") as f:
    content = f.read()

# Replace import to include Loader2
if 'Loader2' not in content:
    content = content.replace('import { Trash2 } from "lucide-react";', 'import { Trash2, Loader2 } from "lucide-react";')

# Update the delete button
btn_search = '<Button variant="ghost" size="sm" onClick={() => handleDelete(c.id)} className="text-red-500 hover:text-red-700 hover:bg-red-50">\n                      <Trash2 className="size-4" />\n                    </Button>'
btn_replace = '''<Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => handleDelete(c.id)} 
                      disabled={deleteCategory.isPending && deleteCategory.variables === c.id}
                      className="text-red-500 hover:text-red-700 hover:bg-red-50"
                    >
                      {deleteCategory.isPending && deleteCategory.variables === c.id ? (
                        <div className="flex items-center gap-2">
                          <Loader2 className="size-4 animate-spin" />
                          <span className="text-xs">Deleting...</span>
                        </div>
                      ) : (
                        <Trash2 className="size-4" />
                      )}
                    </Button>'''

content = content.replace(btn_search, btn_replace)

with open("src/pages/admin/AdminGroupCategoriesTab.tsx", "w") as f:
    f.write(content)

with open("src/pages/admin/AdminGroupsTab.tsx", "r") as f:
    content = f.read()

if 'Loader2' not in content:
    content = content.replace('import { Trash2 } from "lucide-react";', 'import { Trash2, Loader2 } from "lucide-react";')

# Update the delete button for groups
grp_btn_search = '<Button variant="ghost" size="sm" onClick={() => { if(confirm("Delete this group? Make sure no members are left!")) { deleteGroup.mutate(g.id) } }} className="text-red-500 hover:text-red-700 hover:bg-red-50"><Trash2 className="size-4" /></Button>'
grp_btn_replace = '''<Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => { if(confirm("Delete this group? Make sure no members are left!")) { deleteGroup.mutate(g.id) } }} 
                      disabled={deleteGroup.isPending && deleteGroup.variables === g.id}
                      className="text-red-500 hover:text-red-700 hover:bg-red-50"
                    >
                      {deleteGroup.isPending && deleteGroup.variables === g.id ? (
                        <div className="flex items-center gap-2">
                          <Loader2 className="size-4 animate-spin" />
                          <span className="text-xs">Deleting...</span>
                        </div>
                      ) : (
                        <Trash2 className="size-4" />
                      )}
                    </Button>'''

content = content.replace(grp_btn_search, grp_btn_replace)

with open("src/pages/admin/AdminGroupsTab.tsx", "w") as f:
    f.write(content)
