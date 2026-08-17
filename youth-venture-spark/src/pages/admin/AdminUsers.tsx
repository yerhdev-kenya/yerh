import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { AppShell } from "@/components/yerh/AppShell";
import { Pill } from "@/components/yerh/ui-bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/lib/client";
import { Search } from "lucide-react";

interface AdminUserRow {
  id: string;
  email: string | null;
  full_name: string | null;
  role_id: number | null;
  role_name: string | null;
  email_confirmed_at: string | null;
  created_at: string;
}

interface RoleOption {
  id: number;
  name: string;
}

export default function AdminUsers() {
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [roles, setRoles] = useState<RoleOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [tab, setTab] = useState("All");
  const [q, setQ] = useState("");

  useEffect(() => {
    let active = true;
    (async () => {
      const [{ data: userRows, error: usersError }, { data: roleRows, error: rolesError }] = await Promise.all([
        supabase.rpc("admin_list_users"),
        supabase.from("roles").select("id, name").order("name").returns<RoleOption[]>(),
      ]);
      if (!active) return;
      if (usersError) toast.error(usersError.message);
      if (rolesError) toast.error(rolesError.message);
      setUsers((userRows as AdminUserRow[] | null) ?? []);
      setRoles(roleRows ?? []);
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, []);

  const tabs = useMemo(
    () => ["All", ...Array.from(new Set(users.map((u) => u.role_name).filter((n): n is string => !!n)))],
    [users],
  );

  const rows = users.filter(
    (u) =>
      (tab === "All" || u.role_name === tab) &&
      ((u.full_name ?? "") + (u.email ?? "")).toLowerCase().includes(q.toLowerCase()),
  );

  async function handleRoleChange(userId: string, roleIdStr: string) {
    const newRoleId = Number(roleIdStr);
    const previous = users;
    setUpdatingId(userId);
    setUsers((rowsState) =>
      rowsState.map((u) =>
        u.id === userId
          ? { ...u, role_id: newRoleId, role_name: roles.find((r) => r.id === newRoleId)?.name ?? u.role_name }
          : u,
      ),
    );

    const { error } = await supabase.rpc("admin_set_user_role", {
      target_user_id: userId,
      new_role_id: newRoleId,
    });

    if (error) {
      setUsers(previous);
      toast.error(error.message);
    } else {
      toast.success("Role updated");
    }
    setUpdatingId(null);
  }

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
          <div className="flex flex-wrap gap-1.5">
            {tabs.map((t) => (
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
                <th className="px-4 py-3 text-left">Email confirmed</th>
                <th className="px-4 py-3 text-left">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">
                    Loading users…
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">
                    No users found.
                  </td>
                </tr>
              ) : (
                rows.map((u) => (
                  <tr key={u.id} className="hover:bg-muted/30">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="grid size-9 place-items-center rounded-full bg-navy text-sm font-bold text-navy-foreground">
                          {(u.full_name ?? "?").charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-medium text-navy">{u.full_name ?? "Unnamed"}</div>
                          <div className="text-xs text-muted-foreground">{u.email ?? "—"}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Select
                        value={u.role_id != null ? String(u.role_id) : undefined}
                        disabled={updatingId === u.id}
                        onValueChange={(v) => handleRoleChange(u.id, v)}
                      >
                        <SelectTrigger className="h-8 w-48">
                          <SelectValue placeholder="No role" />
                        </SelectTrigger>
                        <SelectContent>
                          {roles.map((r) => (
                            <SelectItem key={r.id} value={String(r.id)}>
                              {r.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </td>
                    <td className="px-4 py-3">
                      <Pill tone={u.email_confirmed_at ? "success" : "warning"}>
                        {u.email_confirmed_at ? "Confirmed" : "Pending"}
                      </Pill>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {new Date(u.created_at).toLocaleDateString("en-US", {
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}
