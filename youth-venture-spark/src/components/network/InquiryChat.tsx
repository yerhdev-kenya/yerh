// @ts-nocheck
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/client";
import { useAuth } from "@/app/auth-context";
import { Send } from "lucide-react";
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

  const { data: messages = [], isLoading } = useQuery({
    queryKey: ["inquiries_chat", user?.id, otherUserId],
    queryFn: async () => {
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
          `and(sender_id.eq.${user?.id},recipient_id.eq.${otherUserId}),and(sender_id.eq.${otherUserId},recipient_id.eq.${user?.id})`,
        )
        .order("created_at", { ascending: true });

      if (error) throw error;
      return data as any[];
    },
    enabled: !!user && !!otherUserId,
    refetchInterval: 5000,
  });

  const sendMessage = useMutation({
    mutationFn: async (messageText: string) => {
      if (!user) throw new Error("Not authenticated");
      const { error } = await supabase.from("inquiries").insert({
        sender_id: user.id,
        recipient_id: otherUserId,
        venture_id: ventureId,
        message: messageText,
        status: "pending",
      });
      if (error) throw error;
    },
    onSuccess: () => {
      setText("");
      queryClient.invalidateQueries({ queryKey: ["inquiries_chat", user?.id, otherUserId] });
    },
    onError: (err) => {
      console.error(err);
      toast.error("Failed to send message");
    },
  });

  if (isLoading)
    return (
      <div className="p-8 text-center text-muted-foreground animate-pulse">Loading chat...</div>
    );

  return (
    <div className="flex flex-col h-full bg-surface">
      <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar flex flex-col">
        {messages.length === 0 ? (
          <div className="m-auto text-center text-sm text-muted-foreground">
            No messages yet. Send a message to start the conversation!
          </div>
        ) : (
          messages.map((msg) => {
            const isMe = msg.sender_id === user?.id;
            const profile = isMe ? msg.sender : msg.recipient;
            return (
              <div
                key={msg.id}
                className={`flex max-w-[80%] ${isMe ? "self-end flex-row-reverse" : "self-start"} gap-3`}
              >
                <div className="w-8 h-8 rounded-full overflow-hidden bg-navy/10 shrink-0">
                  {profile?.profile_photo_url ? (
                    <img
                      src={profile.profile_photo_url}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full grid place-items-center text-navy font-bold text-xs uppercase">
                      {profile?.full_name?.substring(0, 2) || "U"}
                    </div>
                  )}
                </div>
                <div className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}>
                  <span className="text-xs text-muted-foreground mb-1">
                    {profile?.full_name || "User"}
                  </span>
                  <div
                    className={`px-4 py-2 rounded-none text-sm whitespace-pre-wrap ${isMe ? "bg-navy text-white" : "bg-white border border-border/50 text-navy"}`}
                  >
                    {msg.message}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
      <div className="p-4 bg-white border-t border-border/50">
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (text.trim()) sendMessage.mutate(text.trim());
          }}
        >
          <input
            type="text"
            className="flex-1 border border-border/50 bg-surface px-4 py-2 text-sm focus:outline-none focus:border-navy transition-colors rounded-none"
            placeholder="Type your message..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            disabled={sendMessage.isPending}
          />
          <Button
            type="submit"
            disabled={!text.trim() || sendMessage.isPending}
            className="bg-navy text-white hover:bg-navy/90 rounded-none px-6"
          >
            <Send className="w-4 h-4" />
          </Button>
        </form>
      </div>
    </div>
  );
}
