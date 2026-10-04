import re

with open("src/hooks/useGroups.ts", "r") as f:
    content = f.read()

update_cat_hook = '''  const updateCategory = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: any }) => {
      const { data, error } = await supabase
        .from("group_categories")
        .update(updates)
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["group_categories"] });
      toast.success("Category updated.");
    },
    onError: (error: any) => {
      toast.error(error.message);
    },
  });\n'''

if 'updateCategory' not in content:
    content = content.replace('  const deleteCategory', update_cat_hook + '\n  const deleteCategory')
    content = content.replace('deleteCategory,', 'updateCategory,\n    deleteCategory,')

with open("src/hooks/useGroups.ts", "w") as f:
    f.write(content)
