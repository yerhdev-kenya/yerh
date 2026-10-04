import re

with open('src/hooks/useEvents.ts', 'r', encoding='utf-8') as f:
    content = f.read()

replacement = """export function useEventCapacities() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  import_useEffect_if_needed()

  useEffect(() => {
    if (!user) return;
    const channel = supabase
      .channel("public:event_registrations")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "event_registrations" },
        () => {
          queryClient.invalidateQueries({ queryKey: ["event_registrations", "counts", user.id] });
        }
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, queryClient]);

  return useQuery({
    queryKey: ["event_registrations", "counts", user?.id],
    queryFn: async (): Promise<Record<string, number>> => {
      if (!user) return {};
      try {
        const { data, error } = await supabase.from("event_registrations").select("event_id");
        if (error) return {};
        const counts: Record<string, number> = {};
        for (const row of data ?? []) {
          counts[row.event_id] = (counts[row.event_id] ?? 0) + 1;
        }
        return counts;
      } catch {
        return {};
      }
    },
    staleTime: 30_000,
    retry: false,
  });
}"""

content = re.sub(r'export function useEventCapacities\(\) \{.*?staleTime: 30_000,\s*retry: false,\s*\}\);\s*\}', replacement, content, flags=re.DOTALL)
if 'import { useEffect }' not in content:
    content = 'import { useEffect } from "react";\n' + content

content = content.replace("  import_useEffect_if_needed()\n", "")

with open('src/hooks/useEvents.ts', 'w', encoding='utf-8') as f:
    f.write(content)
