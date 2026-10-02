import re

with open("src/pages/admin/CourseTargetingTab.tsx", "r") as f:
    content = f.read()

content = content.replace('{finalPrice === 0 ? "FREE" :  }', '{finalPrice === 0 ? "FREE" : ${currency} }')

with open("src/pages/admin/CourseTargetingTab.tsx", "w") as f:
    f.write(content)
