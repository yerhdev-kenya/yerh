import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/client";
import type { BlogPost, BlogPostInsert, BlogPostUpdate } from "@/lib/rows";

/** A published post joined with its author's display name. */
export type BlogPostWithAuthor = BlogPost & { profiles: { full_name: string } | null };

/**
 * Turns a title into a URL-safe slug: lowercase, alphanumerics and hyphens
 * only, no leading/trailing or repeated hyphens.
 */
export function slugify(title: string): string {
  return title
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Published posts only, newest first — the public blog listing. */
export function useBlogPosts(category?: string) {
  return useQuery({
    queryKey: ["blog_posts", category],
    queryFn: async (): Promise<BlogPostWithAuthor[]> => {
      let query = supabase
        .from("blog_posts")
        .select("*, profiles(full_name)")
        .eq("is_published", true);
      if (category) query = query.eq("category", category);
      const { data, error } = await query
        .order("published_at", { ascending: false, nullsFirst: false })
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as unknown as BlogPostWithAuthor[];
    },
  });
}

/** A single published post by slug — returns null when it doesn't exist. */
export function useBlogPost(slug: string | undefined) {
  return useQuery({
    queryKey: ["blog_posts", "slug", slug],
    queryFn: async (): Promise<BlogPostWithAuthor | null> => {
      if (!slug) return null;
      const { data, error } = await supabase
        .from("blog_posts")
        .select("*, profiles(full_name)")
        .eq("slug", slug)
        .eq("is_published", true)
        .maybeSingle();
      if (error) throw error;
      return (data as unknown as BlogPostWithAuthor | null) ?? null;
    },
    enabled: !!slug,
  });
}

/** Every post, any status — the admin CMS list. */
export function useAdminBlogPosts() {
  return useQuery({
    queryKey: ["admin", "blog_posts"],
    queryFn: async (): Promise<BlogPostWithAuthor[]> => {
      const { data, error } = await supabase
        .from("blog_posts")
        .select("*, profiles(full_name)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as unknown as BlogPostWithAuthor[];
    },
  });
}

export function useCreateBlogPost() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: BlogPostInsert): Promise<BlogPost> => {
      const payload: BlogPostInsert = {
        ...input,
        slug: input.slug || slugify(input.title),
        // Stamp the publish date the moment a post goes live.
        published_at:
          input.is_published && !input.published_at
            ? new Date().toISOString()
            : (input.published_at ?? null),
      };
      const { data, error } = await supabase
        .from("blog_posts")
        .insert(payload)
        .select("*")
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["blog_posts"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "blog_posts"] });
    },
  });
}

export function useUpdateBlogPost() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...patch }: BlogPostUpdate & { id: string }): Promise<BlogPost> => {
      const next: BlogPostUpdate = { ...patch };

      // Publishing a post that has never been published gets a published_at stamp.
      if (next.is_published === true && !next.published_at) {
        const { data: existing, error: readError } = await supabase
          .from("blog_posts")
          .select("published_at")
          .eq("id", id)
          .single();
        if (readError) throw readError;
        if (!existing.published_at) next.published_at = new Date().toISOString();
      }

      const { data, error } = await supabase
        .from("blog_posts")
        .update(next)
        .eq("id", id)
        .select("*")
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["blog_posts"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "blog_posts"] });
    },
  });
}

export function useDeleteBlogPost() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("blog_posts").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["blog_posts"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "blog_posts"] });
    },
  });
}
