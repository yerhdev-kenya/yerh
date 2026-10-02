import re

with open("src/hooks/useGroups.ts", "r") as f:
    content = f.read()

content = content.replace('queryClient.invalidateQueries({ queryKey: ["user_groups"] });', 'queryClient.invalidateQueries({ queryKey: ["user_groups"] });\n      queryClient.invalidateQueries({ queryKey: ["group_members"] });')

with open("src/hooks/useGroups.ts", "w") as f:
    f.write(content)
