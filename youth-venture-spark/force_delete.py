import re

with open("src/hooks/useGroups.ts", "r") as f:
    content = f.read()

# Delete everything from // getGroupMembers removed to become standalone hook up to const getPendingApprovals =
content = re.sub(
    r'  // getGroupMembers removed to become standalone hook.*?const getPendingApprovals =',
    '  const getPendingApprovals =',
    content,
    flags=re.DOTALL
)

with open("src/hooks/useGroups.ts", "w") as f:
    f.write(content)
