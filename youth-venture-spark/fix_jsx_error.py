import re
with open("src/pages/admin/ViewGroupModal.tsx", "r") as f:
    content = f.read()

content = content.replace("id={user-}", "id={user-}")
content = content.replace("htmlFor={user-}", "htmlFor={user-}")

with open("src/pages/admin/ViewGroupModal.tsx", "w") as f:
    f.write(content)
