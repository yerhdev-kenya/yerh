import { useState } from "react";
import { AppShell } from "@/components/yerh/AppShell";
import { Pill } from "@/components/yerh/ui-bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, MoreHorizontal } from "lucide-react";

const USERS = [
  {
    name: "Achieng O.",
    email: "achieng@mavuno.co",
    role: "Entrepreneur",
    status: "Active",
    joined: "Apr 2024",
  },
  {
    name: "Dr. Wanjiku Kamau",
    email: "wanjiku@greentech.africa",
    role: "Mentor",
    status: "Active",
    joined: "Jan 2024",
  },
  {
    name: "Brian Kiplagat",
    email: "brian@pesalabs.io",
    role: "Entrepreneur",
    status: "Active",
    joined: "Feb 2024",
  },
  {
    name: "KCB Foundation",
    email: "partners@kcbf.org",
    role: "Partner",
    status: "Active",
    joined: "Mar 2023",
  },
  {
    name: "Sarah Lemayian",
    email: "sarah@pesalabs.io",
    role: "Mentor",
    status: "Pending",
    joined: "Jun 2026",
  },
  {
    name: "James Mutuku",
    email: "james@m-eng.io",
    role: "Mentor",
    status: "Active",
    joined: "Sep 2024",
  },
  {
    name: "Faith N.",
    email: "faith@mwendo.bike",
    role: "Entrepreneur",
    status: "Active",
    joined: "Oct 2024",
  },
];

const TABS = ["All", "Entrepreneur", "Mentor", "Partner"] as const;

export default function AdminUsers() {
  const [tab, setTab] = useState<(typeof TABS)[number]>("All");
  const [q, setQ] = useState("");
  const rows = USERS.filter(
    (u) =>
      (tab === "All" || u.role === tab) &&
      (u.name + u.email).toLowerCase().includes(q.toLowerCase()),
  );

  return (
    <AppShell title="Admin · Users" subtitle="Manage entrepreneurs, mentors and partners.">
      <div className="card-soft p-3">
        <div className="flex flex-wrap items-center gap-3 border-b border-border p-3">
          <div className="relative flex-1 min-w-60">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search users…"
              className="pl-9"
            />
          </div>
          <div className="flex gap-1.5">
            {TABS.map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`rounded-full border px-3 py-1 text-xs transition ${tab === t ? "border-gold bg-gold/15 text-navy" : "border-border text-muted-foreground hover:border-navy/30"}`}
              >
                {t}
              </button>
            ))}
          </div>
          <Button size="sm" className="bg-navy text-navy-foreground hover:bg-navy/90">
            Invite user
          </Button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-4 py-3 text-left">User</th>
                <th className="px-4 py-3 text-left">Role</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-left">Joined</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((u) => (
                <tr key={u.email} className="hover:bg-muted/30">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="grid size-9 place-items-center rounded-full bg-navy text-sm font-bold text-navy-foreground">
                        {u.name.charAt(0)}
                      </div>
                      <div>
                        <div className="font-medium text-navy">{u.name}</div>
                        <div className="text-xs text-muted-foreground">{u.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-navy">{u.role}</td>
                  <td className="px-4 py-3">
                    <Pill tone={u.status === "Active" ? "success" : "warning"}>{u.status}</Pill>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{u.joined}</td>
                  <td className="px-4 py-3 text-right">
                    <button className="text-muted-foreground hover:text-navy">
                      <MoreHorizontal className="size-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}
