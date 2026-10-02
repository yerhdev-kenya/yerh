import re

with open('src/pages/admin/AdminUsers.tsx', 'r') as f:
    content = f.read()

table_button = '''                      <td className="px-4 py-4">
                        <Button variant="outline" size="sm" onClick={() => setManagingGroupsUser(u)}>
                          Manage Groups
                        </Button>
                      </td>
                      <td className="px-4 py-4 text-right">'''

content = content.replace('                      <td className="px-4 py-4 text-right">', table_button)

with open('src/pages/admin/AdminUsers.tsx', 'w') as f:
    f.write(content)
