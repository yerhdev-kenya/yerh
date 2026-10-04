import re

# 1. Update useGroups.ts
with open("src/hooks/useGroups.ts", "r") as f:
    content = f.read()

content = content.replace(
    'const getGroupMembers = (groupIds: string | string[] | undefined) =>',
    '// getGroupMembers removed to become standalone hook'
)

# Insert the standalone hook before useGroups
standalone_hook = '''export const useGroupMembers = (groupIds: string | string[] | undefined) =>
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
  });

'''

content = content.replace('export const useGroups = () => {', standalone_hook + 'export const useGroups = () => {')

with open("src/hooks/useGroups.ts", "w") as f:
    f.write(content)

# 2. Update ViewGroupModal.tsx
with open("src/pages/admin/ViewGroupModal.tsx", "r") as f:
    modal = f.read()

modal = modal.replace('import { useGroups } from "@/hooks/useGroups";', 'import { useGroups, useGroupMembers } from "@/hooks/useGroups";')
modal = modal.replace('const { getGroupMembers, addMember, removeMember, getGroups } = useGroups();', 'const { addMember, removeMember, getGroups } = useGroups();')
modal = modal.replace('const { data: rawMembers, isLoading: loadingMembers } = getGroupMembers(groupIdsToFetch);', 'const { data: rawMembers, isLoading: loadingMembers } = useGroupMembers(groupIdsToFetch);')

with open("src/pages/admin/ViewGroupModal.tsx", "w") as f:
    f.write(modal)

