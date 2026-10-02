import re

with open("src/hooks/useCourseTargeting.ts", "r") as f:
    content = f.read()

# Fix single() to maybeSingle()
content = content.replace('.single();', '.maybeSingle();')

with open("src/hooks/useCourseTargeting.ts", "w") as f:
    f.write(content)
