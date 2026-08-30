import re

with open("src/config/roles.ts", "r", encoding="utf-8") as f:
    content = f.read()

content = content.replace('guest_public: "/apply"', 'guest_public: "/dashboard"')

with open("src/config/roles.ts", "w", encoding="utf-8") as f:
    f.write(content)
