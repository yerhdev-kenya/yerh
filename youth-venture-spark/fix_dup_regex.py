import re

with open("src/pages/admin/CourseTargetingTab.tsx", "r") as f:
    content = f.read()

# Fix the duplicate block inside the map
import re
pattern = r'(const isLinked = courseGroups\.some[^;]+;).*?const listPrice = course\.price_amount \|\| 0;.*?return \('
# We want to replace it with just the return statement
content = re.sub(pattern, r'\1\n                return (', content, flags=re.DOTALL)

with open("src/pages/admin/CourseTargetingTab.tsx", "w") as f:
    f.write(content)
