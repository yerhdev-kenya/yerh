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

export interface CreateResourceInput {
  title: string;
  category: string;
  file_url: string;
  uploaded_by?: string | null;
  description?: string | null;
  file_type?: string | null;
  file_size_bytes?: number | null;
  sdg_tags?: string[] | null;
  sector_tags?: string[] | null;
  is_published?: boolean;
}

export function useCreateResource() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: CreateResourceInput) => {
      let payload = { ...input };
      if (!payload.uploaded_by) {
        const { data: authData } = await supabase.auth.getUser();
        if (authData?.user?.id) {
          payload.uploaded_by = authData.user.id;
        }
      }

      // 1. Try insert with full schema payload
      let { data, error } = await supabase
        .from("resources")
        .insert(payload as any)
        .select("*")
        .single();

      // 2. Fallback: if database table is missing new metadata columns (description, file_type, file_size_bytes)
      if (
        error &&
        (error.code === "42703" ||
          error.message?.toLowerCase().includes("does not exist") ||
          (error as any).code === "PGRST204")
      ) {
        const { description, file_type, file_size_bytes, ...legacyPayload } = payload;
        const retry = await supabase
          .from("resources")
          .insert(legacyPayload as any)
          .select("*")
          .single();
        if (retry.error) throw retry.error;
        return retry.data;
      }

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["resources"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "resources"] });
    },
  });
}

export function useUpdateResource() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      patch,
    }: {
      id: string;
      patch: Partial<CreateResourceInput>;
    }) => {
      let { data, error } = await supabase
        .from("resources")
        .update(patch as any)
        .eq("id", id)
        .select("*")
        .single();

      // Fallback: if database table is missing new metadata columns
      if (
        error &&
        (error.code === "42703" ||
          error.message?.toLowerCase().includes("does not exist") ||
          (error as any).code === "PGRST204")
      ) {
        const { description, file_type, file_size_bytes, ...legacyPatch } = patch;
        const retry = await supabase
          .from("resources")
          .update(legacyPatch as any)
          .eq("id", id)
          .select("*")
          .single();
        if (retry.error) throw retry.error;
        return retry.data;
      }

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["resources"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "resources"] });
    },
  });
}

export function useDeleteResource() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("resources").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["resources"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "resources"] });
    },
  });
}

export function useToggleResourcePublished() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, is_published }: { id: string; is_published: boolean }) => {
      const { error } = await supabase
        .from("resources")
        .update({ is_published } as any)
        .eq("id", id);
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
