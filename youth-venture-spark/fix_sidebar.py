import re

with open("src/hooks/useNav.ts", "r", encoding="utf-8") as f:
    content = f.read()

# Replace the start of useNavItems to include user
replacement = """export function useNavItems(navGroup: NavGroup | null) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["nav_items", navGroup, user?.id],
    enabled: !!navGroup,
    queryFn: async (): Promise<NavItem[]> => {"""

content = re.sub(r'export function useNavItems\(navGroup: NavGroup \| null\) \{\s*return useQuery\(\{\s*queryKey: \["nav_items", navGroup\],\s*enabled: !!navGroup,\s*queryFn: async \(\): Promise<NavItem\[\]> => \{', replacement, content)

with open("src/hooks/useNav.ts", "w", encoding="utf-8") as f:
    f.write(content)
