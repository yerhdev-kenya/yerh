import re

with open("src/pages/admin/AdminGroupsTab.tsx", "r") as f:
    content = f.read()

pattern = re.compile(r'<div className="flex justify-between items-center">\s*<h2 className="text-xl font-bold text-navy">CLUBS/COHORTS/UNIVERSITIES/HUBS</h2>\s*<Button onClick=\{\(\) => setIsCreateOpen\(true\)\} className="bg-navy text-white hover:bg-navy/90">\s*Create Group\s*</Button>\s*</div>')

new_header = '''<div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-navy">CLUBS/COHORTS/UNIVERSITIES/HUBS</h2>
        <div className="flex items-center gap-4">
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <Input 
              placeholder="Search groups..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <Button onClick={() => setIsCreateOpen(true)} className="bg-navy text-white hover:bg-navy/90">
            Create Group
          </Button>
        </div>
      </div>'''

content = pattern.sub(new_header, content)

with open("src/pages/admin/AdminGroupsTab.tsx", "w") as f:
    f.write(content)
