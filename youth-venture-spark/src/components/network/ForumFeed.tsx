import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/app/auth-context";
import { Button } from "@/components/ui/button";
import { Link as LinkIcon, Send, X, CornerUpLeft } from "lucide-react";
import { toast } from "sonner";
import { PostCard } from "@/components/network/PostCard";
import {
  useForumPosts,
  useCreatePost,
  useMemberDirectory,
  type ForumPostWithAuthor,
} from "@/hooks/useNetworking";

const MENTION_TAIL = /@([a-zA-Z0-9 ]{0,20})$/;

interface ForumFeedProps {
  forumId: string;
  forumTitle?: string;
  placeholder?: string;
}

export function ForumFeed({ forumId, forumTitle, placeholder }: ForumFeedProps) {
  const { user } = useAuth();
  const [text, setText] = useState("");
  const [showLinkField, setShowLinkField] = useState(false);
  const [attachmentUrl, setAttachmentUrl] = useState("");
  const [replyTo, setReplyTo] = useState<ForumPostWithAuthor | null>(null);
  const [mentioned, setMentioned] = useState<{ id: string; full_name: string }[]>([]);
  const composerRef = useRef<HTMLTextAreaElement>(null);

  const mentionMatch = text.match(MENTION_TAIL);
  const mentionQuery = mentionMatch ? mentionMatch[1].trim() : null;
  const { data: mentionResults } = useMemberDirectory(mentionQuery ?? "");
  const showMentionDropdown = mentionMatch !== null && (mentionResults?.length ?? 0) > 0;

  const { data: posts, isLoading: postsLoading } = useForumPosts(forumId);
  const createPost = useCreatePost();

  useEffect(() => {
    setReplyTo(null);
  }, [forumId]);

  function selectMention(memberId: string, fullName: string) {
    setText((t) => t.replace(MENTION_TAIL, `@${fullName} `));
    setMentioned((prev) =>
      prev.some((m) => m.id === memberId) ? prev : [...prev, { id: memberId, full_name: fullName }],
    );
    composerRef.current?.focus();
  }

  function handleReply(post: ForumPostWithAuthor) {
    if (!user) {
      toast.error("Sign in to reply to this post.");
      return;
    }
    setReplyTo(post);
    composerRef.current?.focus();
    composerRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function handlePost() {
    if (!text.trim() || !user || !forumId) return;
    const isReply = !!replyTo;
    createPost.mutate(
      {
        forum_id: forumId,
        content: text.trim(),
        attachment_url: attachmentUrl.trim() || undefined,
        parent_post_id: replyTo?.id,
        mentionedUserIds: mentioned.map((m) => m.id),
      },
      {
        onSuccess: () => {
          toast.success(isReply ? "Reply sent." : "Message sent.");
          setText("");
          setAttachmentUrl("");
          setShowLinkField(false);
          setReplyTo(null);
          setMentioned([]);
        },
        onError: (err) =>
          toast.error(err instanceof Error ? err.message : "Could not send your message."),
      },
    );
  }

  return (
    <div className="space-y-6">
      {user ? (
        <div className="bg-white rounded-none shadow-sm border border-border/50 p-4 lg:p-5">
          <div className="flex gap-4">
            <div className="w-10 h-10 rounded-none overflow-hidden bg-navy/10 shrink-0 grid place-items-center text-navy font-bold text-sm">
              {user.profile.full_name?.charAt(0)?.toUpperCase() ?? "U"}
            </div>
            <div className="flex-1">
              {replyTo && (
                <div className="mb-2 flex items-start gap-2 rounded-none border-l-4 border-gold bg-surface/70 px-3 py-2">
                  <CornerUpLeft className="mt-0.5 w-3.5 h-3.5 shrink-0 text-gold" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-navy">
                      Replying to {replyTo.profiles?.full_name ?? "YERH member"}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground line-clamp-1">
                      {replyTo.content}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setReplyTo(null)}
                    className="shrink-0 text-muted-foreground hover:text-navy"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}
              <div className="relative">
                <textarea
                  ref={composerRef}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder={
                    placeholder ||
                    (replyTo
                      ? "Write your reply..."
                      : "What's on your mind? Share an update, ask a question...")
                  }
                  rows={Math.max(2, text.split("\n").length)}
                  className="w-full resize-none rounded-none border-none bg-surface/50 p-4 text-sm text-navy focus:ring-0 focus:bg-surface placeholder:text-muted-foreground transition-colors custom-scrollbar"
                />
                {showMentionDropdown && (
                  <div className="absolute left-2 right-2 top-full z-30 mt-1 max-h-48 overflow-y-auto rounded-none border border-border/50 bg-white shadow-xl">
                    {mentionResults?.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => selectMention(m.id, m.full_name ?? "Member")}
                        className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-navy hover:bg-surface"
                      >
                        <span className="grid size-6 shrink-0 place-items-center rounded-none bg-navy/10 text-xs font-bold text-navy">
                          {(m.full_name ?? "?").charAt(0).toUpperCase()}
                        </span>
                        {m.full_name ?? "Member"}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {showLinkField && (
                <div className="mt-2 flex items-center gap-2">
                  <input
                    value={attachmentUrl}
                    onChange={(e) => setAttachmentUrl(e.target.value)}
                    placeholder="https://... (image or link to attach)"
                    className="flex-1 rounded-none border border-border/50 bg-surface/50 px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-navy"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setShowLinkField(false);
                      setAttachmentUrl("");
                    }}
                    className="text-muted-foreground hover:text-navy p-1"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              <div className="mt-3 flex items-center justify-between border-t border-border/50 pt-3">
                <div className="flex gap-1 sm:gap-2">
                  <button
                    type="button"
                    onClick={() => setShowLinkField((v) => !v)}
                    className="flex items-center gap-2 px-3 py-2 rounded-none hover:bg-surface text-muted-foreground hover:text-navy transition-colors text-xs font-semibold"
                  >
                    <LinkIcon className="w-4 h-4 text-gold" />{" "}
                    <span className="hidden sm:inline">Link</span>
                  </button>
                </div>
                <Button
                  onClick={handlePost}
                  disabled={!text.trim() || createPost.isPending}
                  className="bg-navy text-white hover:bg-navy/90 rounded-none px-6 font-bold uppercase tracking-wider text-xs shadow-md shadow-navy/10 transition-all disabled:opacity-50 disabled:shadow-none"
                >
                  {createPost.isPending ? "Sending..." : replyTo ? "Reply" : "Send"}{" "}
                  <Send className="w-3 h-3 ml-2" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-linear-to-r from-navy to-navy/80 rounded-none shadow-sm p-6 text-white flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="font-display font-bold text-lg">Join the Conversation</h3>
            <p className="text-white/80 text-sm mt-1">
              Sign in to send messages, like content, and connect with founders.
            </p>
          </div>
          <Link to="/register">
            <Button className="bg-gold text-navy hover:bg-gold/90 rounded-none font-bold uppercase tracking-wider px-8">
              Create Account
            </Button>
          </Link>
        </div>
      )}

      {forumTitle && (
        <div className="flex items-center gap-4 py-2">
          <div className="h-px bg-border/50 flex-1" />
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
            {forumTitle}
          </span>
          <div className="h-px bg-border/50 flex-1" />
        </div>
      )}

      <div className="space-y-6">
        {postsLoading && (
          <p className="text-sm text-muted-foreground text-center py-8">Loading posts...</p>
        )}
        {!postsLoading && posts?.length === 0 && (
          <p className="text-sm text-muted-foreground text-center py-8">
            No posts yet. Be the first to share something!
          </p>
        )}
        {posts?.map((p) => (
          <div key={p.id} className="relative group/post">
            <PostCard post={p} viewerId={user?.id} onReply={user ? handleReply : undefined} />
            {!user && (
              <Link
                to="/login"
                className="absolute inset-0 z-20 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity bg-white/40 backdrop-blur-[2px] rounded-none cursor-pointer"
              >
                <Button
                  variant="outline"
                  className="bg-white/90 text-navy font-bold shadow-xl border-2 border-navy hover:bg-navy hover:text-white transition-all scale-90 group-hover/post:scale-100"
                >
                  Sign In to Interact
                </Button>
              </Link>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
