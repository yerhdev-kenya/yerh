import re

with open("src/hooks/useCms.ts", "r", encoding="utf-8") as f:
    content = f.read()

update_hook = """export function useUpdateAnnouncement() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, patch }: { id: string; patch: Partial<Announcement> }) => {
      const { error } = await supabase.from("announcements").update(patch).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["announcements"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "cms"] });
    },
  });
}
"""

if "export function useUpdateAnnouncement" not in content:
    content = content.replace("export function useDeleteAnnouncement() {", update_hook + "\nexport function useDeleteAnnouncement() {")

with open("src/hooks/useCms.ts", "w", encoding="utf-8") as f:
    f.write(content)
