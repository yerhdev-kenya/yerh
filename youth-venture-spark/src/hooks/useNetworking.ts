import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/client";
import { useAuth } from "@/app/auth-context";
import type {
  Forum,
  ForumPost,
  ForumMember,
  Connection,
  ModerationReport,
  ModerationReportInsert,
  Profile,
} from "@/lib/rows";

export function useForums() {
  return useQuery({
    queryKey: ["forums"],
    queryFn: async (): Promise<Forum[]> => {
      const { data, error } = await supabase.from("forums").select("*").order("category");
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useForumMembership(forumId: string | undefined) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["forum_members", forumId, user?.id],
    queryFn: async (): Promise<ForumMember | null> => {
      const { data, error } = await supabase
        .from("forum_members")
        .select("*")
        .eq("forum_id", forumId!)
        .eq("user_id", user!.id)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!forumId && !!user,
  });
}

export function useJoinForum() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (forumId: string) => {
      if (!user) throw new Error("Sign in required.");
      const { error } = await supabase
        .from("forum_members")
        .insert({ forum_id: forumId, user_id: user.id });
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["forum_members"] }),
  });
}

/** The quoted post a reply is answering, as embedded by `useForumPosts`. */
export interface ForumPostParent {
  id: string;
  content: string;
  profiles: Pick<Profile, "full_name"> | null;
}

export type ForumPostWithAuthor = ForumPost & {
  profiles: Profile;
  /** Present (non-null) only when this post is a reply to another post. */
  parent: ForumPostParent | null;
};

export function useForumPosts(forumId: string | undefined) {
  return useQuery({
    queryKey: ["forum_posts", forumId],
    queryFn: async (): Promise<ForumPostWithAuthor[]> => {
      const { data, error } = await supabase
        .from("forum_posts")
        .select("*, profiles(*)")
        .eq("forum_id", forumId!)
        .order("created_at", { ascending: false });
      if (error) throw error;

      // The quoted parent is resolved here rather than with a PostgREST embed.
      // `parent:forum_posts!forum_posts_parent_post_id_fkey(...)` returns
      // PGRST200 — PostgREST will not resolve a *self*-referencing foreign key
      // by constraint name, and hinting the column instead resolves the
      // opposite direction (a post's replies, not the post it replies to).
      // Every reply lives in the same forum as its parent, so the rows we just
      // fetched already contain it: no embed, no second round trip.
      const rows = (data ?? []) as unknown as (ForumPost & { profiles: Profile })[];
      const byId = new Map(rows.map((r) => [r.id, r]));

      return rows.map((row) => {
        const parentRow = row.parent_post_id ? byId.get(row.parent_post_id) : undefined;
        return {
          ...row,
          parent: parentRow
            ? {
                id: parentRow.id,
                content: parentRow.content,
                profiles: parentRow.profiles ? { full_name: parentRow.profiles.full_name } : null,
              }
            : null,
        };
      });
    },
    enabled: !!forumId,
  });
}

export interface CreatePostInput {
  forum_id: string;
  content: string;
  attachment_url?: string;
  /** Set to thread this post as a reply to an existing post. */
  parent_post_id?: string;
}

export function useCreatePost() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: CreatePostInput) => {
      if (!user) throw new Error("Sign in required.");
      const { data, error } = await supabase
        .from("forum_posts")
        .insert({ ...input, author_id: user.id })
        .select("*")
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["forum_posts"] });
      queryClient.invalidateQueries({ queryKey: ["community_activity"] });
    },
  });
}

/**
 * Recent posts across every PUBLIC forum, for the landing-page live feed and
 * the public Community page. Private-forum posts are excluded at the query
 * level (`forums!inner` + `is_private = false`) so group-only conversation is
 * never surfaced to anonymous visitors.
 */
export interface CommunityActivityItem {
  id: string;
  content: string;
  created_at: string;
  attachment_url: string | null;
  profiles: Pick<Profile, "full_name" | "profile_photo_url"> | null;
  forums: Pick<Forum, "title" | "is_private"> | null;
}

export function useRecentCommunityActivity(limit = 10) {
  return useQuery({
    queryKey: ["community_activity", limit],
    queryFn: async (): Promise<CommunityActivityItem[]> => {
      const { data, error } = await supabase
        .from("forum_posts")
        .select(
          "id, content, created_at, attachment_url, profiles(full_name, profile_photo_url), forums!inner(title, is_private)",
        )
        .eq("forums.is_private", false)
        .order("created_at", { ascending: false })
        .limit(limit);
      if (error) throw error;
      return (data ?? []) as unknown as CommunityActivityItem[];
    },
    staleTime: 60_000,
  });
}

export function useDeletePost() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (postId: string) => {
      const { error } = await supabase.from("forum_posts").delete().eq("id", postId);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["forum_posts"] }),
  });
}

// -----------------------------------------------------------------------
// Connections
// -----------------------------------------------------------------------

export function useMyConnections() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["connections", user?.id],
    queryFn: async (): Promise<(Connection & { requester: Profile; addressee: Profile })[]> => {
      const { data, error } = await supabase
        .from("connections")
        .select(
          "*, requester:profiles!connections_requester_id_fkey(*), addressee:profiles!connections_addressee_id_fkey(*)",
        )
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as unknown as (Connection & { requester: Profile; addressee: Profile })[];
    },
    enabled: !!user,
  });
}

export function useSendConnectionRequest() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (addresseeId: string) => {
      if (!user) throw new Error("Sign in required.");
      const { error } = await supabase
        .from("connections")
        .insert({ requester_id: user.id, addressee_id: addresseeId });
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["connections"] }),
  });
}

export function useRespondToConnection() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: "accepted" | "declined" }) => {
      const { error } = await supabase
        .from("connections")
        .update({ status, responded_at: new Date().toISOString() })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["connections"] }),
  });
}

// -----------------------------------------------------------------------
// Member directory
// -----------------------------------------------------------------------

export function useMemberDirectory(search: string) {
  return useQuery({
    queryKey: ["member_directory", search],
    queryFn: async (): Promise<Profile[]> => {
      let query = supabase
        .from("profiles")
        .select("id, full_name, profile_photo_url, county_location, created_at");
      if (search) query = query.ilike("full_name", `%${search}%`);
      const { data, error } = await query.limit(50);
      if (error) throw error;
      return (data ?? []) as Profile[];
    },
  });
}

// -----------------------------------------------------------------------
// Moderation
// -----------------------------------------------------------------------

export function useReportContent() {
  const { user } = useAuth();
  return useMutation({
    mutationFn: async (input: Omit<ModerationReportInsert, "reported_by">) => {
      if (!user) throw new Error("Sign in required.");
      const { error } = await supabase
        .from("moderation_reports")
        .insert({ ...input, reported_by: user.id });
      if (error) throw error;
    },
  });
}

export function useModerationQueue() {
  return useQuery({
    queryKey: ["moderation_reports"],
    queryFn: async (): Promise<(ModerationReport & { profiles: Profile })[]> => {
      const { data, error } = await supabase
        .from("moderation_reports")
        .select("*, profiles(*)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as unknown as (ModerationReport & { profiles: Profile })[];
    },
  });
}

export function useResolveModerationReport() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: ModerationReport["status"] }) => {
      const { error } = await supabase.from("moderation_reports").update({ status }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["moderation_reports"] }),
  });
}

// -----------------------------------------------------------------------
// Admin
// -----------------------------------------------------------------------

export function useCreateForum() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      title: string;
      description: string;
      category: string;
      is_private: boolean;
    }) => {
      const { data, error } = await supabase.from("forums").insert(input).select("*").single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["forums"] }),
  });
}

export function useAddForumMember() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { forum_id: string; user_id: string }) => {
      const { error } = await supabase.from("forum_members").insert(input);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["forum_members"] }),
  });
}
