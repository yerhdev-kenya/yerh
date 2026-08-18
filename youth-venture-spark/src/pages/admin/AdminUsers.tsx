import { useMemo, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Pill } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAdminUsers, useRoles, useSetUserRole, useSetUserStatus } from "@/hooks/useAdmin";
import { Search, Ban, CheckCircle } from "lucide-react";
import { toast } from "sonner";

export default function AdminUsers() {
  const { data: users = [], isLoading } = useAdminUsers();
  const { data: roles = [] } = useRoles();
  const setRole = useSetUserRole();
  const setStatus = useSetUserStatus();
  const [tab, setTab] = useState("All");
  const [q, setQ] = useState("");

  const tabs = useMemo(
    () => [
      "All",
      ...Array.from(new Set(users.map((u) => u.role_name).filter((n): n is string => !!n))),
    ],
    [users],
  );

  const rows = users.filter(
    (u) =>
      (tab === "All" || u.role_name === tab) &&
      ((u.full_name ?? "") + (u.email ?? "")).toLowerCase().includes(q.toLowerCase()),
  );

  const handleRoleChange = (userId: string, roleIdStr: string) => {
    setRole.mutate(
      { userId, roleId: Number(roleIdStr) },
      { onSuccess: () => toast.success("Role updated"), onError: (e) => toast.error(e.message) },
    );
  };

  const handleToggleStatus = (userId: string, active: boolean) => {
    setStatus.mutate(
      { userId, active },
      {
        onSuccess: () => toast.success(active ? "User re-activated" : "User suspended"),
        onError: (e) => toast.error(e.message),
      },
    );
  };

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
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-4 py-3 text-left">User</th>
                <th className="px-4 py-3 text-left">Role</th>
                <th className="px-4 py-3 text-left">Email confirmed</th>
                <th className="px-4 py-3 text-left">Joined</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8">
                    <Skeleton className="h-32 w-full" />
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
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
                        disabled={setRole.isPending}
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
                    <td className="px-4 py-3 text-right">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleToggleStatus(u.id, false)}
                        disabled={setStatus.isPending}
                        title="Suspend account"
                      >
                        <Ban className="size-4 text-rose-500" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleToggleStatus(u.id, true)}
                        disabled={setStatus.isPending}
                        title="Re-activate account"
                      >
                        <CheckCircle className="size-4 text-emerald-600" />
                      </Button>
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
