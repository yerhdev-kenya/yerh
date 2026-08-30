import re

with open("src/pages/admin/AdminResourcesCms.tsx", "r", encoding="utf-8") as f:
    content = f.read()

# I will just manually find and replace the whole section.
# First, remove pillars and team fetches
content = re.sub(r'const pillars = useSiteSetting<AboutPillarsContent>\("about_pillars"\);\n', '', content)
content = re.sub(r'const team = useSiteSetting<AboutTeamContent>\("about_team"\);\n', '', content)
content = content.replace("|| pillars.isLoading || team.isLoading", "")

# Remove the usages
content = re.sub(r'<AboutPillarsEditor initial=\{pillars\.data \?\? DEFAULT_ABOUT_PILLARS\} />\n', '', content)
content = re.sub(r'<AboutTeamEditor initial=\{team\.data \?\? DEFAULT_ABOUT_TEAM\} />\n', '', content)

# Remove the AccordionItems for them (Wait, I used AccordionItem in the regex before, but actually they might be just rendering the editor directly without AccordionItem? Let me check).
content = re.sub(r'<AboutPillarsEditor.*?/>', '', content, flags=re.DOTALL)
content = re.sub(r'<AboutTeamEditor.*?/>', '', content, flags=re.DOTALL)

with open("src/pages/admin/AdminResourcesCms.tsx", "w", encoding="utf-8") as f:
    f.write(content)
