import { Link } from "react-router-dom";
import { ArrowRight, Heart, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";

const TRENDING_POSTS = [
  {
    id: "t1",
    author: "Sarah Ochieng",
    role: "Founder @ EcoBuild",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&q=80",
    time: "2h ago",
    body: "Just finished pitching our new sustainable building material prototype at the Nairobi Innovation Week! 🚀 So incredibly grateful for the feedback from the mentors at YERH.",
    likes: 124,
    comments: 18,
  },
  {
    id: "t2",
    author: "James Kamau",
    role: "Mentor, VC Partner",
    avatar: "https://images.unsplash.com/photo-1506277886164-e25aa3f4ef7f?w=100&q=80",
    time: "5h ago",
    body: "I've been reviewing a lot of pitch decks on the platform lately. A quick piece of advice for young founders: Always clearly define your Total Addressable Market (TAM) realistically.",
    likes: 342,
    comments: 56,
  },
  {
    id: "t3",
    author: "Linda Wafula",
    role: "Software Engineer",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=100&q=80",
    time: "1d ago",
    body: "Looking for a technical co-founder for a FinTech project targeting university students. We have the initial wireframes ready. Let's connect!",
    likes: 89,
    comments: 12,
  },
];

export function TrendingNetworkPreview() {
  return (
    <section className="relative py-24 bg-surface/30 border-t border-border overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="font-display text-3xl font-bold tracking-tight text-navy md:text-4xl">
            Trending in the Network
          </h2>
          <p className="mt-4 text-muted-foreground leading-relaxed">
            Join thousands of innovators, mentors, and investors actively collaborating right now.
          </p>
        </div>

        <div className="relative">
          {/* Post Cards Grid */}
          <div className="grid gap-6 md:grid-cols-3 relative z-0 pb-32">
            {TRENDING_POSTS.map((post, i) => (
              <div
                key={post.id}
                className={`bg-white rounded-2xl shadow-sm border border-border/50 p-6 flex flex-col transition-transform duration-500 hover:-translate-y-2 ${i === 1 ? "md:-translate-y-8" : ""}`}
              >
                <div className="flex items-center gap-3 mb-4">
                  <img
                    src={post.avatar}
                    alt={post.author}
                    className="w-10 h-10 rounded-full object-cover"
                  />
                  <div>
                    <h4 className="text-sm font-bold text-navy">{post.author}</h4>
                    <p className="text-xs text-muted-foreground">
                      {post.role} • {post.time}
                    </p>
                  </div>
                </div>
                <p className="text-sm text-foreground/90 leading-relaxed mb-6 flex-1">
                  {post.body}
                </p>
                <div className="flex items-center gap-6 pt-4 border-t border-border/40 text-muted-foreground">
                  <div className="flex items-center gap-1.5 text-xs font-medium">
                    <Heart className="w-4 h-4" /> {post.likes}
                  </div>
                  <div className="flex items-center gap-1.5 text-xs font-medium">
                    <MessageSquare className="w-4 h-4" /> {post.comments}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Frosted Glass Overlay with CTA */}
          <div className="absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-background via-background/90 to-transparent z-10 flex items-end justify-center pb-8">
            <Link to="/network">
              <Button
                size="lg"
                className="bg-navy text-white hover:bg-navy/90 rounded-full px-8 shadow-xl shadow-navy/20 font-bold tracking-wider group transition-all hover:scale-105 hover:-translate-y-1"
              >
                Join the Community to View More
                <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
