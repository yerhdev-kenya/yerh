import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/app/auth-context";
import { useMyMentorshipMatches } from "@/hooks/useMentorship";
import { useMentorSubmissionQueue } from "@/hooks/useIncubation";
import { ForumFeed } from "@/components/network/ForumFeed";
import { MentorshipWorkspace } from "@/components/mentorship/MentorshipWorkspace";
import { Button } from "@/components/ui/button";
import { Users, Mail, GraduationCap, ChevronRight, MessageCircle } from "lucide-react";
import { supabase } from "@/lib/client";

export function MentorshipCircle() {
  const { user } = useAuth();
  const isMentorRole = user?.role === "mentor";
  
  const { data: matches = [], isLoading: matchesLoading } = useMyMentorshipMatches();
  const { data: mentorQueue = [] } = useMentorSubmissionQueue();
  
  const activeMatches = matches.filter(m => m.status === "active");
  const [selectedMatchId, setSelectedMatchId] = useState<string | null>(null);
  const [workspaceOpen, setWorkspaceOpen] = useState(false);

  useEffect(() => {
    if (!selectedMatchId && activeMatches.length > 0) {
      setSelectedMatchId(activeMatches[0].id);
    }
  }, [activeMatches, selectedMatchId]);

  // Synchronize the selected match to a private forum
  const [activeForumId, setActiveForumId] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedMatchId || !user) return;

    let isMounted = true;

    const syncForum = async () => {
      const match = activeMatches.find(m => m.id === selectedMatchId);
      if (!match) return;

      const categoryId = `mentorship:${match.id}`;
      
      // Attempt to find the forum first (if RLS allows us to see it)
      let { data: existingForum } = await supabase.from("forums").select("*").eq("category", categoryId).maybeSingle();

      if (!existingForum) {
        // Try creating the private forum. If the other party already created it, this might fail or insert.
        const { data: newForum } = await supabase.from("forums").insert({
          title: `Mentorship: ${match.mentee?.full_name} & ${match.mentor?.full_name}`,
          category: categoryId,
          description: `Private mentorship chat for ${match.pathway}`,
          is_private: true
        }).select().maybeSingle();
        
        if (newForum) {
          existingForum = newForum;
        }
      }

      // To completely bypass UUID generation issues, let's just use `match.id` as the forum ID directly!
      const deterministicForumId = match.id;
      
      // Insert the forum using deterministic ID (ignore duplicate errors)
      await supabase.from("forums").insert({
        id: deterministicForumId,
        title: `Mentorship: ${match.mentee?.full_name} & ${match.mentor?.full_name}`,
        category: categoryId,
        description: `Private mentorship chat`,
        is_private: true
      });
      
      // Ensure the current user is a member so they can read/write posts
      await supabase.from("forum_members").insert({
        forum_id: deterministicForumId,
        user_id: user.id
      });

      if (isMounted) {
        setActiveForumId(deterministicForumId);
      }
    };

    syncForum();

    return () => {
      isMounted = false;
    };
  }, [selectedMatchId, activeMatches, user]);

  const selectedMatch = activeMatches.find(m => m.id === selectedMatchId);
  const counterpart = isMentorRole ? selectedMatch?.mentee : selectedMatch?.mentor;

  return (
    <div className="grid lg:grid-cols-4 gap-6 py-4 h-[calc(100vh-6rem)] overflow-hidden">
      {/* Sidebar Channels */}
      <div className="lg:col-span-1 border border-border/50 bg-white rounded-none shadow-sm flex flex-col h-full overflow-hidden">
        <div className="p-4 border-b border-border/50">
          <h3 className="font-display font-bold text-navy flex items-center gap-2">
            <MessageCircle className="w-4 h-4 text-gold" /> {isMentorRole ? "Mentees" : "Active Mentorships"}
          </h3>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-1 custom-scrollbar">
          {matchesLoading && <p className="p-4 text-xs text-muted-foreground text-center">Loading matches...</p>}
          {!matchesLoading && activeMatches.length === 0 && (
            <div className="p-4 text-center text-muted-foreground flex flex-col items-center gap-2">
              <Users className="w-8 h-8 opacity-20" />
              <p className="text-xs">No active mentorship matches yet.</p>
            </div>
          )}
          {activeMatches.map(m => {
            const cp = isMentorRole ? m.mentee : m.mentor;
            const pendingCount = isMentorRole ? mentorQueue.filter(s => s.venture_id === m.venture_id && s.status === "pending").length : 0;
            return (
              <button
                key={m.id}
                onClick={() => setSelectedMatchId(m.id)}
                className={`w-full text-left p-3 rounded-none transition-colors text-sm flex items-center gap-3 ${
                  selectedMatchId === m.id ? "bg-navy text-white shadow-sm" : "hover:bg-surface text-navy"
                }`}
              >
                <div className={`w-8 h-8 rounded-full shrink-0 grid place-items-center font-bold text-xs ${
                  selectedMatchId === m.id ? "bg-white/20" : "bg-navy/10"
                }`}>
                  {(cp?.full_name || "?").charAt(0).toUpperCase()}
                </div>
                <div className="flex flex-col min-w-0 flex-1">
                  <span className="font-bold truncate">{cp?.full_name || "Unknown"}</span>
                  <span className={`text-[10px] uppercase tracking-wider font-semibold truncate ${
                    selectedMatchId === m.id ? "text-white/70" : "text-muted-foreground"
                  }`}>
                    {m.pathway.replace("_", " ")}
                  </span>
                </div>
                {pendingCount > 0 && (
                  <div className="shrink-0 h-5 px-1.5 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
                    {pendingCount}
                  </div>
                )}
              </button>
            )
          })}
        </div>
        
        {/* Explore Mentors CTA (Entrepreneurs Only) */}
        {!isMentorRole && (
          <div className="p-4 border-t border-border/50 bg-surface/30">
            <h4 className="text-xs font-bold text-navy uppercase tracking-wider mb-2">Want more guidance?</h4>
            <Link to="/dashboard/mentorship">
              <Button variant="outline" className="w-full text-xs font-semibold bg-white border-navy/20 hover:border-navy text-navy">
                Explore Mentors <ChevronRight className="w-3.5 h-3.5 ml-1" />
              </Button>
            </Link>
          </div>
        )}
      </div>

      {/* Main Chat Area */}
      <div className="lg:col-span-3 flex flex-col h-full overflow-y-auto custom-scrollbar pr-2 pb-4">
        {selectedMatch && activeForumId && counterpart ? (
          <div className="space-y-6 flex-1 flex flex-col">
            <div className="bg-white rounded-none shadow-sm border border-border/50 p-5 lg:p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shrink-0">
              <div className="flex items-center gap-4">
                 <div className="w-14 h-14 rounded-full bg-navy/10 text-navy font-display font-bold text-xl grid place-items-center">
                   {counterpart.full_name?.charAt(0)?.toUpperCase()}
                 </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-display text-2xl font-bold text-navy">{counterpart.full_name}</h2>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1 max-w-2xl">
                    Private direct communication channel for your engagement.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {counterpart.email && (
                  <a 
                    href={`mailto:${counterpart.email}?subject=YERH Mentorship: ${selectedMatch.pathway.replace("_", " ")}`} 
                    className="flex items-center gap-2 text-xs font-bold px-4 py-2 bg-gold/10 hover:bg-gold/20 text-navy rounded-none transition-colors border border-gold/30"
                    title="Send an official email to this user"
                  >
                    <Mail className="w-3.5 h-3.5 text-gold" /> Email {isMentorRole ? "Mentee" : "Mentor"}
                  </a>
                )}
                <Button variant="outline" size="sm" onClick={() => setWorkspaceOpen(true)} className="rounded-none text-xs font-bold border-border hover:bg-surface text-navy">
                  Workspace
                </Button>
              </div>
            </div>
            
            <div className="flex-1 bg-white rounded-none shadow-sm border border-border/50 p-5 lg:p-6">
              <ForumFeed 
                forumId={activeForumId} 
                placeholder={`Send a direct message to ${counterpart.full_name}...`}
              />
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-muted-foreground bg-white rounded-none border border-border/50 shadow-sm">
            <GraduationCap className="w-12 h-12 mb-4 opacity-20" />
            <p className="max-w-md">
              {activeMatches.length > 0 
                ? "Select an active mentorship match from the sidebar to open the direct chat." 
                : "You don't have any active mentorship matches yet."}
            </p>
            {!isMentorRole && activeMatches.length === 0 && (
               <Link to="/dashboard/mentorship" className="mt-4">
                 <Button className="bg-navy text-white hover:bg-navy/90 rounded-full font-bold uppercase tracking-wider text-xs px-6">
                   Find a Mentor
                 </Button>
               </Link>
            )}
          </div>
        )}
      </div>

      {workspaceOpen && selectedMatch && user && (
        <MentorshipWorkspace
          match={selectedMatch as any}
          viewerId={user.id}
          onClose={() => setWorkspaceOpen(false)}
        />
      )}
    </div>
  );
}
