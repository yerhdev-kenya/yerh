import re

with open("src/pages/admin/AdminGroupCategoriesTab.tsx", "r") as f:
    content = f.read()

# I need to match the entire map block for categories
# It starts at {filteredCategories.map((c: any) => ( ... and ends at ))} before {filteredCategories.length === 0
# To be safe, I'll use regex.

pattern = re.compile(r'\{filteredCategories\.map\(\(c: any\) => \(\s*<div key=\{c\.id\}.*?</div>\s*\)\)}', re.DOTALL)

new_card = '''{filteredCategories.map((c: any) => (
                <div key={c.id} onClick={() => setViewCat(c)} className="bg-white border border-border/60 p-6 rounded-xl flex flex-col items-center text-center cursor-pointer hover:border-navy hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] hover:-translate-y-1 transition-all duration-300 relative group">
                  
                  <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-navy hover:bg-navy/5 rounded-full" onClick={(e) => { e.stopPropagation(); setEditCat(c); }}>
                      <Pencil className="size-3.5" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-red-500 hover:bg-red-50 rounded-full" onClick={(e) => { e.stopPropagation(); handleDelete(c.id); }} disabled={deleteCategory.isPending}>
                      {deleteCategory.isPending ? <Loader2 className="size-3.5 animate-spin" /> : <Trash2 className="size-3.5" />}
                    </Button>
                  </div>

                  <div className="relative mb-5 mt-4">
                    <Folder className="size-16 text-navy fill-gold transition-transform group-hover:scale-110 duration-300 drop-shadow-sm" />
                    <span className="absolute inset-0 flex items-center justify-center text-xs font-black text-white mt-1.5 drop-shadow-md">
                      {groups?.filter((g:any) => g.category_id === c.id).length || 0}
                    </span>
                  </div>
                  
                  <h4 className="font-bold text-navy uppercase tracking-widest text-sm mb-1.5">{c.name}</h4>
                  <p className="text-xs text-muted-foreground line-clamp-2 max-w-[200px] mb-6 min-h-[32px]">
                    {c.description || "No description"}
                  </p>

                  <div className="text-[11px] font-bold text-navy flex items-center gap-1 group-hover:text-gold transition-colors mt-auto tracking-wider uppercase">
                    View Groups &rarr;
                  </div>
                </div>
              ))}'''

content = pattern.sub(new_card, content)

with open("src/pages/admin/AdminGroupCategoriesTab.tsx", "w") as f:
    f.write(content)
