"use client";

import { useState } from "react";
import { Send, Paperclip, MessageSquare, Trash2, EyeOff, Smile, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/app/auth-context";
import {
  useLessonForumMessages,
  usePostLessonForumMessage,
  useModerateLessonForumMessage,
} from "@/hooks/useCourses";
import { useUpload } from "@/hooks/useUpload";
import { toast } from "sonner";

interface SubtopicForumProps {
  lessonId: string;
  courseId: string;
  isCreatorOrAdmin?: boolean;
}

const COMMON_EMOJIS = ["👍", "💡", "👏", "🔥", "❓", "✅", "🚀", "🎯"];

export function SubtopicForum({
  lessonId,
  courseId,
  isCreatorOrAdmin = false,
}: SubtopicForumProps) {
  const { user } = useAuth();
  const { data: messages = [], isLoading } = useLessonForumMessages(lessonId);
  const postMessage = usePostLessonForumMessage();
  const moderateMessage = useModerateLessonForumMessage();
  const { upload, uploading } = useUpload({ bucket: "documents", scope: "own" });

  const [content, setContent] = useState("");
  const [attachmentUrl, setAttachmentUrl] = useState<string | null>(null);
  const [replyToId, setReplyToId] = useState<string | null>(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  const handleSend = async () => {
    if (!user) {
      toast.error("Please sign in to join the discussion.");
      return;
    }
    if (!content.trim()) return;

    try {
      await postMessage.mutateAsync({
        lessonId,
        courseId,
        content: content.trim(),
        attachmentUrl,
        parentId: replyToId,
      });
      setContent("");
      setAttachmentUrl(null);
      setReplyToId(null);
      setShowEmojiPicker(false);
    } catch (err: unknown) {
      toast.error("Failed to send message", {
        description: err instanceof Error ? err.message : "Error posting comment",
      });
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const path = await upload(file);
      if (path) {
        setAttachmentUrl(path);
        toast.success("Attachment ready", { description: file.name });
      }
    } catch (err) {
      toast.error("Upload failed", { description: (err as Error).message });
    }
  };

  return (
    <div className="rounded-none border border-border/70 bg-white p-5 shadow-sm space-y-4">
      {/* Forum Header with Info Icon */}
      <div className="flex items-center justify-between border-b border-border/50 pb-3">
        <div className="flex items-center gap-2">
          <MessageSquare className="size-4 text-gold" />
          <h3 className="font-display text-base font-bold text-navy">Forum</h3>
        </div>
        <div
          className="flex items-center gap-1 text-xs text-muted-foreground"
          title="Discussion open to enrolled learners"
        >
          <Info className="size-3.5 text-gold" />
          <span className="hidden sm:inline">Ask questions & discuss this lecture</span>
        </div>
      </div>

      {/* Messages List */}
      <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
        {isLoading && (
          <div className="py-8 text-center text-xs text-muted-foreground animate-pulse">
            Loading discussion...
          </div>
        )}

        {!isLoading && messages.length === 0 && (
          <div className="py-10 text-center">
            <p className="text-sm font-medium text-muted-foreground">No discussion messages yet.</p>
            <p className="text-xs text-muted-foreground/75 mt-1">
              Be the first to ask a question or share insights about this topic.
            </p>
          </div>
        )}

        {messages.map((m: any) => {
          const isOwn = user?.id === m.author_id;
          const authorName = m.profiles?.full_name || "Learner";
          const authorInitial = authorName[0]?.toUpperCase() || "L";

          return (
            <div
              key={m.id}
              className={`p-3 border rounded-none text-xs space-y-1.5 transition-colors ${
                m.is_hidden
                  ? "bg-slate-50 border-dashed border-border/80 opacity-60"
                  : isOwn
                    ? "bg-gold/5 border-gold/30"
                    : "bg-white border-border/70"
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="size-6 rounded-full bg-navy text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                    {authorInitial}
                  </div>
                  <span className="font-semibold text-navy">{authorName}</span>
                  {isOwn && <span className="text-[10px] text-gold font-medium">(You)</span>}
                  <span className="text-[10px] text-muted-foreground">
                    {new Date(m.created_at).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>

                {/* Moderation Controls */}
                {isCreatorOrAdmin && (
                  <div className="flex items-center gap-1">
                    {!m.is_hidden && (
                      <button
                        type="button"
                        onClick={() => moderateMessage.mutate({ messageId: m.id, action: "hide" })}
                        className="text-muted-foreground hover:text-amber-600 p-1"
                        title="Hide message"
                      >
                        <EyeOff className="size-3" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => moderateMessage.mutate({ messageId: m.id, action: "delete" })}
                      className="text-muted-foreground hover:text-rose-600 p-1"
                      title="Delete message"
                    >
                      <Trash2 className="size-3" />
                    </button>
                  </div>
                )}
              </div>

              <p className="text-slate-800 text-xs sm:text-sm pl-8 whitespace-pre-wrap">
                {m.content}
              </p>

              {m.attachment_url && (
                <div className="pl-8 pt-1">
                  <a
                    href={m.attachment_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] text-gold hover:underline font-medium"
                  >
                    <Paperclip className="size-3" /> View attachment
                  </a>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Input Message Box (Matching Screenshot 3 & 4 with Navy/Gold design tokens) */}
      <div className="border border-border/80 rounded-none bg-surface/30 p-2.5 space-y-2">
        <Textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSend();
            }
          }}
          placeholder="Type a message..."
          rows={2}
          className="border-0 focus-visible:ring-0 resize-none text-xs sm:text-sm bg-transparent p-1 shadow-none"
        />

        {/* Emoji Selector Tray */}
        {showEmojiPicker && (
          <div className="flex items-center gap-1.5 p-1.5 bg-white border border-border/60 rounded-none">
            {COMMON_EMOJIS.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => {
                  setContent((prev) => prev + emoji);
                  setShowEmojiPicker(false);
                }}
                className="text-sm hover:scale-125 transition-transform p-1"
              >
                {emoji}
              </button>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between pt-1 border-t border-border/40">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
              className="p-1.5 text-muted-foreground hover:text-navy transition"
              title="Add emoji"
            >
              <Smile className="size-4 text-muted-foreground hover:text-gold" />
            </button>

            <label
              className="p-1.5 cursor-pointer text-muted-foreground hover:text-navy transition"
              title="Attach file"
            >
              <Paperclip className="size-4 text-muted-foreground hover:text-gold" />
              <input type="file" onChange={handleFileUpload} className="hidden" />
            </label>

            {attachmentUrl && (
              <span className="text-[10px] text-gold font-medium truncate max-w-[120px]">
                File attached
              </span>
            )}

            {uploading && (
              <span className="text-[10px] text-muted-foreground animate-pulse">Uploading...</span>
            )}
          </div>

          <Button
            type="button"
            size="sm"
            onClick={handleSend}
            disabled={!content.trim() || postMessage.isPending}
            className="bg-navy hover:bg-navy/90 text-white font-medium text-xs h-7 px-3 rounded-none shadow-xs flex items-center gap-1"
          >
            <Send className="size-3 text-gold" />
            <span>Send</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
