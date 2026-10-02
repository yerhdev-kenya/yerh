import re
with open("src/pages/admin/ViewGroupModal.tsx", "r") as f:
    content = f.read()

content = re.sub(r'id=\{user-\}', 'id={`user-${u.id}`}', content)
content = re.sub(r'htmlFor=\{user-\}', 'htmlFor={`user-${u.id}`}', content)

with open("src/pages/admin/ViewGroupModal.tsx", "w") as f:
    f.write(content)
