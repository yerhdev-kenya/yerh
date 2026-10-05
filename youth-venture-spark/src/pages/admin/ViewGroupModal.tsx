import { useState, useMemo } from "react";
import { useGroups, useGroupMembers } from "@/hooks/useGroups";
import { useAdminUsers } from "@/hooks/useAdmin";
import { useGroupAnalytics } from "@/hooks/useGroupAnalytics";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Trash2, Users, Search, BarChart3, BookOpen, CheckCircle, Download } from "lucide-react";
import * as XLSX from "xlsx";
import { Progress } from "@/components/shared";

export function ViewGroupModal({ group, onClose }: { group: any; onClose: () => void }) {
  const { addMember, removeMember, getGroups } = useGroups();
  const { data: allGroups } = getGroups;

  // Find all child groups recursively
  const getAllChildGroups = (
    parentId: string,
    groupsList: any[],
    visited = new Set<string>(),
  ): string[] => {
    if (visited.has(parentId)) return [];
    visited.add(parentId);

    const children = groupsList.filter((g) => g.parent_group_id === parentId);
    let allIds: string[] = [];

    for (const child of children) {
      allIds.push(child.id);
      allIds = [...allIds, ...getAllChildGroups(child.id, groupsList, visited)];
    }

    return allIds;
  };

  const groupIdsToFetch = allGroups
    ? [group.id, ...getAllChildGroups(group.id, allGroups)]
    : [group.id];

  const { data: rawMembers, isLoading: loadingMembers } = useGroupMembers(groupIdsToFetch);

  // Deduplicate members by user_id
  const uniqueMembersMap = new Map();
  if (rawMembers) {
    for (const m of rawMembers) {
      if (!uniqueMembersMap.has(m.user_id) || m.group_id === group.id) {
        uniqueMembersMap.set(m.user_id, m);
      }
    }
  }
  const members = Array.from(uniqueMembersMap.values());
  const memberUserIds = Array.from(new Set(members.map((m: any) => m.user_id)));

  const { data: allUsers, isLoading: loadingUsers } = useAdminUsers();

  const handleExportMembers = () => {
    const data = enhancedMembers.map((m: any) => ({
      "Full Name": m.full_name ?? "Unnamed",
      Email: m.email ?? "",
      "Membership Status": m.status ?? "Unknown",
      "Applied Date": m.created_at
        ? new Date(m.created_at).toLocaleString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
            hour: "numeric",
            minute: "numeric",
            hour12: true,
          })
        : "",
      "Platform Role": m.role_name ?? "User",
      "Platform Status": m.is_active ? "Active" : "Suspended",
      "Platform Joined Date": m.platform_joined_at
        ? new Date(m.platform_joined_at).toLocaleString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
            hour: "numeric",
            minute: "numeric",
            hour12: true,
          })
        : "",
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, group.name.substring(0, 31));
    XLSX.writeFile(
      wb,
      `yerh_group_members_${group.name.replace(/\s+/g, "_")}_${new Date().toISOString().slice(0, 10)}.xlsx`,
    );
  };

  const { data: analytics, isLoading: loadingAnalytics } = useGroupAnalytics(
    group.id,
    memberUserIds,
  );

  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  const enhancedMembers =
    members?.map((m: any) => ({
      ...m,
      profiles: allUsers?.find((u: any) => u.id === m.user_id) || m.profiles,
    })) || [];

  const otherUsers = allUsers?.filter((u: any) => !memberUserIds.includes(u.id)) || [];
  const filteredOtherUsers = otherUsers.filter(
    (u: any) =>
      !searchQuery ||
      u.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email?.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const handleToggleUser = (userId: string) => {
    setSelectedUsers((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId],
    );
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedUsers(filteredOtherUsers.map((u: any) => u.id));
    } else {
      setSelectedUsers([]);
    }
  };

  const handleAddSelected = async () => {
    try {
      for (const userId of selectedUsers) {
        await addMember.mutateAsync({ groupId: group.id, userId });
      }
      setSelectedUsers([]);
    } catch (err: any) {
      console.error("Error adding members:", err);
      alert("Failed to add member: " + err.message);
    }
  };

  const handleRemoveMember = async (userId: string) => {
    if (confirm("Remove this user from the group?")) {
      await removeMember.mutateAsync({ groupId: group.id, userId });
    }
  };

  return (
    <Dialog open={true} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-3xl h-[85vh] flex flex-col p-6">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Users className="size-5" />
            {group.name}
          </DialogTitle>
          <DialogDescription>
            Manage members and view progress analytics for this cohort.
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="members" className="flex-1 flex flex-col mt-4 overflow-hidden">
          <TabsList>
            <TabsTrigger value="members">Current Members ({members?.length || 0})</TabsTrigger>
            <TabsTrigger value="others">Add Others</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="members" className="flex-1 overflow-y-auto mt-4 pr-2">
            <div className="flex justify-end mb-4">
              <Button
                variant="outline"
                size="sm"
                onClick={handleExportMembers}
                className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white hover:text-white border-none"
                disabled={!enhancedMembers.length}
              >
                <Download className="w-4 h-4" /> Export Excel
              </Button>
            </div>
            {loadingMembers || loadingUsers ? (
              <div className="space-y-2">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="flex items-center gap-3 p-3 border rounded-md">
                    <Skeleton className="size-8 rounded-md" />
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-40" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                  </div>
                ))}
              </div>
            ) : members?.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground border border-dashed rounded-md">
                No members yet.
              </div>
            ) : (
              <div className="space-y-2">
                {enhancedMembers.map((m: any) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between p-3 border rounded-md"
                  >
                    <div>
                      <div className="font-medium text-navy flex items-center gap-2">
                        {m.profiles?.full_name || "Unknown User"}
                        {m.group_id !== group.id && (
                          <span className="text-[10px] bg-muted px-2 py-0.5 rounded-full uppercase tracking-wider">
                            Subgroup member
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-muted-foreground">{m.profiles?.email}</div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveMember(m.user_id)}
                      className="text-red-500 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="others" className="flex-1 overflow-y-auto mt-4 pr-2 flex flex-col">
            <div className="flex flex-col gap-4 mb-4 sticky top-0 bg-white z-10 pb-2 border-b">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <Input
                  placeholder="Search by name or email..."
                  className="pl-9"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="select-all"
                    checked={
                      selectedUsers.length === filteredOtherUsers.length &&
                      filteredOtherUsers.length > 0
                    }
                    onCheckedChange={handleSelectAll}
                  />
                  <label htmlFor="select-all" className="text-sm font-medium cursor-pointer">
                    Select All ({filteredOtherUsers.length})
                  </label>
                </div>
                <Button
                  onClick={handleAddSelected}
                  disabled={selectedUsers.length === 0 || addMember.isPending}
                  className="bg-navy hover:bg-navy/90 text-white"
                >
                  Add Selected ({selectedUsers.length})
                </Button>
              </div>
            </div>

            {loadingUsers ? (
              <div className="space-y-2">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : filteredOtherUsers.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">No users found.</div>
            ) : (
              <div className="space-y-2">
                {filteredOtherUsers.map((u: any) => (
                  <div
                    key={u.id}
                    className="flex items-center gap-3 p-3 border rounded-md hover:bg-muted/50 cursor-pointer"
                    onClick={() => handleToggleUser(u.id)}
                  >
                    <Checkbox
                      checked={selectedUsers.includes(u.id)}
                      onCheckedChange={() => handleToggleUser(u.id)}
                      onClick={(e) => e.stopPropagation()}
                    />
                    <div>
                      <div className="font-medium text-navy">{u.full_name}</div>
                      <div className="text-xs text-muted-foreground">{u.email}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="analytics" className="flex-1 overflow-y-auto mt-4 pr-2">
            {loadingAnalytics ? (
              <div className="space-y-4">
                <Skeleton className="h-24 w-full" />
                <Skeleton className="h-48 w-full" />
              </div>
            ) : analytics?.totalEnrolled === 0 ? (
              <div className="text-center py-8 text-muted-foreground border border-dashed rounded-md">
                No course enrollments found for this cohort yet.
              </div>
            ) : (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 border rounded-lg bg-surface">
                    <div className="text-sm font-medium text-muted-foreground mb-1 flex items-center gap-2">
                      <BookOpen className="size-4" /> Total Enrollments
                    </div>
                    <div className="text-2xl font-bold text-navy">{analytics?.totalEnrolled}</div>
                  </div>
                  <div className="p-4 border rounded-lg bg-emerald-50">
                    <div className="text-sm font-medium text-emerald-700 mb-1 flex items-center gap-2">
                      <CheckCircle className="size-4" /> Course Completions
                    </div>
                    <div className="text-2xl font-bold text-emerald-800">
                      {analytics?.completed}
                    </div>
                  </div>
                  <div className="p-4 border rounded-lg bg-blue-50">
                    <div className="text-sm font-medium text-blue-700 mb-1 flex items-center gap-2">
                      <BarChart3 className="size-4" /> Active Learners
                    </div>
                    <div className="text-2xl font-bold text-blue-800">{analytics?.active}</div>
                  </div>
                </div>

                <div className="border rounded-lg p-4">
                  <h4 className="font-semibold text-navy mb-4">Overall Cohort Progress</h4>
                  <Progress
                    value={
                      analytics?.totalEnrolled
                        ? (analytics.completed / analytics.totalEnrolled) * 100
                        : 0
                    }
                    className="h-3 mb-2"
                  />
                  <p className="text-sm text-muted-foreground text-right">
                    {analytics?.totalEnrolled
                      ? Math.round((analytics.completed / analytics.totalEnrolled) * 100)
                      : 0}
                    % Completion Rate
                  </p>
                </div>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
