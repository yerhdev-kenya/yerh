import re
with open("src/pages/admin/ViewGroupModal.tsx", "r") as f:
    content = f.read()

content = re.sub(r'id=\{user-\}', 'id={user-}', content)
content = re.sub(r'htmlFor=\{user-\}', 'htmlFor={user-}', content)

with open("src/pages/admin/ViewGroupModal.tsx", "w") as f:
    f.write(content)
