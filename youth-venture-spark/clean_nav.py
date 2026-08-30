import re

with open("src/hooks/useNav.ts", "r", encoding="utf-8") as f:
    content = f.read()

# We can remove this filter:
# if (row.nav_group === "admin" && row.path === "/admin/blog" && user?.role === "platform_admin") return false;
content = content.replace(
    'if (row.nav_group === "admin" && row.path === "/admin/blog" && user?.role === "platform_admin") return false;',
    ''
)

# And we can remove the label mapping because the DB is now seeded with "Site Content":
# if (newRow.nav_group === "admin" && newRow.path === "/admin/blog") newRow.label = "Site Content";
# Wait, actually we don't need it because the DB has label 'Site Content'.
content = content.replace(
    'if (newRow.nav_group === "admin" && newRow.path === "/admin/blog") newRow.label = "Site Content";',
    ''
)

with open("src/hooks/useNav.ts", "w", encoding="utf-8") as f:
    f.write(content)
