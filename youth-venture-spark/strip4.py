import re

with open("src/pages/admin/AdminResourcesCms.tsx", "r", encoding="utf-8") as f:
    content = f.read()

content = re.sub(r'const EMPTY_MEMBER.*?\}[\s\n]*\}(?=\s*/\*\*\s*Mirrors the hero banner treatment)', '', content, flags=re.DOTALL)

with open("src/pages/admin/AdminResourcesCms.tsx", "w", encoding="utf-8") as f:
    f.write(content)
