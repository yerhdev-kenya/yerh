import { useEffect, useState } from "react";
import { useForums } from "@/hooks/useNetworking";
import { ForumFeed } from "@/components/network/ForumFeed";
import { supabase } from "@/lib/client";

export function GeneralDiscussion() {
  const { data: forums, isLoading } = useForums();
  const [generalForumId, setGeneralForumId] = useState<string | null>(null);

  useEffect(() => {
    const general = forums?.find(
      (f) => f.category === "general" || f.title.toLowerCase().includes("general"),
    );

    if (general) {
      setGeneralForumId(general.id);
    } else {
      const deterministicForumId = "00000000-0000-0000-0000-000000000001"; // deterministic UUID
      setGeneralForumId(deterministicForumId);

      const init = async () => {
        await supabase.from("forums").upsert(
          {
            id: deterministicForumId,
            title: "General Discussion",
            category: "general",
            description: "A place for open discussion.",
            is_private: false,
          } as any,
          { onConflict: "id" },
        );
      };
      init();
    }
  }, [forums]);

  if (isLoading || !generalForumId) {
    return <div className="py-8 text-center text-sm text-muted-foreground">Loading feed...</div>;
  }

  return (
    <div className="max-w-2xl mx-auto py-6">
      <div className="mb-8">
        <h2 className="font-display text-2xl font-bold text-navy">General Discussion</h2>
        <p className="text-muted-foreground text-sm mt-1">
          Share your thoughts, ask questions, and connect with other founders.
        </p>
      </div>
      <ForumFeed
        forumId={generalForumId}
        placeholder="What's on your mind? Share an update or ask a question to the community..."
      />
    </div>
  );
}
