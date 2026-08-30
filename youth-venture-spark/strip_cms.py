import re

with open("src/pages/admin/AdminResourcesCms.tsx", "r", encoding="utf-8") as f:
    content = f.read()

# 1. Remove CorePillars imports
content = re.sub(r'import\s*\{[^}]*DEFAULT_ABOUT_PILLARS[^}]*\}\s*from\s*"@/components/about/CorePillars";', '', content)

# 2. Remove TeamSection imports
content = re.sub(r'import\s*\{[^}]*DEFAULT_ABOUT_TEAM[^}]*\}\s*from\s*"@/components/about/TeamSection";', '', content)

# 3. In AboutUsCmsSection, remove pillars and team fetches and usages
content = re.sub(r'const pillars = useSiteSetting<AboutPillarsContent>\("about_pillars"\);\n', '', content)
content = re.sub(r'const team = useSiteSetting<AboutTeamContent>\("about_team"\);\n', '', content)

content = re.sub(r'<AccordionItem\s+title="Our Core Pillars".*?</AccordionItem>', '', content, flags=re.DOTALL)
content = re.sub(r'<AccordionItem\s+title="The Architecture / Team".*?</AccordionItem>', '', content, flags=re.DOTALL)

# 4. Remove AboutPillarsEditor and AboutTeamEditor components entirely
content = re.sub(r'function AboutPillarsEditor\(.*?\)\s*\{.*?(?=const EMPTY_TIER|function AboutTeamEditor)', '', content, flags=re.DOTALL)
content = re.sub(r'const EMPTY_TIER.*?(?=function FieldLabel)', '', content, flags=re.DOTALL)
content = re.sub(r'function AboutTeamEditor\(.*?\)\s*\{.*?(?=function FieldLabel)', '', content, flags=re.DOTALL)

with open("src/pages/admin/AdminResourcesCms.tsx", "w", encoding="utf-8") as f:
    f.write(content)
