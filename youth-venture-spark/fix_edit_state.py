import re

with open("src/pages/admin/AdminGroupsTab.tsx", "r") as f:
    content = f.read()

content = content.replace('const [newGroup, setNewGroup] = useState({ name: "", category_id: "", parent_group_id: "", description: "", is_open_for_applications: false });', 'const [newGroup, setNewGroup] = useState({ name: "", category_id: "", parent_group_id: "", description: "", is_open_for_applications: false });\n  const [editGroup, setEditGroup] = useState<any>(null);')

with open("src/pages/admin/AdminGroupsTab.tsx", "w") as f:
    f.write(content)
