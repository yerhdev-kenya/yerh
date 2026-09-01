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
      // Fetch all inquiries involving this user for this venture
      const { data, error } = await supabase
        .from("inquiries")
        .select(
          `
          id,
          message,
          created_at,
          sender_id,
          recipient_id,
          sender:sender_id (id, full_name, profile_photo_url),
          recipient:recipient_id (id, full_name, profile_photo_url)
        `,
        )
        .or(
          `and(sender_id.eq.${user?.id},venture_id.eq.${ventureId}),and(recipient_id.eq.${user?.id},venture_id.eq.${ventureId})`,
        )
        .order("created_at", { ascending: false });

      if (error) throw error;

      // Group by the *other* user
      const conversations = new Map<string, any>();
      for (const msg of (data as any[]) || []) {
        const otherUserId = msg.sender_id === user?.id ? msg.recipient_id : msg.sender_id;
        if (!conversations.has(otherUserId)) {
          const otherProfile = msg.sender_id === user?.id ? msg.recipient : msg.sender;
          conversations.set(otherUserId, {
            otherUserId,
            otherProfile,
            lastMessage: msg.message,
            updatedAt: msg.created_at,
          });
        }
      }
      return Array.from(conversations.values());
    },
    enabled: !!ventureId && !!user,
  });
}
