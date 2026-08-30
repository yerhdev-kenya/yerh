import re

def add_cohorts_hook():
    with open("src/hooks/useCourses.ts", "a", encoding="utf-8") as f:
        f.write('''

// Cohorts

export function useActiveCohorts() {
  return useQuery({
    queryKey: ["cohorts", "active"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("cohorts")
        .select("*, courses(*)")
        .eq("is_active", true)
        .order("start_date", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useCreateCohort() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  return useMutation({
    mutationFn: async (input: { name: string; course_id: string; start_date: string; end_date: string }) => {
      const { data, error } = await supabase.from("cohorts").insert({ ...input, created_by: user?.id }).select("*").single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cohorts"] });
    },
  });
}
''')

add_cohorts_hook()
