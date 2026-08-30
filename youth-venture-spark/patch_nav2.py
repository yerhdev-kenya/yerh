import re

with open("src/hooks/useNav.ts", "r", encoding="utf-8") as f:
    content = f.read()

# Make useAllNavItems rewrite the labels so the admin editor sees the new names too!
admin_hook = """
export function useAllNavItems() {
  return useQuery({
    queryKey: ["admin", "nav_items"],
    queryFn: async (): Promise<NavItemRow[]> => {
      const { data, error } = await navItems().select("*").order("nav_group").order("order_index");
      if (error) throw error;
      return ((data ?? []) as NavItemRow[])
        .filter(row => {
          if (row.nav_group === 'entrepreneur') {
            if (row.path === '/community') return false;
            if (row.path === '/events/mine') return false;
          }
          return true;
        })
        .map(row => {
          const newRow = { ...row };
          if (newRow.label.toLowerCase() === "dashboard") {
            newRow.label = "Home";
          }
          if (newRow.nav_group === "entrepreneur" && newRow.label.toLowerCase().includes("venture")) {
            newRow.label = "Venture";
          }
          if (newRow.nav_group === "entrepreneur" && newRow.path === "/dashboard/events") {
            newRow.label = "Events";
          }
          return newRow;
        });
    },
  });
}
"""
content = re.sub(r'export function useAllNavItems\(\) \{.*?\}\);.*?\}', admin_hook.strip(), content, flags=re.DOTALL)

with open("src/hooks/useNav.ts", "w", encoding="utf-8") as f:
    f.write(content)
