import re

with open("src/pages/admin/ViewGroupModal.tsx", "r") as f:
    content = f.read()

handle_add_replace = '''  const handleAddSelected = async () => {
    try {
      for (const userId of selectedUsers) {
        await addMember.mutateAsync({ groupId: group.id, userId });
      }
      setSelectedUsers([]);
    } catch (err: any) {
      console.error("Error adding members:", err);
      alert("Failed to add member: " + err.message);
    }
  };'''

content = re.sub(r'  const handleAddSelected = async \(\) => \{\n    for \(const userId of selectedUsers\) \{\n      await addMember\.mutateAsync\(\{ groupId: group\.id, userId \}\);\n    \}\n    setSelectedUsers\(\[\]\);\n  \};', handle_add_replace, content)

with open("src/pages/admin/ViewGroupModal.tsx", "w") as f:
    f.write(content)
