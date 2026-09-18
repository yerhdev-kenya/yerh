import { useState, useEffect, useCallback } from "react";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";

interface LikeSyncDetail {
  id: string;
  type: "product" | "venture";
  liked: boolean;
  count: number;
}

const SYNC_EVENT_NAME = "yerh_marketplace_like_sync";

function getLikedArray(type: string): string[] {
  try {
    const raw = localStorage.getItem(`yerh_liked_${type}`);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function getCountMap(type: string): Record<string, number> {
  try {
    const raw = localStorage.getItem(`yerh_like_counts_${type}`);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function LikeButton({
  id,
  type,
  className = "",
  showCount = true,
}: {
  id: string;
  type: "product" | "venture";
  className?: string;
  showCount?: boolean;
}) {
  const [liked, setLiked] = useState<boolean>(() => {
    if (typeof window === "undefined" || !id) return false;
    return getLikedArray(type).includes(id);
  });

  const [count, setCount] = useState<number>(() => {
    if (typeof window === "undefined" || !id) return 0;
    const counts = getCountMap(type);
    return counts[id] ?? 0;
  });

  // Keep state synchronized with storage and other components/tabs
  useEffect(() => {
    if (!id) return;

    const syncFromStorage = () => {
      const isLiked = getLikedArray(type).includes(id);
      const currentCount = getCountMap(type)[id] ?? 0;
      setLiked(isLiked);
      setCount(currentCount);
    };

    syncFromStorage();

    const handleSyncEvent = (e: Event) => {
      const customEvent = e as CustomEvent<LikeSyncDetail>;
      if (
        customEvent.detail &&
        customEvent.detail.id === id &&
        customEvent.detail.type === type
      ) {
        setLiked(customEvent.detail.liked);
        setCount(customEvent.detail.count);
      }
    };

    window.addEventListener(SYNC_EVENT_NAME, handleSyncEvent);
    window.addEventListener("storage", syncFromStorage);

    return () => {
      window.removeEventListener(SYNC_EVENT_NAME, handleSyncEvent);
      window.removeEventListener("storage", syncFromStorage);
    };
  }, [id, type]);

  const toggle = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (!id) return;

      const likedList = getLikedArray(type);
      const counts = getCountMap(type);
      const currentCount = counts[id] ?? 0;

      let nextLiked: boolean;
      let nextCount: number;

      if (likedList.includes(id)) {
        // Unlike
        nextLiked = false;
        nextCount = Math.max(0, currentCount - 1);
        const updatedList = likedList.filter((item) => item !== id);
        localStorage.setItem(`yerh_liked_${type}`, JSON.stringify(updatedList));
      } else {
        // Like
        nextLiked = true;
        nextCount = currentCount + 1;
        likedList.push(id);
        localStorage.setItem(`yerh_liked_${type}`, JSON.stringify(likedList));
      }

      counts[id] = nextCount;
      localStorage.setItem(`yerh_like_counts_${type}`, JSON.stringify(counts));

      setLiked(nextLiked);
      setCount(nextCount);

      // Broadcast to other components in the current window
      window.dispatchEvent(
        new CustomEvent<LikeSyncDetail>(SYNC_EVENT_NAME, {
          detail: { id, type, liked: nextLiked, count: nextCount },
        }),
      );
    },
    [id, type],
  );

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={toggle}
      title={liked ? "Unlike" : "Like"}
      className={`relative z-10 h-8 px-2.5 flex items-center gap-1.5 transition-colors cursor-pointer rounded-sm ${
        liked
          ? "text-rose-500 hover:text-rose-600 hover:bg-rose-50/80"
          : "text-muted-foreground hover:text-rose-500 hover:bg-rose-50/80"
      } ${className}`}
    >
      <Heart className={`size-4 transition-transform active:scale-125 ${liked ? "fill-current" : ""}`} />
      {showCount && <span className="text-xs font-medium tabular-nums">{count}</span>}
    </Button>
  );
}
