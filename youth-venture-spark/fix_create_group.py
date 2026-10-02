import re

with open("src/pages/admin/AdminGroupsTab.tsx", "r") as f:
    content = f.read()

handle_create_replace = '''  const handleCreate = () => {
    const payload: any = { ...newGroup };
    if (!payload.parent_group_id) {
      delete payload.parent_group_id;
    }
    createGroup.mutate(payload, {
      onSuccess: () => {
        setIsCreateOpen(false);
        setNewGroup({ name: "", category_id: "", parent_group_id: "", description: "", is_open_for_applications: false });
      }
    });
  };'''

content = re.sub(r'  const handleCreate = async \(\) => \{\n    await createGroup\.mutateAsync\(newGroup\);\n    setIsCreateOpen\(false\);\n    setNewGroup\(\{ name: "", category_id: "", parent_group_id: "", description: "", is_open_for_applications: false \}\);\n  \};', handle_create_replace, content)

with open("src/pages/admin/AdminGroupsTab.tsx", "w") as f:
    f.write(content)
