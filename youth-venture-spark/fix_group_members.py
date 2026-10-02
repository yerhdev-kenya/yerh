import re

with open("src/hooks/useGroups.ts", "r") as f:
    content = f.read()

new_hook = '''  const getGroupMembers = (groupId: string | undefined) =>
    useQuery({
      queryKey: ["group_members", groupId],
      queryFn: async () => {
        if (!groupId) return [];
        const { data, error } = await supabase
          .from("group_members")
          .select("*, profiles:user_id(*)")
          .eq("group_id", groupId)
          .eq("status", "active");

        if (error) throw error;
        return data;
      },
      enabled: !!groupId,
    });\n'''

if 'getGroupMembers' not in content:
    content = content.replace('  const getPendingApprovals', new_hook + '\n  const getPendingApprovals')
    content = content.replace('getPendingApprovals,', 'getGroupMembers,\n    getPendingApprovals,')

with open("src/hooks/useGroups.ts", "w") as f:
    f.write(content)
