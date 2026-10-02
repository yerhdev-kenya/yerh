import re

with open("src/pages/admin/ViewGroupModal.tsx", "r") as f:
    content = f.read()

skeleton_rows = '''<div className="space-y-2">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="flex items-center gap-3 p-3 border rounded-md">
                    <Skeleton className="size-8 rounded-md" />
                    <div className="space-y-2 flex-1">
                      <Skeleton className="h-4 w-[150px]" />
                      <Skeleton className="h-3 w-[100px]" />
                    </div>
                  </div>
                ))}
              </div>'''

content = content.replace('<Skeleton className="h-64" />', skeleton_rows)

with open("src/pages/admin/ViewGroupModal.tsx", "w") as f:
    f.write(content)
