import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/client";
import type {
  Resource,
  SuccessStory,
  SuccessStoryInsert,
  SuccessStoryUpdate,
  Faq,
} from "@/lib/rows";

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
      const { error } = await supabase.from("resources").insert(input as any);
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

/** Every success story including unpublished — admin/content_manager only. */
export function useAllSuccessStories() {
  return useQuery({
    queryKey: ["success_stories", "all"],
    queryFn: async (): Promise<SuccessStory[]> => {
      const { data, error } = await supabase
        .from("success_stories")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });
}

function useInvalidateSuccessStories() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: ["success_stories"] });
}

export function useCreateSuccessStory() {
  const invalidate = useInvalidateSuccessStories();
  return useMutation({
    mutationFn: async (input: SuccessStoryInsert) => {
      const { data, error } = await supabase
        .from("success_stories")
        .insert(input as any)
        .select("*")
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: invalidate,
  });
}

export function useUpdateSuccessStory() {
  const invalidate = useInvalidateSuccessStories();
  return useMutation({
    mutationFn: async ({ id, patch }: { id: string; patch: SuccessStoryUpdate }) => {
      const { error } = await supabase
        .from("success_stories")
        .update(patch as any)
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: invalidate,
  });
}

export function useDeleteSuccessStory() {
  const invalidate = useInvalidateSuccessStories();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("success_stories").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: invalidate,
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
