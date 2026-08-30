import re

with open("src/pages/admin/AdminResourcesCms.tsx", "r", encoding="utf-8") as f:
    content = f.read()

# I will find "function AboutTeamEditor" and delete it up to "function BannerPreview"
start_idx = content.find("function AboutTeamEditor")
end_idx = content.find("function BannerPreview")

if start_idx != -1 and end_idx != -1:
    # Also find if there is an EMPTY_TIER or EMPTY_MEMBER before it
    pre_start = content.rfind("const EMPTY_TIER", 0, start_idx)
    if pre_start != -1:
        start_idx = pre_start
    content = content[:start_idx] + content[end_idx:]

with open("src/pages/admin/AdminResourcesCms.tsx", "w", encoding="utf-8") as f:
    f.write(content)
