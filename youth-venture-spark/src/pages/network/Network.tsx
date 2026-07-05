import { useState } from "react";
import { AppShell } from "@/components/yerh/AppShell";
import { Pill, SectionTitle } from "@/components/yerh/ui-bits";
import { Button } from "@/components/ui/button";
import { NETWORK_POSTS } from "@/app/mock-data";
import { Heart, MessageSquare, Send, Users, Handshake } from "lucide-react";

const GROUPS = [
  { n: "AgriTech Founders", m: 312 },
  { n: "Creative Industries", m: 240 },
  { n: "FinTech Builders", m: 186 },
  { n: "Manufacturing", m: 98 },
];

const PARTNERS = [
  { n: "Ministry of ICT", t: "Government partner" },
  { n: "KCB Foundation", t: "Funding partner" },
  { n: "Strathmore Business School", t: "Education partner" },
  { n: "GIZ", t: "Implementation partner" },
];

export default function Network() {
  const [text, setText] = useState("");
  const [posts, setPosts] = useState(NETWORK_POSTS);

  function post() {
    if (!text.trim()) return;
    setPosts([
      {
        id: crypto.randomUUID(),
        author: "You",
        role: "Founder",
        time: "now",
        body: text,
        likes: 0,
        comments: 0,
      },
      ...posts,
    ]);
    setText("");
  }

  return (
    <AppShell title="Network" subtitle="Founders, mentors and partners — share, ask, collaborate.">
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <div className="card-soft p-4">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={2}
              placeholder="Share an update, ask a question, post a collaboration request…"
              className="w-full resize-none rounded-md border border-input bg-background p-3 text-sm"
            />
            <div className="mt-2 flex items-center justify-between">
              <div className="flex gap-1.5">
                <Pill>Update</Pill>
                <Pill tone="gold">Looking for co-founder</Pill>
                <Pill>Hiring</Pill>
              </div>
              <Button onClick={post} className="bg-navy text-navy-foreground hover:bg-navy/90">
                <Send className="size-4" /> Post
              </Button>
            </div>
          </div>

          {posts.map((p) => (
            <div key={p.id} className="card-soft p-5">
              <div className="flex items-center gap-3">
                <div className="grid size-10 place-items-center rounded-full bg-navy font-bold text-navy-foreground">
                  {p.author.charAt(0)}
                </div>
                <div>
                  <div className="text-sm font-semibold text-navy">{p.author}</div>
                  <div className="text-xs text-muted-foreground">
                    {p.role} · {p.time}
                  </div>
                </div>
              </div>
              <p className="mt-3 text-sm text-foreground">{p.body}</p>
              <div className="mt-4 flex items-center gap-4 text-xs text-muted-foreground">
                <button className="inline-flex items-center gap-1 hover:text-navy">
                  <Heart className="size-4" /> {p.likes}
                </button>
                <button className="inline-flex items-center gap-1 hover:text-navy">
                  <MessageSquare className="size-4" /> {p.comments}
                </button>
              </div>
            </div>
          ))}
        </div>

        <aside className="space-y-6">
          <div>
            <SectionTitle title="Discussion groups" />
            <div className="card-soft divide-y divide-border">
              {GROUPS.map((g) => (
                <div key={g.n} className="flex items-center justify-between p-4">
                  <div>
                    <div className="text-sm font-semibold text-navy">{g.n}</div>
                    <div className="text-xs text-muted-foreground inline-flex items-center gap-1">
                      <Users className="size-3" /> {g.m} members
                    </div>
                  </div>
                  <Button size="sm" variant="outline">
                    Join
                  </Button>
                </div>
              ))}
            </div>
          </div>

          <div>
            <SectionTitle title="Partner directory" />
            <div className="card-soft divide-y divide-border">
              {PARTNERS.map((p) => (
                <div key={p.n} className="flex items-center gap-3 p-4">
                  <div className="grid size-9 place-items-center rounded-md bg-accent text-navy">
                    <Handshake className="size-4" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-navy">{p.n}</div>
                    <div className="text-xs text-muted-foreground">{p.t}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </AppShell>
  );
}
