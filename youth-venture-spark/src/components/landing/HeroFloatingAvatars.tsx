import { Link } from "react-router-dom";
import { MessageCircle } from "lucide-react";

const AVATARS = [
  {
    image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&q=80",
    position: "top-10 left-10",
    delay: "animate-[float_5s_ease-in-out_infinite]",
    message: "Looking for a co-founder!",
  },
  {
    image: "https://images.unsplash.com/photo-1506277886164-e25aa3f4ef7f?w=100&q=80",
    position: "bottom-20 right-10",
    delay: "animate-[float_6s_ease-in-out_infinite_1s]",
    message: "Just posted our demo video 🚀",
  },
  {
    image: "https://images.unsplash.com/photo-1531123897727-8f129e1bf98c?w=100&q=80",
    position: "top-1/3 right-4",
    delay: "animate-[float_7s_ease-in-out_infinite_2s]",
    message: "Who wants to review my deck?",
  }
];

export function HeroFloatingAvatars() {
  return (
    <>
      {AVATARS.map((avatar, idx) => (
        <Link 
          key={idx} 
          to="/network"
          className={`absolute ${avatar.position} ${avatar.delay} group z-20 hidden md:block`}
        >
          <div className="relative">
            {/* Pulsing ring */}
            <div className="absolute inset-0 rounded-full bg-gold/40 animate-ping" style={{ animationDuration: '3s' }} />
            
            {/* Avatar */}
            <div className="relative w-14 h-14 rounded-full border-2 border-white bg-white shadow-xl overflow-hidden group-hover:scale-110 transition-transform">
              <img src={avatar.image} alt="User" className="w-full h-full object-cover" />
            </div>

            {/* Chat Bubble */}
            <div className="absolute top-0 right-full mr-3 whitespace-nowrap bg-white text-navy text-xs font-bold px-3 py-2 rounded-2xl rounded-tr-none shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 translate-y-2 group-hover:translate-y-0 flex items-center gap-1.5">
              <MessageCircle className="w-3 h-3 text-gold fill-gold/20" />
              {avatar.message}
            </div>
          </div>
        </Link>
      ))}
    </>
  );
}
