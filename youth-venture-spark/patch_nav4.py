import re

with open("src/hooks/useNav.ts", "r", encoding="utf-8") as f:
    content = f.read()

# Fix the useNavItems function completely
new_hook = """export function useNavItems(navGroup: NavGroup | null) {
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
          return true;
        })
        .map(toNavItem);
    },
  });
}"""

content = re.sub(r'export function useNavItems\(navGroup: NavGroup \| null\) \{.*?\n  \}', new_hook.strip(), content, flags=re.DOTALL)

with open("src/hooks/useNav.ts", "w", encoding="utf-8") as f:
    f.write(content)
