import { useState, useMemo } from "react";
import { useGroups, useGroupMembers } from "@/hooks/useGroups";
import { useAdminUsers } from "@/hooks/useAdmin";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Trash2, Users, Search } from "lucide-react";

export function ViewGroupModal({ group, onClose }: { group: any, onClose: () => void }) {
  const { addMember, removeMember, getGroups } = useGroups();
  const { data: allGroups } = getGroups;
    // Find all child groups recursively
  const getAllChildGroups = (parentId: string, groupsList: any[], visited = new Set<string>()): string[] => {
    if (visited.has(parentId)) return [];
    visited.add(parentId);
    
    const children = groupsList.filter((g) => g.parent_group_id === parentId && !visited.has(g.id)).map(g => g.id);
    let allChildren = [...children];
    
    for (const childId of children) {
      allChildren = [...allChildren, ...getAllChildGroups(childId, groupsList, visited)];
    }
    return allChildren;
  };

  const groupIdsToFetch = allGroups ? [group.id, ...getAllChildGroups(group.id, allGroups)] : [group.id];

  const { data: rawMembers, isLoading: loadingMembers } = useGroupMembers(groupIdsToFetch);

  // Deduplicate members by user_id, but if they belong to both parent and child, we can just show them once (prioritizing the exact group)
  const uniqueMembersMap = new Map();
  if (rawMembers) {
    for (const m of rawMembers) {
      if (!uniqueMembersMap.has(m.user_id) || m.group_id === group.id) {
        uniqueMembersMap.set(m.user_id, m);
      }
    }
  }
  const members = Array.from(uniqueMembersMap.values());
  const { data: allUsers, isLoading: loadingUsers } = useAdminUsers();

  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  // Filter out users who are already in the group
  const memberUserIds = new Set(members?.map((m: any) => m.user_id) || []);
  
  // Enhance members with profile data from allUsers
  const enhancedMembers = members?.map((m: any) => ({
    ...m,
    profiles: allUsers?.find((u: any) => u.id === m.user_id) || m.profiles
  })) || [];
  const otherUsers = allUsers?.filter((u: any) => !memberUserIds.has(u.id)) || [];
  const filteredOtherUsers = otherUsers.filter((u: any) => 
    !searchQuery || 
    u.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
    u.email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      // Add all currently filtered users to the selection (keeping existing selections)
      const newSelections = new Set([...selectedUsers, ...filteredOtherUsers.map((u: any) => u.id)]);
      setSelectedUsers(Array.from(newSelections));
    } else {
      // Remove all currently filtered users from the selection
      const filteredIds = new Set(filteredOtherUsers.map((u: any) => u.id));
      setSelectedUsers(selectedUsers.filter(id => !filteredIds.has(id)));
    }
  };

  const handleSelectUser = (id: string, checked: boolean) => {
    if (checked) {
      setSelectedUsers((prev) => [...prev, id]);
    } else {
      setSelectedUsers((prev) => prev.filter((userId) => userId !== id));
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
      <DialogContent className="max-w-4xl max-h-[85vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Users className="size-5" />
            {group.name}
          </DialogTitle>
          <DialogDescription>Manage members for this specific group.</DialogDescription>
        </DialogHeader>
        
        <Tabs defaultValue="members" className="flex-1 flex flex-col mt-4 overflow-hidden">
          <TabsList>
            <TabsTrigger value="members">Current Members ({members?.length || 0})</TabsTrigger>
            <TabsTrigger value="others">Add Others</TabsTrigger>
          </TabsList>

          <TabsContent value="members" className="flex-1 overflow-y-auto mt-4 pr-2">
            {loadingMembers ? <div className="space-y-2">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="flex items-center gap-3 p-3 border rounded-md">
                    <Skeleton className="size-8 rounded-md" />
                    <div className="space-y-2 flex-1">
                      <Skeleton className="h-4 w-[150px]" />
                      <Skeleton className="h-3 w-[100px]" />
                    </div>
                  </div>
                ))}
              </div> : members?.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground border border-dashed rounded-md">No members yet.</div>
            ) : (
              <div className="space-y-2">
                {enhancedMembers.map((m: any) => (
                  <div key={m.id} className="flex items-center justify-between p-3 border rounded-md">
                    <div>
                      <div className="font-medium text-navy flex items-center gap-2">
                        {m.profiles?.full_name || "Unknown User"}
                        {m.group_id !== group.id && (
                          <Badge variant="outline" className="text-[10px] bg-muted/30 text-navy border-navy/20">
                            {allGroups?.find((g:any) => g.id === m.group_id)?.name}
                          </Badge>
                        )}
                      </div>
                      <div className="text-xs text-muted-foreground">{m.profiles?.email}</div>
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => handleRemoveMember(m.user_id)} className="text-red-500 hover:text-red-700 hover:bg-red-50">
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
                  placeholder="Search users by name or email..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <Checkbox 
                    id="select-all" 
                    checked={filteredOtherUsers.length > 0 && filteredOtherUsers.every((u:any) => selectedUsers.includes(u.id))} 
                    onCheckedChange={(c) => handleSelectAll(c as boolean)} 
                  />
                  <label htmlFor="select-all" className="text-sm font-medium">Select All {searchQuery && "Filtered"}</label>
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
            
            {loadingUsers ? <div className="space-y-2">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="flex items-center gap-3 p-3 border rounded-md">
                    <Skeleton className="size-8 rounded-md" />
                    <div className="space-y-2 flex-1">
                      <Skeleton className="h-4 w-[150px]" />
                      <Skeleton className="h-3 w-[100px]" />
                    </div>
                  </div>
                ))}
              </div> : (
              <div className="space-y-2">
                {filteredOtherUsers.map((u: any) => (
                  <div key={u.id} className="flex items-center gap-3 p-3 border rounded-md hover:bg-muted/30">
                    <Checkbox 
                      id={`user-${u.id}`} 
                      checked={selectedUsers.includes(u.id)}
                      onCheckedChange={(c) => handleSelectUser(u.id, c as boolean)}
                    />
                    <label htmlFor={`user-${u.id}`} className="flex-1 cursor-pointer">
                      <div className="font-medium text-navy">{u.full_name || "Unknown User"}</div>
                      <div className="text-xs text-muted-foreground">{u.email}</div>
                    </label>
                  </div>
                ))}
                {filteredOtherUsers.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">All users are already in this group.</div>
                )}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
