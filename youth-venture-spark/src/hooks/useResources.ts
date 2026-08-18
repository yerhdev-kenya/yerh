import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/client";
import type { Resource, SuccessStory, Faq } from "@/lib/rows";

export function useResources(category?: string) {
  return useQuery({
    queryKey: ["resources", category],
    queryFn: async (): Promise<Resource[]> => {
      let query = supabase.from("resources").select("*").eq("is_published", true);
      if (category) query = query.eq("category", category);
      const { data, error } = await query.order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useAdminResources() {
  return useQuery({
    queryKey: ["admin", "resources"],
    queryFn: async (): Promise<Resource[]> => {
      const { data, error } = await supabase
        .from("resources")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useCreateResource() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      title: string;
      category: string;
      file_url: string;
      uploaded_by: string;
    }) => {
      const { error } = await supabase.from("resources").insert(input);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["resources"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "resources"] });
    },
  });
}

export function useSuccessStories(showcaseOnly = false) {
  return useQuery({
    queryKey: ["success_stories", showcaseOnly],
    queryFn: async (): Promise<SuccessStory[]> => {
      let query = supabase.from("success_stories").select("*").eq("is_published", true);
      if (showcaseOnly) query = query.eq("is_showcase", true);
      const { data, error } = await query.order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useFaqs() {
  return useQuery({
    queryKey: ["faqs"],
    queryFn: async (): Promise<Faq[]> => {
      const { data, error } = await supabase
        .from("faqs")
        .select("*")
        .eq("is_published", true)
        .order("order_index");
      if (error) throw error;
      return data ?? [];
    },
  });
}
