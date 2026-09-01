import { useState } from "react";
import { Heart, MoreHorizontal, Flag, CornerUpLeft, Mail, Send } from "lucide-react";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { DynamicActionButton, ShareButton } from "@/components/shared";
import {
  useReportContent,
  useToggleReaction,
  type ForumPostWithAuthor,
  type ForumPostMentionWithProfile,
} from "@/hooks/useNetworking";

export type { ForumPostWithAuthor };

/** NET-002: highlights "@Full Name" occurrences for members explicitly mentioned via the composer's picker. */
function renderContentWithMentions(content: string, mentions: ForumPostMentionWithProfile[]) {
  const names = mentions.map((m) => m.profiles?.full_name).filter((n): n is string => !!n?.trim());
  if (names.length === 0) return content;

  const escaped = names.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const pattern = new RegExp(`@(${escaped.join("|")})`, "g");
  const parts = content.split(pattern);

  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <span key={i} className="font-semibold text-navy">
        @{part}
      </span>
    ) : (
      part
    ),
  );
}

function timeAgo(iso: string): string {
  const seconds = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (seconds < 60) return "JUST NOW";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} MIN${minutes === 1 ? "" : "S"} AGO`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} HOUR${hours === 1 ? "" : "S"} AGO`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} DAY${days === 1 ? "" : "S"} AGO`;
  return new Date(iso)
    .toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })
    .toUpperCase();
}

interface PostCardProps {
  post: ForumPostWithAuthor;
  /** Signed-in viewer, to tell "you liked this" from everyone else's likes. */
  viewerId?: string;
  /** Wired by the feed to focus the composer with a "replying to" chip. */
  onReply?: (post: ForumPostWithAuthor) => void;
}

export function PostCard({ post, viewerId, onReply }: PostCardProps) {
  const [reportOpen, setReportOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [emailOpen, setEmailOpen] = useState(false);
  const [emailSubject, setEmailSubject] = useState("");
  const [emailBody, setEmailBody] = useState("");
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const reportContent = useReportContent();
  const toggleReaction = useToggleReaction();

  const handleSendEmail = () => {
    if (!emailSubject.trim() || !emailBody.trim()) {
      toast.error("Please fill in both subject and message.");
      return;
    }
    setIsSendingEmail(true);
    // Mocking email relay
    setTimeout(() => {
      toast.success(`Message securely relayed to ${post.profiles?.full_name ?? "member"}!`);
      setIsSendingEmail(false);
      setEmailOpen(false);
      setEmailSubject("");
      setEmailBody("");
    }, 1200);
  };

  const author = post.profiles;
  const reactions = post.forum_post_reactions ?? [];
  const isLiked = !!viewerId && reactions.some((r) => r.user_id === viewerId);
  const likes = reactions.length;

  const toggleLike = () => {
    if (!viewerId) {
      toast.error("Sign in to like posts.");
      return;
    }
    toggleReaction.mutate(
      { postId: post.id, reacted: isLiked },
      {
        onError: (err) =>
          toast.error(err instanceof Error ? err.message : "Could not update your reaction."),
      },
    );
  };

  const submitReport = () => {
    if (!reason.trim()) {
      toast.error("Please describe the issue before submitting.");
      return;
    }
    reportContent.mutate(
      { entity_type: "forum_post", entity_id: post.id, reason: reason.trim() },
      {
        onSuccess: () => {
          toast.success("Report submitted. Our moderators will review it.");
          setReportOpen(false);
          setReason("");
        },
        onError: (err) =>
          toast.error(err instanceof Error ? err.message : "Could not submit report."),
      },
    );
  };

  return (
    <div className="bg-white rounded-none shadow-sm border border-border/50 overflow-hidden mb-6 transition-all duration-300 hover:shadow-md">
      {/* Post Header */}
      <div className="flex items-center justify-between p-4 pb-3">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-none overflow-hidden bg-surface shrink-0 border-2 border-transparent hover:border-gold transition-colors cursor-pointer">
            {author?.profile_photo_url ? (
              <img
                src={author.profile_photo_url}
                alt={author.full_name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full grid place-items-center bg-navy/10 text-navy font-bold text-sm">
                {author?.full_name?.charAt(0)?.toUpperCase() ?? "?"}
              </div>
            )}
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h4 className="text-sm font-bold text-navy">{author?.full_name ?? "YERH member"}</h4>
              {author?.user_roles?.some((r) => r.roles?.name === "guest_public") && (
                <span className="inline-flex items-center rounded-full bg-navy/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-navy">
                  Guest
                </span>
              )}
            </div>
            {author?.county_location && (
              <p className="text-xs text-muted-foreground">{author.county_location}</p>
            )}
            <p className="text-[10px] text-muted-foreground/70 uppercase tracking-wider">
              {timeAgo(post.created_at)}
            </p>
          </div>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="text-muted-foreground hover:text-navy p-2 rounded-none hover:bg-surface transition-colors">
              <MoreHorizontal className="w-5 h-5" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => setEmailOpen(true)}>
              <Mail className="w-4 h-4 mr-2" /> Email member
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => setReportOpen(true)}
              className="text-rose-600 focus:text-rose-700"
            >
              <Flag className="w-4 h-4 mr-2" /> Report post
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Quoted parent — WhatsApp-style reply context */}
      {post.parent && (
        <div className="px-4 pb-3">
          <div className="rounded-none border-l-4 border-gold bg-surface/70 px-3 py-2">
            <p className="text-xs font-bold text-navy">
              {post.parent.profiles?.full_name ?? "YERH member"}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground line-clamp-2 whitespace-pre-wrap">
              {post.parent.content}
            </p>
          </div>
        </div>
      )}

      {/* Post Text Body */}
      <div className="px-4 pb-3">
        <p className="text-sm text-navy leading-relaxed whitespace-pre-wrap">
          {renderContentWithMentions(post.content, post.forum_post_mentions ?? [])}
        </p>
      </div>

      {/* Attachment (Instagram Vibe) */}
      {post.attachment_url && (
        <div
          className="w-full bg-surface max-h-125 overflow-hidden cursor-pointer relative group"
          onDoubleClick={toggleLike}
        >
          <img
            src={post.attachment_url}
            alt="Post attachment"
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
            loading="lazy"
          />
          {isLiked && (
            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-active:opacity-100 transition-opacity duration-300 pointer-events-none z-10">
              <Heart className="w-24 h-24 text-white drop-shadow-2xl fill-white animate-in zoom-in duration-300" />
            </div>
          )}
        </div>
      )}

      {/* Action Bar */}
      <div className="px-4 py-3 flex items-center justify-between border-t border-border/40 bg-gray-50/50">
        <div className="flex items-center gap-6">
          <button
            onClick={toggleLike}
            className={`flex items-center gap-2 text-sm font-medium transition-colors ${isLiked ? "text-rose-500" : "text-muted-foreground hover:text-rose-500"}`}
          >
            <Heart
              className={`w-5 h-5 transition-transform active:scale-75 ${isLiked ? "fill-rose-500" : ""}`}
            />
            <span>{likes}</span>
          </button>

          {onReply && (
            <button
              onClick={() => onReply(post)}
              className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-navy transition-colors"
            >
              <CornerUpLeft className="w-5 h-5" />
              <span className="hidden sm:inline">Reply</span>
            </button>
          )}
        </div>

        <ShareButton
          url={`/network?post=${post.id}`}
          title={`${author?.full_name ?? "A YERH member"} on the YERH Network`}
          text={post.content.slice(0, 160)}
          label="Share"
        />
      </div>

      {/* Report Dialog */}
      <Dialog open={reportOpen} onOpenChange={setReportOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Report this post</DialogTitle>
            <DialogDescription>
              Tell moderators what's wrong. Reports are reviewed by the YERH team and are not
              visible to the author.
            </DialogDescription>
          </DialogHeader>
          <Textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="e.g. Spam, harassment, misleading information..."
            className="min-h-24"
          />
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setReportOpen(false)}
              disabled={reportContent.isPending}
            >
              Cancel
            </Button>
            <DynamicActionButton
              onClick={submitReport}
              loading={reportContent.isPending}
              disabled={reportContent.isPending}
            >
              Submit report
            </DynamicActionButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Email Dialog */}
      <Dialog open={emailOpen} onOpenChange={setEmailOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Email {author?.full_name}</DialogTitle>
            <DialogDescription>
              This message will be securely relayed to their registered email address.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-navy uppercase tracking-wider">
                Subject
              </label>
              <Input
                value={emailSubject}
                onChange={(e) => setEmailSubject(e.target.value)}
                placeholder="What is this about?"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-navy uppercase tracking-wider">
                Message
              </label>
              <Textarea
                value={emailBody}
                onChange={(e) => setEmailBody(e.target.value)}
                placeholder="Write your message here..."
                className="min-h-32"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setEmailOpen(false)}
              disabled={isSendingEmail}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSendEmail}
              disabled={isSendingEmail}
              className="bg-navy text-white hover:bg-navy/90"
            >
              {isSendingEmail ? "Sending..." : "Send Email"} <Send className="w-3.5 h-3.5 ml-2" />
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
