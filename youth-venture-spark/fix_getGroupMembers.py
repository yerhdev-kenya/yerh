import re

with open("src/hooks/useGroups.ts", "r") as f:
    content = f.read()

# Change getGroupMembers to accept string or array
old_hook = '''  const getGroupMembers = (groupId: string | undefined) =>
    useQuery({
      queryKey: ["group_members", groupId],
      queryFn: async () => {
        if (!groupId) return [];
        const { data, error } = await supabase
          .from("group_members")
          .select("*")
          .eq("group_id", groupId)
          .eq("status", "active");'''

new_hook = '''  const getGroupMembers = (groupIds: string | string[] | undefined) =>
    useQuery({
      queryKey: ["group_members", groupIds],
      queryFn: async () => {
        if (!groupIds || (Array.isArray(groupIds) && groupIds.length === 0)) return [];
        
        const query = supabase
          .from("group_members")
          .select("*")
          .eq("status", "active");
          
        if (Array.isArray(groupIds)) {
          query.in("group_id", groupIds);
        } else {
          query.eq("group_id", groupIds);
        }

        const { data, error } = await query;'''

content = content.replace(old_hook, new_hook)

with open("src/hooks/useGroups.ts", "w") as f:
    f.write(content)
