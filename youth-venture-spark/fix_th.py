import re

with open('src/pages/admin/AdminUsers.tsx', 'r') as f:
    content = f.read()

th = '''<th className="px-4 py-3 text-left">Groups</th>\n                  <th className="px-4 py-3 text-left">Joined</th>'''
content = content.replace('<th className="px-4 py-3 text-left">Joined</th>', th)

with open('src/pages/admin/AdminUsers.tsx', 'w') as f:
    f.write(content)
