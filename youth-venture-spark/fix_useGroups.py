import re

with open("src/hooks/useGroups.ts", "r") as f:
    content = f.read()

# Remove the dangling useQuery block
bad_block = '''  // getGroupMembers removed to become standalone hook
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
  
          const { data, error } = await query;
  
          if (error) throw error;
          return data ?? [];
        },
      });'''

content = content.replace(bad_block, '')

# Remove getGroupMembers from return
content = content.replace('    getGroupMembers,', '')

with open("src/hooks/useGroups.ts", "w") as f:
    f.write(content)
