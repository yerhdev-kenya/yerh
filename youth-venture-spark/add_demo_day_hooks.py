import re

def update_hooks():
    with open("src/hooks/useMentorship.ts", "a", encoding="utf-8") as f:
        f.write('''

// Demo Days

export function useCreateDemoDay() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { mentor_id: string; mentee_id: string; course_id: string; event_id: string }) => {
      const { data, error } = await supabase.from("demo_days").insert(input).select("*").single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["demo_days"] });
    },
  });
}

export function useMyDemoDays() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["demo_days", user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from("demo_days")
        .select("*, events(*)")
        .or(`mentor_id.eq.${user.id},mentee_id.eq.${user.id}`);
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });
}

export function useMarkDemoDayComplete() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { data, error } = await supabase
        .from("demo_days")
        .update({ completed: true })
        .eq("id", id)
        .select("*")
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["demo_days"] });
    },
  });
}
''')

update_hooks()
