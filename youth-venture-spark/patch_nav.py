import re

with open("src/hooks/useNav.ts", "r", encoding="utf-8") as f:
    content = f.read()

# Filter out community and my events from the frontend mapper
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

# Filter out community and /events/mine from queries
query_hook = """
export function useNavItems(navGroup: string) {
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
          // Hard-remove legacy routes that were consolidated
          if (row.nav_group === 'entrepreneur') {
            if (row.path === '/community') return false;
            if (row.path === '/events/mine') return false;
          }
          return true;
        })
        .filter((row) => {
"""

content = re.sub(r'export function useNavItems\(navGroup: string\) \{.*?return \(data as NavItemRow\[\]\)\s*\.filter\(\(row\) => \{', query_hook, content, flags=re.DOTALL)

# Do the same for useAllNavItems
admin_hook = """
export function useAllNavItems() {
  return useQuery({
    queryKey: ["admin", "nav_items"],
    queryFn: async (): Promise<NavItemRow[]> => {
      const { data, error } = await navItems().select("*").order("nav_group").order("order_index");
      if (error) throw error;
      return ((data ?? []) as NavItemRow[]).filter(row => {
        // Hard-remove legacy routes that were consolidated
        if (row.nav_group === 'entrepreneur') {
          if (row.path === '/community') return false;
          if (row.path === '/events/mine') return false;
        }
        return true;
      });
    },
  });
}
"""

content = re.sub(r'export function useAllNavItems\(\) \{.*?\n  \}', admin_hook.strip(), content, flags=re.DOTALL)

with open("src/hooks/useNav.ts", "w", encoding="utf-8") as f:
    f.write(content)
