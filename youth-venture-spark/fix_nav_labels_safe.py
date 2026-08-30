import re

with open("src/hooks/useNav.ts", "r", encoding="utf-8") as f:
    content = f.read()

# Add mapLabels function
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

# Replace useNavItems
new_useNavItems = """export function useNavItems(navGroup: NavGroup | null) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["nav_items", navGroup, user?.id],
    enabled: !!navGroup,
    queryFn: async (): Promise<NavItem[]> => {
      const { data, error } = await navItems()
        .select("*")
        .eq("nav_group", navGroup as NavGroup)
        .eq("is_active", true)
        .order("order_index");
      if (error) throw error;
      return ((data ?? []) as NavItemRow[])
        .filter(row => {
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
        .map(toNavItem);
    },
  });
}"""

content = re.sub(r'export function useNavItems\(navGroup: NavGroup \| null\) \{.*?\n  \}\);.*?\}', new_useNavItems, content, flags=re.DOTALL)

# Replace useAllNavItems
new_useAllNavItems = """export function useAllNavItems() {
  return useQuery({
    queryKey: ["admin", "nav_items"],
    queryFn: async (): Promise<NavItemRow[]> => {
      const { data, error } = await navItems().select("*").order("nav_group").order("order_index");
      if (error) throw error;
      return ((data ?? []) as NavItemRow[])
        .filter(row => {
          if (row.nav_group === "entrepreneur" && (row.path === "/community" || row.path === "/events/mine")) return false;
          if (row.nav_group === "admin" && row.path === "/admin/site-content") return false;
          return true;
        })
        .map(mapLabels);
    },
  });
}"""

content = re.sub(r'export function useAllNavItems\(\) \{.*?\}\);.*?\}', new_useAllNavItems, content, flags=re.DOTALL)

with open("src/hooks/useNav.ts", "w", encoding="utf-8") as f:
    f.write(content)
