import re

with open("src/pages/admin/AdminUsers.tsx", "r") as f:
    content = f.read()

content = content.replace('<TabsTrigger value="groups">Groups & Cohorts</TabsTrigger>', '<TabsTrigger value="groups">Groups</TabsTrigger>')

with open("src/pages/admin/AdminUsers.tsx", "w") as f:
    f.write(content)
