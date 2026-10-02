import re

with open('src/pages/admin/AdminUsers.tsx', 'r') as f:
    content = f.read()

content = content.replace('import { AdminGroupsTab } from "./AdminGroupsTab";', 'import { AdminGroupsTab } from "./AdminGroupsTab";\nimport { AdminGroupCategoriesTab } from "./AdminGroupCategoriesTab";')
content = content.replace('<TabsTrigger value="groups">Groups & Cohorts</TabsTrigger>', '<TabsTrigger value="categories">Categories</TabsTrigger>\n          <TabsTrigger value="groups">Groups & Cohorts</TabsTrigger>')
content = content.replace('<TabsContent value="groups">', '<TabsContent value="categories">\n          <AdminGroupCategoriesTab />\n        </TabsContent>\n        <TabsContent value="groups">')

with open('src/pages/admin/AdminUsers.tsx', 'w') as f:
    f.write(content)
