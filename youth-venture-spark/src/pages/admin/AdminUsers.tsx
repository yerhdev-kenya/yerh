import { useMemo, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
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
import { Search, Ban, CheckCircle, Download } from "lucide-react";
import { toast } from "sonner";
import * as XLSX from "xlsx";
import { EmailRequestsView } from "./EmailRequestsView";

export default function AdminUsers() {
  const { data: users = [], isLoading } = useAdminUsers();
  const { data: roles = [] } = useRoles();
  const setRole = useSetUserRole();
  const setStatus = useSetUserStatus();
  const [tab, setTab] = useState("All");
  const [q, setQ] = useState("");
  const [selectedUser, setSelectedUser] = useState<typeof users[0] | null>(null);

const tabs = useMemo(
    () => [
      "All",
      ...Array.from(new Set(users.map((u) => u.role_name).filter((n): n is string => !!n))),
      "Email Requests"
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

  const handleExportConsent = () => {
    const data = rows.map((u) => (
                  <tr key={u.id} className={`hover:bg-muted/30 transition-colors ${u.is_active === false ? "opacity-60" : ""}`}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="grid size-9 place-items-center rounded-full bg-navy text-sm font-bold text-navy-foreground">
                          {(u.full_name ?? "?").charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className={`font-medium ${u.is_active === false ? "line-through text-muted-foreground" : "text-navy"}`}>{u.full_name ?? "Unnamed"}</div>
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
                        <SelectTrigger className="h-8 w-40">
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
                      <Pill tone={u.is_active === false ? "danger" : "success"}>
                        {u.is_active === false ? "Suspended" : "Active"}
                      </Pill>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button size="sm" variant="outline" className="border-navy text-navy font-bold tracking-wide uppercase text-xs" onClick={() => setSelectedUser(u)}>
                        Manage
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>}
      </div>

      <Dialog open={!!selectedUser} onOpenChange={(open) => !open && setSelectedUser(null)}>
        <DialogContent className="rounded-none border-2 border-navy">
          <DialogHeader>
            <DialogTitle className="text-navy font-display uppercase tracking-wider font-bold">
              Manage User
            </DialogTitle>
            <DialogDescription>
              Detailed information and actions for {selectedUser?.full_name}.
            </DialogDescription>
          </DialogHeader>
          {selectedUser && (
            <div className="space-y-6 py-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground block mb-1">Email Confirmed</span>
                  <Pill tone={selectedUser.email_confirmed_at ? "success" : "warning"}>
                    {selectedUser.email_confirmed_at ? "Yes" : "Pending"}
                  </Pill>
                </div>
                <div>
                  <span className="text-muted-foreground block mb-1">Joined</span>
                  <span className="font-medium text-navy">
                    {new Date(selectedUser.created_at).toLocaleDateString("en-US", { month: "short", year: "numeric" })}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground block mb-1">Data Consent</span>
                  <span className="font-medium text-navy">
                    {selectedUser.data_consent ? `Given (${new Date(selectedUser.data_consent_at).toLocaleDateString()})` : "No"}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground block mb-1">Story Consent</span>
                  <span className="font-medium text-navy">
                    {selectedUser.story_consent ? `Given (${new Date(selectedUser.story_consent_at).toLocaleDateString()})` : "No"}
                  </span>
                </div>
              </div>

              <div className="pt-4 border-t border-border flex justify-between items-center">
                <span className="font-semibold text-navy">Account Status</span>
                {selectedUser.is_active === false ? (
                  <Button 
                    variant="outline" 
                    className="border-emerald-600 text-emerald-600 hover:bg-emerald-50 rounded-none uppercase font-bold text-xs tracking-wide"
                    onClick={() => { handleToggleStatus(selectedUser.id, true); setSelectedUser({...selectedUser, is_active: true}); }}
                  >
                    Re-activate
                  </Button>
                ) : (
                  <Button 
                    variant="outline" 
                    className="border-red-600 text-red-600 hover:bg-red-50 rounded-none uppercase font-bold text-xs tracking-wide"
                    onClick={() => { handleToggleStatus(selectedUser.id, false); setSelectedUser({...selectedUser, is_active: false}); }}
                  >
                    Suspend
                  </Button>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
