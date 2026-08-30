import re

with open("src/hooks/useNav.ts", "r", encoding="utf-8") as f:
    content = f.read()

mapper_logic = """
  if (label.toLowerCase() === "dashboard") {
    label = "Home";
  }
  if (row.nav_group === "entrepreneur" && path === "/dashboard/events") {
    label = "Events";
  }
  if (row.nav_group === "admin" && path === "/admin/blog") {
    label = "Content Manager";
  }
"""
content = content.replace('// Change "Dashboard" to "Home" everywhere\n  if (label.toLowerCase() === "dashboard") {\n    label = "Home";\n  }', mapper_logic)

# Replace useNavItems
new_useNavItems = """export function useNavItems(navGroup: NavGroup | null) {
  return useQuery({
    queryKey: ["nav_items", navGroup],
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
          return true;
        })
        .map(toNavItem);
    },
  });
}"""
content = re.sub(r'export function useNavItems\(navGroup: NavGroup \| null\) \{.*?\n  \}', new_useNavItems, content, flags=re.DOTALL)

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
        .map(row => {
          const newRow = { ...row };
          if (newRow.label.toLowerCase() === "dashboard") newRow.label = "Home";
          if (newRow.nav_group === "entrepreneur" && newRow.label.toLowerCase().includes("venture")) newRow.label = "Venture";
          if (newRow.nav_group === "entrepreneur" && newRow.path === "/dashboard/events") newRow.label = "Events";
          if (newRow.nav_group === "admin" && newRow.path === "/admin/blog") newRow.label = "Content Manager";
          return newRow;
        });
    },
  });
}"""
content = re.sub(r'export function useAllNavItems\(\) \{.*?\}\);.*?\}', new_useAllNavItems, content, flags=re.DOTALL)


with open("src/hooks/useNav.ts", "w", encoding="utf-8") as f:
    f.write(content)
