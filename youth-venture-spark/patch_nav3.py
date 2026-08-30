import re

with open("src/hooks/useNav.ts", "r", encoding="utf-8") as f:
    content = f.read()

# 1. Update the frontend mapper (toNavItem)
mapper_logic = """
  // Change "Dashboard" to "Home" everywhere
  if (label.toLowerCase() === "dashboard") {
    label = "Home";
  }

  // Combine Bootcamps and Events into just "Events"
  if (row.nav_group === "entrepreneur" && path === "/dashboard/events") {
    label = "Events";
  }
"""
content = content.replace('// Change "Dashboard" to "Home" everywhere\n  if (label.toLowerCase() === "dashboard") {\n    label = "Home";\n  }', mapper_logic)

# 2. Update useNavItems
navitems_replacement = """export function useNavItems(navGroup: string) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["nav_items", navGroup, user?.id],
    queryFn: async (): Promise<NavItem[]> => {
      const { data, error } = await navItems()
        .select("*")
        .eq("nav_group", navGroup)
        .eq("is_active", true)
        .order("order_index");

      if (error) throw error;

      return (data as NavItemRow[])
        .filter(row => {
          if (row.nav_group === "entrepreneur" && (row.path === "/community" || row.path === "/events/mine")) return false;
          return true;
        })
        .filter((row) => {"""

content = content.replace('export function useNavItems(navGroup: string) {\n  const { user } = useAuth();\n  return useQuery({\n    queryKey: ["nav_items", navGroup, user?.id],\n    queryFn: async (): Promise<NavItem[]> => {\n      const { data, error } = await navItems()\n        .select("*")\n        .eq("nav_group", navGroup)\n        .eq("is_active", true)\n        .order("order_index");\n\n      if (error) throw error;\n\n      return (data as NavItemRow[]).filter((row) => {', navitems_replacement)

# 3. Update useAllNavItems
allnavitems_replacement = """export function useAllNavItems() {
  return useQuery({
    queryKey: ["admin", "nav_items"],
    queryFn: async (): Promise<NavItemRow[]> => {
      const { data, error } = await navItems().select("*").order("nav_group").order("order_index");
      if (error) throw error;
      return ((data ?? []) as NavItemRow[])
        .filter(row => {
          if (row.nav_group === "entrepreneur" && (row.path === "/community" || row.path === "/events/mine")) return false;
          return true;
        })
        .map(row => {
          const newRow = { ...row };
          if (newRow.label.toLowerCase() === "dashboard") newRow.label = "Home";
          if (newRow.nav_group === "entrepreneur" && newRow.label.toLowerCase().includes("venture")) newRow.label = "Venture";
          if (newRow.nav_group === "entrepreneur" && newRow.path === "/dashboard/events") newRow.label = "Events";
          return newRow;
        });
    },
  });
}"""

content = re.sub(r'export function useAllNavItems\(\) \{.*?\}\);[\s\n]*\}', allnavitems_replacement, content, flags=re.DOTALL)

with open("src/hooks/useNav.ts", "w", encoding="utf-8") as f:
    f.write(content)
