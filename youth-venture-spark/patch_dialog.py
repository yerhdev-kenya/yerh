import re

with open("src/pages/admin/AdminBlogCms.tsx", "r", encoding="utf-8") as f:
    content = f.read()

# Fix Dialog width
content = content.replace(
    '<DialogContent className="max-h-[90vh] overflow-y-auto overflow-x-hidden sm:max-w-3xl w-[95vw]">',
    '<DialogContent className="max-h-[90vh] overflow-y-auto w-full max-w-[95vw] md:max-w-4xl">'
)

# Fix Category UI (my regex failed before, I will use precise strings now)
old_category = """            <div>
              <Label htmlFor="blog-category">Category</Label>
              <Input
                id="blog-category"
                {...fieldProps("category")}
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="e.g. Success Story"
              />
              <p className="mt-1 text-xs text-muted-foreground">
                Categories become the filter buttons on the public blog.
              </p>
            </div>"""

new_category = """            <div className="relative flex flex-col min-w-0 overflow-hidden">
              <div className="flex items-center justify-between mb-1 w-full">
                <Label htmlFor="blog-category">Category</Label>
                <Button 
                  type="button" 
                  variant="link" 
                  size="sm" 
                  className="h-auto p-0 text-xs"
                  onClick={() => setIsManagingCategories(!isManagingCategories)}
                >
                  {isManagingCategories ? "Done" : "Manage Categories"}
                </Button>
              </div>
              
              {isManagingCategories ? (
                <div className="border border-border rounded-md p-3 bg-muted/30 space-y-3 w-full">
                  <div className="flex gap-2 w-full">
                    <Input 
                      className="min-w-0"
                      placeholder="New category..." 
                      value={newCategory} 
                      onChange={(e) => setNewCategory(e.target.value)} 
                      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addCategory(); } }}
                    />
                    <Button type="button" size="sm" onClick={addCategory} className="shrink-0">Add</Button>
                  </div>
                  <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto w-full">
                    {availableCategories.map(cat => (
                      <div key={cat} className="flex items-center gap-1 bg-white border border-border rounded-full px-2 py-1 text-xs whitespace-nowrap">
                        {cat}
                        <button type="button" onClick={() => removeCategory(cat)} className="text-muted-foreground hover:text-destructive p-0.5"><X className="size-3" /></button>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="w-full min-w-0 relative">
                  <Select value={category} onValueChange={setCategory}>
                    <SelectTrigger id="blog-category" className={`w-full bg-background ${activeField === "category" ? "ring-2 ring-gold" : ""}`}>
                      <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableCategories.map(cat => (
                        <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
              <p className="mt-1 text-xs text-muted-foreground truncate w-full">
                Categories become filter buttons on the public blog.
              </p>
            </div>"""

if old_category in content:
    content = content.replace(old_category, new_category)
else:
    print("COULD NOT FIND CATEGORY INPUT IN FILE!")

# I also need to ensure the `LivePreview` toolbar wraps, so it doesn't break the dialog width.
content = content.replace(
    'className="flex items-center gap-1 rounded-lg bg-background p-0.5 ring-1 ring-border"',
    'className="flex flex-wrap items-center gap-1 rounded-lg bg-background p-0.5 ring-1 ring-border"'
)
content = content.replace(
    '<div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-2.5">',
    '<div className="flex flex-col sm:flex-row sm:flex-wrap items-start sm:items-center justify-between gap-2 border-b border-border px-4 py-2.5">'
)

with open("src/pages/admin/AdminBlogCms.tsx", "w", encoding="utf-8") as f:
    f.write(content)
