import { Users, UserCheck, UserX, Handshake, ChevronRight, Lock } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/app/auth-context";
import {
  useForums,
  useMyConnections,
  useRespondToConnection,
  useJoinForum,
} from "@/hooks/useNetworking";

export function ConnectionsSidebar() {
  const { user } = useAuth();
  const { data: connections, isLoading: connectionsLoading } = useMyConnections();
  const { data: forums, isLoading: forumsLoading } = useForums();
  const respondToConnection = useRespondToConnection();
  const joinForum = useJoinForum();

  const incomingRequests = (connections ?? []).filter(
    (c) => c.status === "pending" && c.addressee_id === user?.id,
  );
  const accepted = (connections ?? []).filter((c) => c.status === "accepted");
  const publicForums = (forums ?? []).filter((f) => !f.is_private);

  function respond(id: string, status: "accepted" | "declined") {
    respondToConnection.mutate(
      { id, status },
      {
        onSuccess: () =>
          toast.success(status === "accepted" ? "Connection accepted." : "Request declined."),
        onError: (err) =>
          toast.error(err instanceof Error ? err.message : "Could not update this request."),
      },
    );
  }

  function join(forumId: string, title: string) {
    joinForum.mutate(forumId, {
      onSuccess: () => toast.success(`Joined ${title}.`),
      onError: (err) => {
        const message = err instanceof Error ? err.message : "";
        if (message.toLowerCase().includes("duplicate")) {
          toast.info(`You're already a member of ${title}.`);
        } else {
          toast.error(message || "Could not join this group.");
        }
      },
    });
  }

  return (
    <aside className="space-y-6 hidden lg:block">
      {/* Connection Requests */}
      {incomingRequests.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-border/50 overflow-hidden">
          <div className="px-5 py-4 border-b border-border/40 flex items-center justify-between">
            <h3 className="font-display font-bold text-navy flex items-center gap-2">
              <UserCheck className="w-4 h-4" /> Requests
            </h3>
          </div>
          <div className="p-2">
            {incomingRequests.map((c) => (
              <div key={c.id} className="flex items-center gap-3 p-3 rounded-xl">
                <div className="w-10 h-10 rounded-full overflow-hidden bg-navy/10 flex-shrink-0 grid place-items-center text-navy font-bold text-sm">
                  {c.requester?.profile_photo_url ? (
                    <img
                      src={c.requester.profile_photo_url}
                      alt={c.requester.full_name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    (c.requester?.full_name?.charAt(0)?.toUpperCase() ?? "?")
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-bold text-navy truncate">
                    {c.requester?.full_name}
                  </div>
                  <div className="text-xs text-muted-foreground truncate">wants to connect</div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => respond(c.id, "accepted")}
                    disabled={respondToConnection.isPending}
                    className="text-emerald-600 hover:bg-emerald-50 p-2 rounded-full transition-colors disabled:opacity-50"
                    title="Accept"
                  >
                    <UserCheck className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => respond(c.id, "declined")}
                    disabled={respondToConnection.isPending}
                    className="text-rose-500 hover:bg-rose-50 p-2 rounded-full transition-colors disabled:opacity-50"
                    title="Decline"
                  >
                    <UserX className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* My Connections */}
      <div className="bg-white rounded-2xl shadow-sm border border-border/50 overflow-hidden">
        <div className="px-5 py-4 border-b border-border/40 flex items-center justify-between">
          <h3 className="font-display font-bold text-navy flex items-center gap-2">
            <Users className="w-4 h-4" /> My Connections
          </h3>
        </div>
        <div className="p-2">
          {connectionsLoading && (
            <p className="px-3 py-4 text-xs text-muted-foreground">Loading...</p>
          )}
          {!connectionsLoading && accepted.length === 0 && (
            <p className="px-3 py-4 text-xs text-muted-foreground">
              No connections yet. Reach out to founders and mentors in the feed.
            </p>
          )}
          {accepted.slice(0, 5).map((c) => {
            const other = c.requester_id === user?.id ? c.addressee : c.requester;
            return (
              <div
                key={c.id}
                className="flex items-center gap-3 p-3 hover:bg-surface rounded-xl transition-colors group cursor-pointer"
              >
                <div className="w-10 h-10 rounded-full overflow-hidden bg-navy/10 flex-shrink-0 grid place-items-center text-navy font-bold text-sm border border-border/50">
                  {other?.profile_photo_url ? (
                    <img
                      src={other.profile_photo_url}
                      alt={other.full_name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    (other?.full_name?.charAt(0)?.toUpperCase() ?? "?")
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-bold text-navy truncate group-hover:text-gold transition-colors">
                    {other?.full_name}
                  </div>
                  {other?.county_location && (
                    <div className="text-xs text-muted-foreground truncate">
                      {other.county_location}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Groups (Forums) */}
      <div className="bg-white rounded-2xl shadow-sm border border-border/50 overflow-hidden">
        <div className="px-5 py-4 border-b border-border/40 flex items-center justify-between">
          <h3 className="font-display font-bold text-navy flex items-center gap-2">
            <Users className="w-4 h-4" /> Active Groups
          </h3>
        </div>
        <div className="p-2">
          {forumsLoading && <p className="px-3 py-4 text-xs text-muted-foreground">Loading...</p>}
          {publicForums.map((f) => (
            <div
              key={f.id}
              className="flex items-center gap-3 p-3 hover:bg-surface rounded-xl transition-colors group cursor-pointer"
            >
              <div className="w-10 h-10 rounded-lg overflow-hidden bg-navy/5 border border-border/50 flex-shrink-0 grid place-items-center text-navy font-bold text-sm">
                {f.title.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-bold text-navy truncate group-hover:text-gold transition-colors">
                  {f.title}
                </div>
                <div className="text-xs text-muted-foreground truncate">{f.category}</div>
              </div>
              <Button
                size="sm"
                variant="outline"
                disabled={joinForum.isPending}
                onClick={() => join(f.id, f.title)}
                className="h-7 text-[10px] px-3 font-bold uppercase tracking-wider rounded-full hover:bg-navy hover:text-white transition-colors"
              >
                Join
              </Button>
            </div>
          ))}
          <Link
            to="/network"
            className="w-full text-center text-xs font-bold text-navy hover:text-gold py-3 transition-colors flex items-center justify-center gap-1"
          >
            <Lock className="w-3 h-3" /> Private groups shown in the feed tabs
          </Link>
        </div>
      </div>

      {/* Partners / Complementors */}
      <div className="bg-gradient-to-br from-navy to-[#0a1628] rounded-2xl shadow-md overflow-hidden text-white p-6 relative">
        <div className="absolute top-0 right-0 w-32 h-32 bg-gold/10 rounded-full blur-2xl -mr-10 -mt-10" />
        <Handshake className="w-8 h-8 text-gold mb-4" />
        <h3 className="font-display font-bold text-lg mb-2">Looking for Funding?</h3>
        <p className="text-sm text-white/80 leading-relaxed mb-4">
          Connect with active investors, youth funds, and incubators in our partner ecosystem.
        </p>
        <Link to="/opportunities">
          <Button className="w-full bg-gold text-navy hover:bg-gold/90 rounded-full font-bold uppercase tracking-wider text-xs">
            Browse Complementors
            <ChevronRight className="w-3.5 h-3.5 ml-1" />
          </Button>
        </Link>
      </div>
    </aside>
  );
}
