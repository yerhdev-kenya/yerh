import { useState, useEffect } from "react";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";

export function LikeButton({ id, type }: { id: string, type: "product" | "venture" }) {
  const key = `likes_${type}`;
  const [liked, setLiked] = useState(false);
  const [count, setCount] = useState(() => Math.floor(Math.random() * 20) + 5); // Fake count

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem(key) || "[]");
    if (saved.includes(id)) setLiked(true);
  }, [id, key]);

  const toggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    let saved = JSON.parse(localStorage.getItem(key) || "[]");
    if (liked) {
      saved = saved.filter((i: string) => i !== id);
      setCount(c => c - 1);
    } else {
      saved.push(id);
      setCount(c => c + 1);
    }
    localStorage.setItem(key, JSON.stringify(saved));
    setLiked(!liked);
  };

  return (
    <Button 
      variant="ghost" 
      size="sm" 
      onClick={toggle}
      className={`relative z-10 h-8 px-2 flex items-center gap-1.5 transition-colors cursor-pointer ${liked ? "text-rose-500 hover:text-rose-600 hover:bg-rose-50" : "text-muted-foreground hover:text-rose-500 hover:bg-rose-50"}`}
    >
      <Heart className={`w-4 h-4 ${liked ? "fill-current" : ""}`} />
      <span className="text-xs font-medium">{count}</span>
    </Button>
  );
}
