import re

with open("src/hooks/useNav.ts", "r", encoding="utf-8") as f:
    content = f.read()

# I will create a function `mapLabels` and use it for both useNavItems and useAllNavItems
map_labels_func = """function mapLabels(row: NavItemRow): NavItemRow {
  const newRow = { ...row };
  if (newRow.label.toLowerCase() === "dashboard") newRow.label = "Home";
  if (newRow.nav_group === "entrepreneur" && newRow.label.toLowerCase().includes("venture")) newRow.label = "Venture";
  if (newRow.nav_group === "entrepreneur" && newRow.path === "/dashboard/events") newRow.label = "Events";
  if (newRow.nav_group === "admin" && newRow.path === "/admin/blog") newRow.label = "Site Content";
  return newRow;
}

function toNavItem(row: NavItemRow): NavItem {"""

content = content.replace("function toNavItem(row: NavItemRow): NavItem {", map_labels_func)

# For useNavItems:
nav_items_filter = """        .filter(row => {
          if (row.nav_group === "entrepreneur" && (row.path === "/community" || row.path === "/events/mine")) return false;
          if (row.nav_group === "admin" && row.path === "/admin/site-content") return false;
          if (row.nav_group === "admin" && row.path === "/admin/blog" && user?.role === "platform_admin") return false;
          
          if (user?.role === "guest_public") {
            const guestAllowed = ["/dashboard", "/dashboard/events", "/marketplace"];
            if (!guestAllowed.includes(row.path)) return false;
          }
          
          return true;
        })
        .map(mapLabels)
        .map(toNavItem);"""

content = re.sub(r'        \.filter\(row => \{.*?\}\)\s*\.map\(toNavItem\);', nav_items_filter, content, flags=re.DOTALL)

# For useAllNavItems:
all_nav_items_filter = """        .filter(row => {
          if (row.nav_group === "entrepreneur" && (row.path === "/community" || row.path === "/events/mine")) return false;
          if (row.nav_group === "admin" && row.path === "/admin/site-content") return false;
          return true;
        })
        .map(mapLabels);"""

content = re.sub(r'        \.filter\(row => \{.*?\n        \}\)\s*\.map\(row => \{.*?\n        \}\);', all_nav_items_filter, content, flags=re.DOTALL)

with open("src/hooks/useNav.ts", "w", encoding="utf-8") as f:
    f.write(content)
