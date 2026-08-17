import { useState } from "react";
import { Link } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import { Navbar as PublicNav, Footer as PublicFooter } from "@/components/layout";
import { useAuth } from "@/app/auth-context";
import { Button } from "@/components/ui/button";
import { Image, Video, Link as LinkIcon, Send } from "lucide-react";
import { PostCard, type PostProps } from "@/components/network/PostCard";
import { ConnectionsSidebar } from "@/components/network/ConnectionsSidebar";

const MOCK_STORIES = [
  { id: 1, name: "Your Story", image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&q=80", isAdd: true },
  { id: 2, name: "AgriTech Innovators", image: "https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=100&q=80", hasUnseen: true },
  { id: 3, name: "Sarah Ochieng", image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&q=80", hasUnseen: true },
  { id: 4, name: "KCB Foundation", image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=100&q=80", hasUnseen: false },
  { id: 5, name: "James Kamau", image: "https://images.unsplash.com/photo-1506277886164-e25aa3f4ef7f?w=100&q=80", hasUnseen: true },
  { id: 6, name: "Linda Wafula", image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=100&q=80", hasUnseen: false },
];

const INITIAL_POSTS: PostProps[] = [
  {
    id: "1",
    author: { name: "Sarah Ochieng", role: "Founder @ EcoBuild", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&q=80", verified: true },
    time: "2 HOURS AGO",
    body: "Just finished pitching our new sustainable building material prototype at the Nairobi Innovation Week! 🚀 So incredibly grateful for the feedback from the mentors at YERH. We are looking to connect with manufacturing partners to scale production. DM me if you're interested in collaborating!\n\n#Sustainability #KenyaInnovates #AgriTech",
    media: "https://images.unsplash.com/photo-1517048676732-d65bc937f952?w=800&q=80",
    likes: 124,
    comments: 18,
  },
  {
    id: "2",
    author: { name: "James Kamau", role: "Mentor, VC Partner", avatar: "https://images.unsplash.com/photo-1506277886164-e25aa3f4ef7f?w=100&q=80", verified: true },
    time: "5 HOURS AGO",
    body: "I've been reviewing a lot of pitch decks on the platform lately. A quick piece of advice for young founders: Always clearly define your Total Addressable Market (TAM) realistically. Don't just say 'Everyone is our customer'. Be specific.\n\nHappy to review 3 more decks this weekend. Drop a link in the comments!",
    likes: 342,
    comments: 56,
  },
  {
    id: "3",
    author: { name: "FinTech Builders Group", role: "Community Hub", avatar: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=100&q=80" },
    time: "1 DAY AGO",
    body: "Highlight of the week: Watch how Team Alpha is revolutionizing peer-to-peer lending for university students using blockchain verification. This is why we build! 🔥👇",
    media: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&q=80",
    likes: 89,
    comments: 12,
  }
];

export default function Network() {
  const { user } = useAuth();
  const [text, setText] = useState("");
  const [posts, setPosts] = useState(INITIAL_POSTS);

  function post() {
    if (!text.trim() || !user) return;
    setPosts([
      {
        id: crypto.randomUUID(),
        author: { name: user.name, role: user.role, avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&q=80" },
        time: "JUST NOW",
        body: text,
        likes: 0,
        comments: 0,
      },
      ...posts,
    ]);
    setText("");
  }

  const PageContent = (
    <>
      {/* Instagram-Style Highlights Carousel */}
      <div className="mb-8 overflow-x-auto custom-scrollbar pb-4 flex gap-4 w-full pt-4">
        {MOCK_STORIES.map((story) => {
          if (!user && story.isAdd) return null; // Hide "Add Story" for non-logged in users
          return (
            <div key={story.id} className="flex flex-col items-center gap-2 cursor-pointer flex-shrink-0 group w-20">
              <div className={`relative rounded-full p-[3px] transition-transform duration-300 group-hover:scale-105 ${story.hasUnseen ? 'bg-gradient-to-tr from-gold via-rose-500 to-purple-600' : story.isAdd ? 'bg-border' : 'bg-border/50'}`}>
                <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-white bg-surface relative">
                  <img src={story.image} alt={story.name} className={`w-full h-full object-cover ${story.isAdd ? 'opacity-80' : ''}`} />
                  {story.isAdd && (
                    <div className="absolute inset-0 bg-navy/20 flex items-center justify-center">
                      <div className="w-6 h-6 bg-gold rounded-full flex items-center justify-center text-white shadow-md border-2 border-white">
                        <span className="text-sm leading-none pb-0.5">+</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
              <span className="text-[10px] font-medium text-navy text-center leading-tight line-clamp-2">{story.name}</span>
            </div>
          )
        })}
      </div>

      <div className="grid gap-8 lg:grid-cols-3 xl:grid-cols-4">
        {/* Main Feed Column */}
        <div className="space-y-6 lg:col-span-2 xl:col-span-3">
          
          {user ? (
            /* Post Creation Box for Logged in Users */
            <div className="bg-white rounded-2xl shadow-sm border border-border/50 p-4 lg:p-5">
              <div className="flex gap-4">
                <div className="w-10 h-10 rounded-full overflow-hidden bg-surface flex-shrink-0">
                  <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&q=80" alt="You" className="w-full h-full object-cover" />
                </div>
                <div className="flex-1">
                  <textarea 
                    value={text} 
                    onChange={(e) => setText(e.target.value)} 
                    rows={2} 
                    placeholder="Share an update, pitch a prototype, or ask for feedback..." 
                    className="w-full resize-none rounded-xl border-none bg-surface/50 p-4 text-sm text-foreground focus:ring-0 focus:bg-surface placeholder:text-muted-foreground transition-colors custom-scrollbar" 
                  />
                  
                  <div className="mt-3 flex items-center justify-between border-t border-border/50 pt-3">
                    <div className="flex gap-1 sm:gap-2">
                      <button className="flex items-center gap-2 px-3 py-2 rounded-full hover:bg-surface text-muted-foreground hover:text-navy transition-colors text-xs font-semibold">
                        <Image className="w-4 h-4 text-blue-500" /> <span className="hidden sm:inline">Photo</span>
                      </button>
                      <button className="flex items-center gap-2 px-3 py-2 rounded-full hover:bg-surface text-muted-foreground hover:text-navy transition-colors text-xs font-semibold">
                        <Video className="w-4 h-4 text-rose-500" /> <span className="hidden sm:inline">Video</span>
                      </button>
                      <button className="flex items-center gap-2 px-3 py-2 rounded-full hover:bg-surface text-muted-foreground hover:text-navy transition-colors text-xs font-semibold">
                        <LinkIcon className="w-4 h-4 text-gold" /> <span className="hidden sm:inline">Link</span>
                      </button>
                    </div>
                    <Button 
                      onClick={post} 
                      disabled={!text.trim()}
                      className="bg-navy text-white hover:bg-navy/90 rounded-full px-6 font-bold uppercase tracking-wider text-xs shadow-md shadow-navy/10 transition-all disabled:opacity-50 disabled:shadow-none"
                    >
                      Post <Send className="w-3 h-3 ml-2" />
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
                <p className="text-white/80 text-sm mt-1">Sign in to post updates, like content, and connect with founders.</p>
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
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Recent Activity</span>
            <div className="h-px bg-border/50 flex-1" />
          </div>

          {/* Feed Posts */}
          <div className="space-y-6">
            {posts.map((p) => (
              <div key={p.id} className="relative group/post">
                <PostCard post={p} />
                {/* Block Interaction Overlay if not logged in */}
                {!user && (
                  <Link to="/login" className="absolute inset-0 z-20 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity bg-white/40 backdrop-blur-[2px] rounded-2xl cursor-pointer">
                    <Button variant="outline" className="bg-white/90 text-navy font-bold shadow-xl border-2 border-navy hover:bg-navy hover:text-white transition-all scale-90 group-hover/post:scale-100">
                      Sign In to Interact
                    </Button>
                  </Link>
                )}
              </div>
            ))}
          </div>
          
        </div>

        {/* Right Sidebar (Connections & Groups) */}
        <div className="relative">
          <ConnectionsSidebar />
          {/* Overlay blocking clicks if not logged in */}
          {!user && (
            <Link to="/login" className="absolute inset-0 z-20 hidden lg:flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity bg-white/40 backdrop-blur-[2px] rounded-2xl cursor-pointer">
               <Button variant="outline" className="bg-white/90 text-navy font-bold shadow-xl border-2 border-navy hover:bg-navy hover:text-white transition-all scale-90 hover:scale-105">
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
        <div className="flex-1 mx-auto max-w-7xl w-full px-4 py-6 lg:px-8 mt-16">
          {PageContent}
        </div>
        <PublicFooter />
      </div>
    );
  }

  return (
    <AppShell>
      {PageContent}
    </AppShell>
  );
}
