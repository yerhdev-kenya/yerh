import { useEffect, useMemo, useState } from "react";

import { useGroups } from "@/hooks/useGroups";

function ManageGroupsModal({ user, onClose }: { user: any; onClose: () => void }) {
  const { getGroups, getUserGroups, addMember, removeMember } = useGroups();
  const { data: allGroups } = getGroups;
  const { data: userGroups, isLoading } = getUserGroups(user.id);
  const userGroupIds = new Set(
    userGroups?.filter((g: any) => g.status === "active").map((g: any) => g.group_id) ?? [],
  );

  const toggleGroup = async (groupId: string, isMember: boolean) => {
    if (isMember) {
      await removeMember.mutateAsync({ groupId, userId: user.id });
    } else {
      await addMember.mutateAsync({ groupId, userId: user.id });
    }
  };

  return (
    <Dialog open={true} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Manage Groups for {user.full_name}</DialogTitle>
          <DialogDescription>
            Assign or remove this user from specific groups and cohorts.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4 space-y-4">
          {isLoading ? (
            <Skeleton className="h-32 w-full" />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {allGroups?.map((g: any) => {
                const isMember = userGroupIds.has(g.id);
                return (
                  <div
                    key={g.id}
                    className="flex items-center justify-between border p-3 rounded-md"
                  >
                    <div>
                      <div className="font-bold text-sm text-navy">{g.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {g.group_categories?.name || "Uncategorized"}
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant={isMember ? "destructive" : "outline"}
                      onClick={() => toggleGroup(g.id, isMember)}
                      disabled={addMember.isPending || removeMember.isPending}
                    >
                      {isMember ? "Remove" : "Add"}
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

import { AppShell } from "@/components/layout/AppShell";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AdminGroupsTab } from "./AdminGroupsTab";
import { AdminGroupCategoriesTab } from "./AdminGroupCategoriesTab";
import { AdminApprovalsTab } from "./AdminApprovalsTab";
import { ErrorBoundary } from "@/components/ErrorBoundary";

// Original imports and code
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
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
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";
import * as XLSX from "xlsx";
import { EmailRequestsView } from "./EmailRequestsView";

const USERS_PAGE_SIZE = 50;

const GENDER_LABELS: Record<string, string> = {
  male: "Male",
  female: "Female",
  other: "Other",
  prefer_not_to_say: "Prefer not to say",
};

function formatGender(gender: string | null | undefined): string {
  const key = (gender ?? "").trim().toLowerCase();
  if (!key) return "Not stated";
  return GENDER_LABELS[key] ?? gender!;
}

function AdminUsersList() {
  const { data: users = [], isLoading } = useAdminUsers();
  const { data: roles = [] } = useRoles();
  const setRole = useSetUserRole();
  const setStatus = useSetUserStatus();
  const [tab, setTab] = useState("All");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [selectedUser, setSelectedUser] = useState<(typeof users)[0] | null>(null);
  const [managingGroupsUser, setManagingGroupsUser] = useState<any>(null);

  useEffect(() => {
    setPage(1);
  }, [q, tab]);

  const tabs = useMemo(
    () => [
      "All",
      ...Array.from(new Set(users.map((u) => u.role_name).filter((n): n is string => !!n))),
      "Email Requests",
    ],
    [users],
  );

  const rows = users.filter(
    (u) =>
      (tab === "All" || u.role_name === tab) &&
      ((u.full_name ?? "") + " " + (u.email ?? "")).toLowerCase().includes(q.toLowerCase()),
  );

  const totalPages = Math.max(1, Math.ceil(rows.length / USERS_PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginatedRows = useMemo(
    () => rows.slice((currentPage - 1) * USERS_PAGE_SIZE, currentPage * USERS_PAGE_SIZE),
    [rows, currentPage],
  );

  const handleRoleChange = (userId: string, roleIdStr: string) => {
    setRole.mutate(
      { userId, roleId: Number(roleIdStr) },
      { onSuccess: () => toast.success("Role updated"), onError: (e) => toast.error(e.message) },
    );
  };

  const handleExportConsent = () => {
    const data = rows.map((u) => ({
      Name: u.full_name ?? "Unnamed",
      Email: u.email ?? "",
      Role: u.role_name ?? "",
      "Data consent": u.data_consent ? "Yes" : "No",
      "Data consent given at": u.data_consent_at ?? "",
      "Story consent": u.story_consent ? "Yes" : "No",
      "Story consent given at": u.story_consent_at ?? "",
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Consent");
    XLSX.writeFile(wb, `yerh_user_consent_${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  const handleExportUsers = () => {
    const data = rows.map((u) => ({
      "Full Name": u.full_name ?? "Unnamed",
      Email: u.email ?? "",
      Gender: formatGender(u.gender),
      Role: u.role_name ?? "User",
      Status: u.is_active ? "Active" : "Suspended",
      "Email Confirmed": u.email_confirmed_at ? "Yes" : "No",
      "Groups Count": (u as any).group_members?.length || 0,
      "Joined Date": u.created_at
        ? new Date(u.created_at).toLocaleString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
            hour: "numeric",
            minute: "numeric",
            hour12: true,
          })
        : "",
      "Last Access": u.last_sign_in_at
        ? new Date(u.last_sign_in_at).toLocaleString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
            hour: "numeric",
            minute: "numeric",
            hour12: true,
          })
        : "Never",
      "Data Consent": u.data_consent ? "Yes" : "No",
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(
      wb,
      ws,
      tab === "All" ? "All Users" : `${tab} Users`.substring(0, 31),
    );
    XLSX.writeFile(
      wb,
      `yerh_users_${tab.replace(/\s+/g, "_")}_${new Date().toISOString().slice(0, 10)}.xlsx`,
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
    <>
      <div className="card-soft p-3">
        <div className="flex flex-wrap items-center gap-3 border-b border-border p-3">
          <div className="relative flex-1 min-w-60">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search users..."
              className="pl-9"
            />
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportUsers}
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white hover:text-white border-none"
          >
            <Download className="w-4 h-4" /> Export Excel
          </Button>
          <div className="flex flex-wrap gap-1.5">
            {tabs.map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`rounded-full border px-3 py-1 text-xs transition ${tab === t ? (t === "Email Requests" ? "bg-red-500 text-white border-red-500" : "bg-navy text-white border-navy") : "bg-white text-navy hover:bg-muted"}`}
              >
                {t === "Email Requests" ? "Email Change Requests" : t}
              </button>
            ))}
          </div>
          {tab !== "Email Requests" && (
            <Button
              size="sm"
              variant="outline"
              onClick={handleExportConsent}
              disabled={!rows.length}
            >
              <Download className="size-4" /> Export consent
            </Button>
          )}
        </div>
        {tab === "Email Requests" ? (
          <EmailRequestsView />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3 text-left">User</th>
                    <th className="px-4 py-3 text-left">Role</th>
                    <th className="px-4 py-3 text-left">Email confirmed</th>
                    <th className="px-4 py-3 text-left">Consent</th>
                    <th className="px-4 py-3 text-left">Groups</th>
                    <th className="px-4 py-3 text-left">Joined</th>
                    <th className="px-4 py-3"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {isLoading ? (
                    <tr>
                      <td colSpan={4} className="px-4 py-8">
                        <Skeleton className="h-32 w-full" />
                      </td>
                    </tr>
                  ) : rows.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">
                        No users found.
                      </td>
                    </tr>
                  ) : (
                    paginatedRows.map((u) => (
                      <tr
                        key={u.id}
                        className={`hover:bg-muted/30 transition-colors border-b border-border/50 ${selectedUser?.id === u.id ? "bg-muted/50" : ""}`}
                      >
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3">
                            <div
                              className={`grid size-9 place-items-center rounded-full text-sm font-bold shadow-sm ${u.is_active === false ? "bg-red-100 text-red-700" : "bg-navy text-white"}`}
                            >
                              {(u.full_name ?? "?").charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <div
                                className={`font-medium ${u.is_active === false ? "text-muted-foreground line-through" : "text-foreground"}`}
                              >
                                {u.full_name ?? "Unnamed"}
                              </div>
                              <div className="text-xs text-muted-foreground">{u.email ?? ""}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <Select
                            value={u.role_id != null ? String(u.role_id) : undefined}
                            disabled={setRole.isPending}
                            onValueChange={(v) => handleRoleChange(u.id, v)}
                          >
                            <SelectTrigger className="h-8 w-44 bg-white">
                              <SelectValue placeholder="No role" />
                            </SelectTrigger>
                            <SelectContent>
                              {roles.map((r) => (
                                <SelectItem key={r.id} value={String(r.id)}>
                                  {r.name.replace(/_/g, " ")}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </td>
                        <td className="px-4 py-4">
                          {u.is_active === false ? (
                            <div className="flex items-center gap-1.5 text-xs font-bold text-red-600 bg-red-50 px-2.5 py-1 rounded-full w-fit border border-red-200">
                              <Ban className="size-3" /> Suspended
                            </div>
                          ) : (
                            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full w-fit border border-emerald-200">
                              <CheckCircle className="size-3" /> Active
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-4">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setManagingGroupsUser(u)}
                          >
                            Manage Groups
                          </Button>
                        </td>
                        <td className="px-4 py-4 text-right">
                          <div className="flex items-center justify-end gap-3">
                            {u.is_active === false && (
                              <div className="text-red-500 animate-pulse" title="Account Suspended">
                                <Ban className="size-5" />
                              </div>
                            )}
                            <Button
                              size="sm"
                              variant="outline"
                              className="border-navy/20 text-navy font-bold tracking-wide hover:bg-navy hover:text-white transition-colors uppercase text-xs"
                              onClick={() => setSelectedUser(u)}
                            >
                              View
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            {rows.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-3 text-xs text-muted-foreground">
                <span>
                  Showing {(currentPage - 1) * USERS_PAGE_SIZE + 1}–
                  {Math.min(currentPage * USERS_PAGE_SIZE, rows.length)} of {rows.length} users
                </span>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage <= 1}
                  >
                    Previous
                  </Button>
                  <span className="font-medium text-foreground">
                    Page {currentPage} of {totalPages}
                  </span>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage >= totalPages}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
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
                    {new Date(selectedUser.created_at).toLocaleString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                      hour: "numeric",
                      minute: "numeric",
                      hour12: true,
                    })}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground block mb-1">Gender</span>
                  <span className="font-medium text-navy">{formatGender(selectedUser.gender)}</span>
                </div>
                <div>
                  <span className="text-muted-foreground block mb-1">Last Access</span>
                  {selectedUser.last_sign_in_at ? (
                    <div>
                      <span className="font-medium text-navy block">
                        {new Date(selectedUser.last_sign_in_at).toLocaleString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                          hour: "numeric",
                          minute: "numeric",
                          hour12: true,
                        })}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {formatDistanceToNow(new Date(selectedUser.last_sign_in_at), {
                          addSuffix: true,
                        })}
                      </span>
                    </div>
                  ) : (
                    <span className="font-medium text-muted-foreground">Never</span>
                  )}
                </div>
                <div>
                  <span className="text-muted-foreground block mb-1">Data Consent</span>
                  <span className="font-medium text-navy">
                    {selectedUser.data_consent
                      ? selectedUser.data_consent_at
                        ? `Given (${new Date(selectedUser.data_consent_at).toLocaleDateString()})`
                        : "Yes"
                      : "No"}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground block mb-1">Story Consent</span>
                  <span className="font-medium text-navy">
                    {selectedUser.story_consent
                      ? selectedUser.story_consent_at
                        ? `Given (${new Date(selectedUser.story_consent_at).toLocaleDateString()})`
                        : "Yes"
                      : "No"}
                  </span>
                </div>
              </div>

              <div className="pt-4 border-t border-border flex justify-between items-center">
                <span className="font-semibold text-navy">Account Status</span>
                {selectedUser.is_active === false ? (
                  <Button
                    variant="outline"
                    className="border-emerald-600 text-emerald-600 hover:bg-emerald-50 rounded-none uppercase font-bold text-xs tracking-wide"
                    onClick={() => {
                      handleToggleStatus(selectedUser.id, true);
                      setSelectedUser({ ...selectedUser, is_active: true });
                    }}
                  >
                    Re-activate
                  </Button>
                ) : (
                  <Button
                    variant="outline"
                    className="border-red-600 text-red-600 hover:bg-red-50 rounded-none uppercase font-bold text-xs tracking-wide"
                    onClick={() => {
                      handleToggleStatus(selectedUser.id, false);
                      setSelectedUser({ ...selectedUser, is_active: false });
                    }}
                  >
                    Suspend
                  </Button>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

export default function AdminUsers() {
  const { getPendingApprovals } = useGroups();
  const { data: pending } = getPendingApprovals;
  const pendingCount = pending?.length || 0;

  return (
    <AppShell title="USERS" subtitle="Manage entrepreneurs, mentors and partners.">
      <Tabs defaultValue="users" className="space-y-4">
        <TabsList>
          <TabsTrigger value="users">All Users</TabsTrigger>
          <TabsTrigger value="categories">Categories</TabsTrigger>
          <TabsTrigger value="groups">Groups</TabsTrigger>
          <TabsTrigger value="approvals" className="relative">
            Pending Approvals
            {pendingCount > 0 && (
              <span className="absolute -top-1 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white">
                {pendingCount}
              </span>
            )}
          </TabsTrigger>
        </TabsList>
        <TabsContent value="users">
          <AdminUsersList />
        </TabsContent>
        <TabsContent value="categories">
          <AdminGroupCategoriesTab />
        </TabsContent>
        <TabsContent value="groups">
          <AdminGroupsTab />
        </TabsContent>
        <TabsContent value="approvals">
          <ErrorBoundary>
            <AdminApprovalsTab />
          </ErrorBoundary>
        </TabsContent>
      </Tabs>
    </AppShell>
  );
}
