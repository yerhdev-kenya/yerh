import re

with open("src/hooks/useGroups.ts", "r") as f:
    content = f.read()

# Remove the dangling useQuery block using regex
content = re.sub(
    r'  // getGroupMembers removed to become standalone hook\s*useQuery\(\{\s*queryKey: \["group_members", groupIds\].*?return data;\s*\},?\s*\);?',
    '',
    content,
    flags=re.DOTALL
)

with open("src/hooks/useGroups.ts", "w") as f:
    f.write(content)
