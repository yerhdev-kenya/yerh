// @ts-nocheck
// @ts-nocheck
import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/client";
import { useAuth } from "@/app/auth-context";

const LIKES_FORUM_ID = "00000000-0000-0000-0000-000000000002";

export function useVentureLikesSync(ventureId: string) {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Fetch the anchor post for this venture
  const { data: anchorPost, isLoading } = useQuery({
    queryKey: ["venture_anchor_post", ventureId],
    queryFn: async () => {
      // Ensure forum exists
      await supabase.from("forums").upsert(
        {
          id: LIKES_FORUM_ID,
          title: "Venture Likes Anchor",
          category: "system",
          description: "System forum for venture likes",
          is_private: false,
        } as any,
        { onConflict: "id" },
      );

      // Find the post
      const { data: existing } = await (supabase as any)
        .from("forum_posts")
        .select("id, forum_post_reactions(user_id)")
        .eq("forum_id", LIKES_FORUM_ID)
        .eq("content", `VENTURE_LIKE_ANCHOR:${ventureId}`)
        .maybeSingle();

      if (existing) return existing;

      // Create it if it doesn't exist
      const { data: newPost } = await (supabase as any)
        .from("forum_posts")
        .insert({
          forum_id: LIKES_FORUM_ID,
          author_id: user?.id || "00000000-0000-0000-0000-000000000000",
          content: `VENTURE_LIKE_ANCHOR:${ventureId}`,
        })
        .select("id, forum_post_reactions(user_id)")
        .single();

      return newPost;
    },
    enabled: !!ventureId && !!user,
  });

  const hasLiked =
    anchorPost?.forum_post_reactions?.some((r: any) => r.user_id === user?.id) || false;
  const totalLikes = anchorPost?.forum_post_reactions?.length || 0;

  const toggleLike = useMutation({
    mutationFn: async () => {
      if (!anchorPost || !user) return;
      if (hasLiked) {
        await (supabase as any)
          .from("forum_post_reactions")
          .delete()
          .eq("post_id", anchorPost.id)
          .eq("user_id", user.id);
      } else {
        await (supabase as any)
          .from("forum_post_reactions")
          .insert({ post_id: anchorPost.id, user_id: user.id });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["venture_anchor_post", ventureId] });
    },
  });

  return {
    hasLiked,
    totalLikes,
    toggleLike: () => toggleLike.mutate(),
    isLoading,
  };
}

export function useVentureMessages(ventureId: string) {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["venture_messages", ventureId, user?.id],
    queryFn: async () => {
      if (!user || !ventureId) return [];

      // Find forums matching this venture's direct messages
      const { data: forums, error: fErr } = await supabase
        .from("forums")
        .select("id, category, title")
        .like("category", `mentorship:v_${ventureId}_%`);

      if (fErr || !forums || forums.length === 0) return [];

      const forumIds = forums.map((f) => f.id);
      // Fetch latest posts in these forums
      const { data: posts, error: pErr } = await supabase
        .from("forum_posts")
        .select(
          "id, forum_id, content, created_at, author_id, profiles(id, full_name, profile_photo_url)",
        )
        .in("forum_id", forumIds)
        .order("created_at", { ascending: false });

      if (pErr || !posts) return [];

      const conversations = new Map<string, any>();
      for (const p of posts as any[]) {
        const forum = forums.find((f) => f.id === p.forum_id);
        if (!forum) continue;

        const parts = forum.category.replace(`mentorship:v_${ventureId}_`, "").split("_");
        const otherUserId = parts.find((id) => id !== user.id) || p.author_id;

        if (!conversations.has(forum.id)) {
          const authorProfile = p.profiles;
          conversations.set(forum.id, {
            otherUserId,
            otherProfile: authorProfile?.id !== user.id ? authorProfile : null,
            lastMessage: p.content,
            updatedAt: p.created_at,
          });
        }
      }

      for (const conv of conversations.values()) {
        if (!conv.otherProfile && conv.otherUserId) {
          const { data: prof } = await supabase
            .from("profiles")
            .select("id, full_name, profile_photo_url")
            .eq("id", conv.otherUserId)
            .maybeSingle();
          if (prof) conv.otherProfile = prof;
        }
      }

      return Array.from(conversations.values());
    },
    enabled: !!ventureId && !!user,
  });
}
