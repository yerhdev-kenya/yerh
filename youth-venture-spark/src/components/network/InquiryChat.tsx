import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/client";
import { useAuth } from "@/app/auth-context";
import { Send, User, Building2, CheckCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export function InquiryChat({
  otherUserId,
  ventureId,
}: {
  otherUserId: string;
  ventureId?: string;
}) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [text, setText] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Fetch target user's profile
  const { data: otherProfile } = useQuery({
    queryKey: ["profile_preview", otherUserId],
    queryFn: async () => {
      if (!otherUserId) return null;
      const { data, error } = await supabase
        .from("profiles")
        .select("id, full_name, profile_photo_url, county_location")
        .eq("id", otherUserId)
        .maybeSingle();
      if (error) {
        console.warn("Could not load other profile", error);
        return null;
      }
      return data;
    },
    enabled: !!otherUserId,
  });

  // Fetch venture details if ventureId is present
  const { data: venture } = useQuery({
    queryKey: ["venture_preview", ventureId],
    queryFn: async () => {
      if (!ventureId) return null;
      const { data, error } = await supabase
        .from("ventures")
        .select("id, business_name, sector, logo_url")
        .eq("id", ventureId)
        .maybeSingle();
      if (error) return null;
      return data;
    },
    enabled: !!ventureId,
  });

  // Deterministic category for private direct messaging
  // Matches RLS policy: is_private = true AND category LIKE 'mentorship:%'
  const categoryId = ventureId
    ? `mentorship:v_${ventureId}_${[user?.id || "", otherUserId].sort().join("_")}`
    : `mentorship:dm_${[user?.id || "", otherUserId].sort().join("_")}`;

  // Find or create private forum
  const { data: forum, isLoading: forumLoading } = useQuery({
    queryKey: ["direct_chat_forum", categoryId],
    queryFn: async () => {
      if (!user || !otherUserId) return null;

      // 1. Try to find existing forum
      const { data: existing } = await supabase
        .from("forums")
        .select("id, title")
        .eq("category", categoryId)
        .maybeSingle();

      if (existing) {
        // Ensure current user is in forum_members
        try {
          await supabase
            .from("forum_members")
            .insert({ forum_id: existing.id, user_id: user.id });
        } catch {
          // ignore duplicate
        }
        return existing;
      }

      // 2. Create new private forum
      const title = venture?.business_name
        ? `${venture.business_name} Direct Chat`
        : `Chat: ${user.profile.full_name || "User"} & ${otherProfile?.full_name || "User"}`;

      const { data: created, error: cErr } = await supabase
        .from("forums")
        .insert({
          title,
          category: categoryId,
          description: `Direct conversation regarding ${venture?.business_name ?? "venture"}`,
          is_private: true,
        } as any)
        .select("id, title")
        .single();

      if (cErr) {
        // Maybe other user created it concurrently
        const { data: secondTry } = await supabase
          .from("forums")
          .select("id, title")
          .eq("category", categoryId)
          .maybeSingle();
        if (secondTry) return secondTry;
        throw cErr;
      }

      // Register both in forum_members
      if (created?.id) {
        try {
          await supabase
            .from("forum_members")
            .insert([
              { forum_id: created.id, user_id: user.id },
              { forum_id: created.id, user_id: otherUserId },
            ] as any);
        } catch {
          // ignore
        }
      }

      return created;
    },
    enabled: !!user && !!otherUserId,
  });

  // Query messages
  const { data: messages = [], isLoading: messagesLoading } = useQuery({
    queryKey: ["direct_messages_posts", forum?.id],
    queryFn: async () => {
      if (!forum?.id) return [];
      const { data, error } = await supabase
        .from("forum_posts")
        .select("id, content, created_at, author_id, profiles(id, full_name, profile_photo_url)")
        .eq("forum_id", forum.id)
        .order("created_at", { ascending: true });

      if (error) throw error;
      return data as any[];
    },
    enabled: !!forum?.id,
    refetchInterval: 4000,
  });

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  // Send message mutation
  const sendMessage = useMutation({
    mutationFn: async (messageText: string) => {
      if (!user) throw new Error("Not authenticated");
      if (!forum?.id) throw new Error("Conversation channel not ready");

      const { data: newPost, error } = await supabase
        .from("forum_posts")
        .insert({
          forum_id: forum.id,
          author_id: user.id,
          content: messageText,
        })
        .select("id, content, created_at, author_id, profiles(id, full_name, profile_photo_url)")
        .single();

      if (error) throw error;

      // Dispatch notification to recipient
      try {
        await supabase.rpc("notify", {
          p_user_id: otherUserId,
          p_type: "chat",
          p_title: `New message from ${user.profile.full_name || "a user"}`,
          p_body: messageText.slice(0, 100),
          p_link_path: `/network`,
        });
      } catch {
        // non-blocking
      }

      return newPost;
    },
    onSuccess: () => {
      setText("");
      queryClient.invalidateQueries({ queryKey: ["direct_messages_posts", forum?.id] });
      queryClient.invalidateQueries({ queryKey: ["venture_messages"] });
    },
    onError: (err: any) => {
      console.error(err);
      toast.error(err.message || "Failed to send message");
    },
  });

  const isLoading = forumLoading || messagesLoading;

  return (
    <div className="flex flex-col h-full bg-surface">
      {/* Header Info */}
      <div className="px-4 py-3 bg-white border-b border-border/60 flex items-center justify-between shrink-0 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="size-10 rounded-full overflow-hidden bg-navy/10 border border-border shrink-0 grid place-items-center">
            {otherProfile?.profile_photo_url ? (
              <img
                src={otherProfile.profile_photo_url}
                alt=""
                className="w-full h-full object-cover"
              />
            ) : (
              <User className="size-5 text-navy/70" />
            )}
          </div>
          <div>
            <div className="font-display font-bold text-navy text-sm">
              {otherProfile?.full_name || "User"}
            </div>
            {venture ? (
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Building2 className="size-3 text-gold shrink-0" />
                <span className="font-semibold text-navy/80">{venture.business_name}</span>
                <span>• {venture.sector}</span>
              </div>
            ) : otherProfile?.county_location ? (
              <div className="text-xs text-muted-foreground">{otherProfile.county_location}</div>
            ) : (
              <div className="text-[11px] text-emerald-600 font-medium">Direct conversation</div>
            )}
          </div>
        </div>
      </div>

      {/* Messages stream */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar flex flex-col">
        {isLoading ? (
          <div className="m-auto text-center text-sm text-muted-foreground animate-pulse">
            Connecting conversation channel...
          </div>
        ) : messages.length === 0 ? (
          <div className="m-auto text-center max-w-xs space-y-2">
            <div className="size-12 rounded-full bg-navy/5 text-navy mx-auto grid place-items-center">
              <Building2 className="size-6 text-gold" />
            </div>
            <h4 className="font-display font-bold text-navy text-sm">
              Start a conversation with {otherProfile?.full_name || "this user"}
            </h4>
            <p className="text-xs text-muted-foreground">
              Send a message about {venture?.business_name ?? "their venture"} or collaboration opportunities.
            </p>
          </div>
        ) : (
          messages.map((msg: any) => {
            const isMe = msg.author_id === user?.id;
            const author = isMe ? user?.profile : msg.profiles;
            const timeFormatted = msg.created_at
              ? new Date(msg.created_at).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })
              : "";

            return (
              <div
                key={msg.id}
                className={`flex max-w-[85%] sm:max-w-[75%] ${
                  isMe ? "self-end flex-row-reverse" : "self-start"
                } gap-2.5`}
              >
                <div className="size-7 rounded-full overflow-hidden bg-navy/10 border border-border shrink-0 grid place-items-center text-xs font-bold text-navy">
                  {author?.profile_photo_url ? (
                    <img
                      src={author.profile_photo_url}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span>{(author?.full_name || "U").substring(0, 1).toUpperCase()}</span>
                  )}
                </div>

                <div className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}>
                  <span className="text-[11px] text-muted-foreground mb-1 px-1">
                    {author?.full_name || "User"}
                  </span>
                  <div
                    className={`px-4 py-2.5 text-sm whitespace-pre-wrap leading-relaxed shadow-2xs ${
                      isMe
                        ? "bg-navy text-white rounded-2xl rounded-tr-xs"
                        : "bg-white border border-border/80 text-navy rounded-2xl rounded-tl-xs"
                    }`}
                  >
                    {msg.content}
                  </div>
                  <div className="flex items-center gap-1 mt-1 px-1 text-[10px] text-muted-foreground">
                    <span>{timeFormatted}</span>
                    {isMe && <CheckCheck className="size-3 text-emerald-500" />}
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input composer */}
      <div className="p-3 bg-white border-t border-border/60">
        <form
          className="flex gap-2 items-center"
          onSubmit={(e) => {
            e.preventDefault();
            if (text.trim()) sendMessage.mutate(text.trim());
          }}
        >
          <input
            type="text"
            className="flex-1 border border-border/70 bg-surface px-4 py-2 text-sm focus:outline-none focus:border-navy focus:bg-white transition-all rounded-lg"
            placeholder="Type your message..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            disabled={sendMessage.isPending || !forum?.id}
          />
          <Button
            type="submit"
            disabled={!text.trim() || sendMessage.isPending || !forum?.id}
            className="bg-navy text-white hover:bg-navy/90 rounded-lg px-5 h-9 font-semibold text-xs gap-1.5 shadow-sm"
          >
            <span>Send</span>
            <Send className="size-3.5" />
          </Button>
        </form>
      </div>
    </div>
  );
}
