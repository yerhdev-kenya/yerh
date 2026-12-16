import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Share2, Link2, MessageCircle, Linkedin, Facebook, Mail } from "lucide-react";
import { toast } from "sonner";

interface ShareButtonProps {
  /** Path or absolute URL to share. Relative paths are resolved against the current origin. */
  url: string;
  title: string;
  text?: string;
  variant?: "ghost" | "outline";
  size?: "sm" | "icon";
  label?: string;
  className?: string;
}

/**
 * Share to platforms outside YERH (WhatsApp, LinkedIn, Facebook, email) or
 * copy the link. Uses the native share sheet on devices that support it —
 * which is what most mobile users expect — and falls back to an explicit menu
 * everywhere else.
 */
export function ShareButton({
  url,
  title,
  text,
  variant = "ghost",
  size = "sm",
  label,
  className,
}: ShareButtonProps) {
  const absoluteUrl = /^https?:\/\//i.test(url)
    ? url
    : `${window.location.origin}${url.startsWith("/") ? "" : "/"}${url}`;
  const shareText = text ?? title;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(absoluteUrl);
      toast.success("Link copied");
    } catch {
      toast(absoluteUrl);
    }
  };

  const canNativeShare = typeof navigator !== "undefined" && "share" in navigator;

  const nativeShare = async () => {
    if (!canNativeShare) return false;
    try {
      await navigator.share({ title, text: shareText, url: absoluteUrl });
      return true;
    } catch {
      // User dismissed the sheet — not an error worth surfacing.
      return true;
    }
  };

  const openWindow = (href: string) => window.open(href, "_blank", "noopener,noreferrer");

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          className={className}
          variant={variant}
          size={size}
          aria-label={`Share ${title}`}
          onClick={async (e) => {
            if (canNativeShare) {
              e.preventDefault();
              await nativeShare();
            }
          }}
        >
          <Share2 className="size-4" />
          {label && <span className="ml-1.5">{label}</span>}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuItem onClick={copyLink}>
          <Link2 className="size-4" /> Copy link
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() =>
            openWindow(`https://wa.me/?text=${encodeURIComponent(`${shareText} ${absoluteUrl}`)}`)
          }
        >
          <MessageCircle className="size-4" /> WhatsApp
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() =>
            openWindow(
              `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(absoluteUrl)}`,
            )
          }
        >
          <Linkedin className="size-4" /> LinkedIn
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() =>
            openWindow(
              `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(absoluteUrl)}`,
            )
          }
        >
          <Facebook className="size-4" /> Facebook
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() =>
            openWindow(
              `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(`${shareText}\n\n${absoluteUrl}`)}`,
            )
          }
        >
          <Mail className="size-4" /> Email
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
