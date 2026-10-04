import re
with open('src/hooks/useGroups.ts', 'r') as f:
    content = f.read()

new_hooks = '''
  const addMember = useMutation({
    mutationFn: async ({ groupId, userId }: { groupId: string; userId: string }) => {
      const { data, error } = await supabase
        .from("group_members")
        .insert({ group_id: groupId, user_id: userId, status: "active" })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user_groups"] });
      toast.success("User added to group.");
    },
    onError: (error: any) => {
      toast.error(error.message);
    },
  });

  const removeMember = useMutation({
    mutationFn: async ({ groupId, userId }: { groupId: string; userId: string }) => {
      const { error } = await supabase
        .from("group_members")
        .delete()
        .eq("group_id", groupId)
        .eq("user_id", userId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user_groups"] });
      toast.success("User removed from group.");
    },
    onError: (error: any) => {
      toast.error(error.message);
    },
  });
'''

content = content.replace('  const approveMember = useMutation({', new_hooks + '\n  const approveMember = useMutation({')
content = content.replace('approveMember,', 'approveMember,\n    addMember,\n    removeMember,')

with open('src/hooks/useGroups.ts', 'w') as f:
    f.write(content)
