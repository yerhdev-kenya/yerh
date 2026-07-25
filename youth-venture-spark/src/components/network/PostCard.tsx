import { useState } from "react";
import { Heart, MessageSquare, Share2, MoreHorizontal, CheckCircle2 } from "lucide-react";

export interface PostProps {
  id: string;
  author: {
    name: string;
    role: string;
    avatar: string;
    verified?: boolean;
  };
  time: string;
  body: string;
  media?: string; // Image/video URL (Instagram vibe)
  likes: number;
  comments: number;
}

export function PostCard({ post }: { post: PostProps }) {
  const [isLiked, setIsLiked] = useState(false);
  const [likes, setLikes] = useState(post.likes);

  const toggleLike = () => {
    setIsLiked(!isLiked);
    setLikes(isLiked ? likes - 1 : likes + 1);
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-border/50 overflow-hidden mb-6 transition-all duration-300 hover:shadow-md">
      {/* Post Header */}
      <div className="flex items-center justify-between p-4 pb-3">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full overflow-hidden bg-surface flex-shrink-0 border-2 border-transparent hover:border-gold transition-colors cursor-pointer">
            <img src={post.author.avatar} alt={post.author.name} className="w-full h-full object-cover" />
          </div>
          <div>
            <div className="flex items-center gap-1.5 cursor-pointer group">
              <h4 className="text-sm font-bold text-navy group-hover:text-gold transition-colors">{post.author.name}</h4>
              {post.author.verified && <CheckCircle2 className="w-3.5 h-3.5 text-blue-500" />}
            </div>
            <p className="text-xs text-muted-foreground">{post.author.role}</p>
            <p className="text-[10px] text-muted-foreground/70 uppercase tracking-wider">{post.time}</p>
          </div>
        </div>
        <button className="text-muted-foreground hover:text-navy p-2 rounded-full hover:bg-surface transition-colors">
          <MoreHorizontal className="w-5 h-5" />
        </button>
      </div>

      {/* Post Text Body */}
      <div className="px-4 pb-3">
        <p className="text-sm text-foreground/90 leading-relaxed whitespace-pre-wrap">{post.body}</p>
      </div>

      {/* Media Content (Instagram Vibe) */}
      {post.media && (
        <div 
          className="w-full bg-surface max-h-[500px] overflow-hidden cursor-pointer relative group"
          onDoubleClick={toggleLike}
        >
          <img 
            src={post.media} 
            alt="Post media" 
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
            loading="lazy"
          />
          {/* Double tap heart animation overlay */}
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
            className={`flex items-center gap-2 text-sm font-medium transition-colors ${isLiked ? 'text-rose-500' : 'text-muted-foreground hover:text-rose-500'}`}
          >
            <Heart className={`w-5 h-5 transition-transform active:scale-75 ${isLiked ? 'fill-rose-500' : ''}`} />
            <span>{likes}</span>
          </button>
          
          <button className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-navy transition-colors">
            <MessageSquare className="w-5 h-5" />
            <span>{post.comments}</span>
          </button>
        </div>
        
        <button className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-navy transition-colors">
          <Share2 className="w-5 h-5" />
          <span className="hidden sm:inline">Share</span>
        </button>
      </div>
    </div>
  );
}
