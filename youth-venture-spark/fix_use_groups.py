import re
with open('src/hooks/useGroups.ts', 'r') as f:
    content = f.read()

new_hooks = '''
  const getCategories = useQuery({
    queryKey: ['group_categories'],
    queryFn: async () => {
      const { data, error } = await supabase.from('group_categories').select('*').order('name');
      if (error) throw error;
      return data;
    },
  });

  const createCategory = useMutation({
    mutationFn: async (catData: { name: string; description?: string }) => {
      const { data, error } = await supabase.from('group_categories').insert(catData).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['group_categories'] });
      toast.success('Category created successfully.');
    },
    onError: (error: any) => {
      toast.error(error.message);
    },
  });

  const deleteCategory = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('group_categories').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['group_categories'] });
      toast.success('Category deleted.');
    },
    onError: (error: any) => {
      toast.error(error.message);
    },
  });

  const deleteGroup = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('groups').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groups'] });
      toast.success('Group deleted.');
    },
    onError: (error: any) => {
      toast.error(error.message);
    },
  });
'''

content = content.replace('  const createGroup', new_hooks + '\n  const createGroup')
content = content.replace('type: string;', 'category_id: string;')
content = content.replace('approveMember,', 'approveMember,\n    getCategories,\n    createCategory,\n    deleteCategory,\n    deleteGroup,')
content = content.replace('.select(\"*\")', '.select(\"*, group_categories(name)\")')

with open('src/hooks/useGroups.ts', 'w') as f:
    f.write(content)
