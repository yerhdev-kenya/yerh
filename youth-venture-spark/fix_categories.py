import re

with open("src/pages/admin/AdminGroupCategoriesTab.tsx", "r") as f:
    content = f.read()

# Add Folder icon and View Category state
if 'Folder' not in content:
    content = content.replace('Trash2, Loader2, Pencil', 'Trash2, Loader2, Pencil, Folder, Layers')
    content = content.replace('import { Skeleton } from "@/components/ui/skeleton";', 'import { Skeleton } from "@/components/ui/skeleton";\nimport { useGroups } from "@/hooks/useGroups";')
    content = content.replace('const [editCat, setEditCat] = useState<any>(null);', 'const [editCat, setEditCat] = useState<any>(null);\n  const [viewCat, setViewCat] = useState<any>(null);\n  const { data: groups } = useGroups().getGroups;')

# Modify the card UI to look like a folder
card_search = '<div key={c.id} className="border border-border p-4 rounded-md flex flex-col justify-between">'
card_replace = '<div key={c.id} onClick={() => setViewCat(c)} className="border border-border p-4 rounded-md flex flex-col justify-between cursor-pointer hover:border-navy hover:shadow-md hover:-translate-y-1 transition-all duration-200 bg-gradient-to-br from-white to-muted/20 relative overflow-hidden group">'
content = content.replace(card_search, card_replace)

title_search = '<h4 className="font-bold text-navy uppercase tracking-wider">{c.name}</h4>'
title_replace = '<div className="flex items-center gap-2 mb-2"><Folder className="size-5 text-navy/70 group-hover:text-navy transition-colors fill-navy/10" /><h4 className="font-bold text-navy uppercase tracking-wider">{c.name}</h4></div>'
content = content.replace(title_search, title_replace)

# Stop event propagation for buttons
edit_btn = 'onClick={() => setEditCat(c)}'
content = content.replace(edit_btn, 'onClick={(e) => { e.stopPropagation(); setEditCat(c); }}')
del_btn = 'onClick={() => handleDelete(c.id)}'
content = content.replace(del_btn, 'onClick={(e) => { e.stopPropagation(); handleDelete(c.id); }}')

# Add the View Category Modal
view_modal = '''      <Dialog open={!!viewCat} onOpenChange={(open) => !open && setViewCat(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl">
              <Folder className="size-6 text-navy fill-navy/10" />
              {viewCat?.name} Category
            </DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <h3 className="text-sm font-semibold text-muted-foreground mb-4 uppercase tracking-wider">Groups inside this category</h3>
            <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-2">
              {groups?.filter((g: any) => g.category_id === viewCat?.id).length === 0 ? (
                <div className="text-center py-8 text-muted-foreground border border-dashed rounded-md bg-muted/30">
                  No groups have been created in this category yet.
                </div>
              ) : (
                groups?.filter((g: any) => g.category_id === viewCat?.id).map((g: any) => (
                  <div key={g.id} className="flex items-center justify-between p-3 border rounded-md bg-white hover:border-navy transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="bg-navy/10 p-2 rounded-md"><Layers className="size-4 text-navy" /></div>
                      <div>
                        <div className="font-bold text-navy">{g.name}</div>
                        <div className="text-xs text-muted-foreground">{g.description || "No description provided"}</div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>'''

content = content.replace('    </div>\n  );\n}', view_modal + '\n    </div>\n  );\n}')

with open("src/pages/admin/AdminGroupCategoriesTab.tsx", "w") as f:
    f.write(content)
