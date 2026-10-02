import re

# Update TabsTrigger in AdminUsers.tsx
with open("src/pages/admin/AdminUsers.tsx", "r") as f:
    content = f.read()

content = content.replace('<TabsTrigger value="groups" className="rounded-none px-6 py-2">Groups & Cohorts</TabsTrigger>', '<TabsTrigger value="groups" className="rounded-none px-6 py-2">Groups</TabsTrigger>')

with open("src/pages/admin/AdminUsers.tsx", "w") as f:
    f.write(content)

# Update Title in AdminGroupsTab.tsx
with open("src/pages/admin/AdminGroupsTab.tsx", "r") as f:
    content = f.read()

content = content.replace('<h3 className="text-xl font-bold text-navy">Groups & Cohorts</h3>', '<h3 className="text-xl font-bold text-navy">CLUBS/COHORTS/UNIVERSITIES/HUBS</h3>')

with open("src/pages/admin/AdminGroupsTab.tsx", "w") as f:
    f.write(content)
