import re

with open("src/hooks/useGroups.ts", "r") as f:
    content = f.read()

content = content.replace('.select("*, profiles:user_id(*)")', '.select("*")')

with open("src/hooks/useGroups.ts", "w") as f:
    f.write(content)
