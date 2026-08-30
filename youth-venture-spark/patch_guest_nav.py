import re

with open("src/hooks/useNav.ts", "r", encoding="utf-8") as f:
    content = f.read()

# I will modify useNavItems to severely restrict what `guest_public` sees!
# We can do this in the `.filter` block inside useNavItems.
guest_patch = """
        .filter(row => {
          if (row.nav_group === "entrepreneur" && (row.path === "/community" || row.path === "/events/mine")) return false;
          if (row.nav_group === "admin" && row.path === "/admin/site-content") return false;
          
          if (user?.role === "guest_public") {
            const guestAllowed = ["/dashboard", "/dashboard/events", "/marketplace"];
            if (!guestAllowed.includes(row.path)) return false;
          }
          
          return true;
        })
"""

content = re.sub(r'\.filter\(row => \{.*?\n\s*return true;\n\s*\}\)', guest_patch.strip(), content, count=1, flags=re.DOTALL)

with open("src/hooks/useNav.ts", "w", encoding="utf-8") as f:
    f.write(content)
