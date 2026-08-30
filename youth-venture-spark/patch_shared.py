import re

with open("src/app/routes/shared.ts", "r", encoding="utf-8") as f:
    content = f.read()

content = content.replace('"youth_entrepreneur",', '"guest_public",\n  "youth_entrepreneur",')

with open("src/app/routes/shared.ts", "w", encoding="utf-8") as f:
    f.write(content)
