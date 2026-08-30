import re

with open("src/hooks/useNav.ts", "r", encoding="utf-8") as f:
    content = f.read()

# For admin editor hook (useAllNavItems)
admin_patch = """
        .filter(row => {
          if (row.nav_group === "entrepreneur" && (row.path === "/community" || row.path === "/events/mine")) return false;
          if (row.nav_group === "admin" && row.path === "/admin/site-content") return false;
          return true;
        })
        .map(row => {
          const newRow = { ...row };
          if (newRow.label.toLowerCase() === "dashboard") newRow.label = "Home";
          if (newRow.nav_group === "entrepreneur" && newRow.label.toLowerCase().includes("venture")) newRow.label = "Venture";
          if (newRow.nav_group === "entrepreneur" && newRow.path === "/dashboard/events") newRow.label = "Events";
          if (newRow.nav_group === "admin" && newRow.path === "/admin/blog") newRow.label = "Content Manager";
          return newRow;
        });
"""

# For frontend active sidebar hook (useNavItems)
navitems_patch = """
        .filter(row => {
          if (row.nav_group === "entrepreneur" && (row.path === "/community" || row.path === "/events/mine")) return false;
          if (row.nav_group === "admin" && row.path === "/admin/site-content") return false;
          return true;
        })
        .map(row => {
          const newRow = { ...row };
          if (newRow.nav_group === "admin" && newRow.path === "/admin/blog") newRow.label = "Content Manager";
          return toNavItem(newRow);
        });
"""

content = re.sub(r'\.filter\(row => \{.*?if \(row\.nav_group === "entrepreneur".*?\}\)\s*\.map\(row => \{.*?if \(!?newRow\.label.*?\n          return newRow;\n        \}\);', admin_patch.strip(), content, flags=re.DOTALL)
content = re.sub(r'\.filter\(row => \{.*?if \(row\.nav_group === "entrepreneur".*?\}\)\s*\.map\(toNavItem\);', navitems_patch.strip(), content, flags=re.DOTALL)


with open("src/hooks/useNav.ts", "w", encoding="utf-8") as f:
    f.write(content)
