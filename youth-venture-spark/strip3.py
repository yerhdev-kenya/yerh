import re

with open("src/pages/admin/AdminResourcesCms.tsx", "r", encoding="utf-8") as f:
    content = f.read()

# Find the start of AboutTeamEditor and remove until the end of its function
# We know AboutTeamEditor is the last function in that block usually, or we can just match it properly.
content = re.sub(r'function AboutTeamEditor\(.*?\)\s*\{.*?\n\}\n(?=function|\Z)', '', content, flags=re.DOTALL)

with open("src/pages/admin/AdminResourcesCms.tsx", "w", encoding="utf-8") as f:
    f.write(content)
