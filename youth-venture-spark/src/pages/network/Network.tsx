import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import { Navbar as PublicNav, Footer as PublicFooter } from "@/components/layout";
import { useAuth } from "@/app/auth-context";
import { Button } from "@/components/ui/button";
import { Link as LinkIcon, Send, Lock, Users, X, CornerUpLeft } from "lucide-react";
import { toast } from "sonner";
import { PostCard } from "@/components/network/PostCard";
import { ConnectionsSidebar } from "@/components/network/ConnectionsSidebar";
import {
  useForums,
  useForumMembership,
  useJoinForum,
  useForumPosts,
  useCreatePost,
  useMemberDirectory,
  type ForumPostWithAuthor,
} from "@/hooks/useNetworking";

/** The trailing "@partial name" the user is actively typing, if any — NET-002. */
const MENTION_TAIL = /@([a-zA-Z0-9 ]{0,20})$/;

export default function Network() {
  const { user } = useAuth();
  const [selectedForumId, setSelectedForumId] = useState<string | undefined>(undefined);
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

  function selectMention(memberId: string, fullName: string) {
    setText((t) => t.replace(MENTION_TAIL, `@${fullName} `));
    setMentioned((prev) =>
      prev.some((m) => m.id === memberId) ? prev : [...prev, { id: memberId, full_name: fullName }],
    );
    composerRef.current?.focus();
  }

  const { data: forums, isLoading: forumsLoading } = useForums();
  const { data: membership, isLoading: membershipLoading } = useForumMembership(selectedForumId);
  const { data: posts, isLoading: postsLoading } = useForumPosts(selectedForumId);
  const joinForum = useJoinForum();
  const createPost = useCreatePost();

  useEffect(() => {
    if (!selectedForumId && forums && forums.length > 0) {
      setSelectedForumId(forums[0].id);
    }
  }, [forums, selectedForumId]);

  // Switching groups clears a dangling reply target from the previous group.
  useEffect(() => {
    setReplyTo(null);
  }, [selectedForumId]);

  const selectedForum = forums?.find((f) => f.id === selectedForumId);
  const isMember = !!membership;
  const isGated = !!selectedForum?.is_private && !isMember && !membershipLoading;

  function handleJoin() {
    if (!selectedForumId) return;
    joinForum.mutate(selectedForumId, {
      onSuccess: () => toast.success(`Joined ${selectedForum?.title ?? "the group"}.`),
      onError: (err) =>
        toast.error(err instanceof Error ? err.message : "Could not join this group."),
    });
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
    if (!text.trim() || !user || !selectedForumId) return;
    const isReply = !!replyTo;
    createPost.mutate(
      {
        forum_id: selectedForumId,
        content: text.trim(),
        attachment_url: attachmentUrl.trim() || undefined,
        parent_post_id: replyTo?.id,
        mentionedUserIds: mentioned.map((m) => m.id),
      },
      {
        onSuccess: () => {
          toast.success(isReply ? "Reply sent." : "Posted to the group.");
          setText("");
          setAttachmentUrl("");
          setShowLinkField(false);
          setReplyTo(null);
          setMentioned([]);
        },
        onError: (err) =>
          toast.error(err instanceof Error ? err.message : "Could not publish your post."),
      },
    );
  }

  const PageContent = (
    <>
      {/* Forum / Group Tabs */}
      <div className="mb-6 overflow-x-auto custom-scrollbar pb-2 flex gap-2 w-full pt-4">
        {forumsLoading && <p className="text-sm text-muted-foreground">Loading groups...</p>}
        {forums?.map((forum) => (
          <button
            key={forum.id}
            onClick={() => setSelectedForumId(forum.id)}
            className={`flex-shrink-0 flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-colors ${
              selectedForumId === forum.id
                ? "bg-navy text-white shadow-md"
                : "bg-white border border-border/50 text-muted-foreground hover:text-navy hover:border-navy/30"
            }`}
          >
            {forum.is_private && <Lock className="w-3 h-3" />}
            {forum.title}
          </button>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-3 xl:grid-cols-4">
        {/* Main Feed Column */}
        <div className="space-y-6 lg:col-span-2 xl:col-span-3">
          {isGated ? (
            <div className="bg-gradient-to-r from-navy to-navy/80 rounded-2xl shadow-sm p-8 text-white text-center flex flex-col items-center gap-4">
              <Lock className="w-8 h-8 text-gold" />
              <div>
                <h3 className="font-display font-bold text-lg">
                  {selectedForum?.title} is a private group
                </h3>
                <p className="text-white/80 text-sm mt-1 max-w-md mx-auto">
                  {selectedForum?.description ||
                    "Join this group to read and participate in the conversation."}
                </p>
              </div>
              <Button
                onClick={handleJoin}
                disabled={joinForum.isPending}
                className="bg-gold text-navy hover:bg-gold/90 rounded-full font-bold uppercase tracking-wider px-8"
              >
                {joinForum.isPending ? "Requesting..." : "Request to Join"}
              </Button>
            </div>
          ) : (
            <>
              {user ? (
                /* Post Creation Box for Logged in Users */
                <div className="bg-white rounded-2xl shadow-sm border border-border/50 p-4 lg:p-5">
                  <div className="flex gap-4">
                    <div className="w-10 h-10 rounded-full overflow-hidden bg-navy/10 flex-shrink-0 grid place-items-center text-navy font-bold text-sm">
                      {user.profile.full_name?.charAt(0)?.toUpperCase() ?? "U"}
                    </div>
                    <div className="flex-1">
                      {replyTo && (
                        <div className="mb-2 flex items-start gap-2 rounded-lg border-l-4 border-gold bg-surface/70 px-3 py-2">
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
                            aria-label="Cancel reply"
                            className="text-muted-foreground hover:text-navy p-0.5"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                      <div className="relative">
                        <textarea
                          ref={composerRef}
                          value={text}
                          onChange={(e) => setText(e.target.value)}
                          rows={2}
                          placeholder={
                            replyTo
                              ? `Reply to ${replyTo.profiles?.full_name ?? "this post"}...`
                              : selectedForum
                                ? `Share an update in ${selectedForum.title}... Type @ to mention someone.`
                                : "Share an update... Type @ to mention someone."
                          }
                          className="w-full resize-none rounded-xl border-none bg-surface/50 p-4 text-sm text-navy focus:ring-0 focus:bg-surface placeholder:text-muted-foreground transition-colors custom-scrollbar"
                        />
                        {showMentionDropdown && (
                          <div className="absolute left-2 right-2 top-full z-30 mt-1 max-h-48 overflow-y-auto rounded-xl border border-border/50 bg-white shadow-xl">
                            {mentionResults?.map((m) => (
                              <button
                                key={m.id}
                                type="button"
                                onClick={() => selectMention(m.id, m.full_name ?? "Member")}
                                className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-navy hover:bg-surface"
                              >
                                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-navy/10 text-xs font-bold text-navy">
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
                            className="flex-1 rounded-lg border border-border/50 bg-surface/50 px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-navy"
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
                            className="flex items-center gap-2 px-3 py-2 rounded-full hover:bg-surface text-muted-foreground hover:text-navy transition-colors text-xs font-semibold"
                          >
                            <LinkIcon className="w-4 h-4 text-gold" />{" "}
                            <span className="hidden sm:inline">Link</span>
                          </button>
                        </div>
                        <Button
                          onClick={handlePost}
                          disabled={!text.trim() || !selectedForumId || createPost.isPending}
                          className="bg-navy text-white hover:bg-navy/90 rounded-full px-6 font-bold uppercase tracking-wider text-xs shadow-md shadow-navy/10 transition-all disabled:opacity-50 disabled:shadow-none"
                        >
                          {createPost.isPending ? "Posting..." : replyTo ? "Reply" : "Post"}{" "}
                          <Send className="w-3 h-3 ml-2" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                /* Read-Only Banner for Public Visitors */
                <div className="bg-gradient-to-r from-navy to-navy/80 rounded-2xl shadow-sm p-6 text-white flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div>
                    <h3 className="font-display font-bold text-lg">Join the Conversation</h3>
                    <p className="text-white/80 text-sm mt-1">
                      Sign in to post updates, like content, and connect with founders.
                    </p>
                  </div>
                  <Link to="/register">
                    <Button className="bg-gold text-navy hover:bg-gold/90 rounded-full font-bold uppercase tracking-wider px-8">
                      Create Account
                    </Button>
                  </Link>
                </div>
              )}

              {/* Feed Divider */}
              <div className="flex items-center gap-4 py-2">
                <div className="h-px bg-border/50 flex-1" />
                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5" /> {selectedForum?.title ?? "Recent Activity"}
                </span>
                <div className="h-px bg-border/50 flex-1" />
              </div>

              {/* Feed Posts */}
              <div className="space-y-6">
                {postsLoading && (
                  <p className="text-sm text-muted-foreground text-center py-8">Loading posts...</p>
                )}
                {!postsLoading && posts?.length === 0 && (
                  <p className="text-sm text-muted-foreground text-center py-8">
                    No posts yet in this group. Be the first to share something.
                  </p>
                )}
                {posts?.map((p) => (
                  <div key={p.id} className="relative group/post">
                    <PostCard
                      post={p}
                      viewerId={user?.id}
                      onReply={user ? handleReply : undefined}
                    />
                    {!user && (
                      <Link
                        to="/login"
                        className="absolute inset-0 z-20 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity bg-white/40 backdrop-blur-[2px] rounded-2xl cursor-pointer"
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
            </>
          )}
        </div>

        {/* Right Sidebar (Connections & Groups) */}
        <div className="relative">
          <ConnectionsSidebar />
          {!user && (
            <Link
              to="/login"
              className="absolute inset-0 z-20 hidden lg:flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity bg-white/40 backdrop-blur-[2px] rounded-2xl cursor-pointer"
            >
              <Button
                variant="outline"
                className="bg-white/90 text-navy font-bold shadow-xl border-2 border-navy hover:bg-navy hover:text-white transition-all scale-90 hover:scale-105"
              >
                Sign In to Connect
              </Button>
            </Link>
          )}
        </div>
      </div>
    </>
  );

  // Layout Switcher based on Auth
  if (!user) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <PublicNav />
        <div className="flex-1 mx-auto max-w-7xl w-full px-4 py-6 lg:px-8 mt-16">{PageContent}</div>
        <PublicFooter />
      </div>
    );
  }

  return <AppShell>{PageContent}</AppShell>;
}
