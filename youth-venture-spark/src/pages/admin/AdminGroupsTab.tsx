import { toast } from "sonner";

import { useState } from "react";
import { useGroups } from "@/hooks/useGroups";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Checkbox } from "@/components/ui/checkbox";
import { ViewGroupModal } from "./ViewGroupModal";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { ArrowUpRight } from "lucide-react";
import { Trash2, Loader2, Pencil, Search } from "lucide-react";

export function AdminGroupsTab() {
  const { getGroups, getCategories, createGroup, updateGroup, deleteGroup } = useGroups();
  const { data: groups, isLoading } = getGroups;
  const { data: categories } = getCategories;
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newGroup, setNewGroup] = useState({
    name: "",
    category_id: "",
    parent_group_id: "",
    description: "",
    is_open_for_applications: false,
    email_domain_rule: "",
    require_email_domain: false,
    whatsapp_link: "",
  });
  const [editGroup, setEditGroup] = useState<any>(null);
  const [viewGroup, setViewGroup] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const filteredGroups =
    groups?.filter(
      (g: any) =>
        !searchQuery ||
        g.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        g.group_categories?.name?.toLowerCase().includes(searchQuery.toLowerCase()),
    ) || [];

  const handleEdit = () => {
    if (!editGroup.name || !editGroup.category_id)
      return toast.error("Name and category are required");
    const payload = { ...editGroup };
    if (!payload.parent_group_id) payload.parent_group_id = null;

    updateGroup.mutate(
      {
        id: editGroup.id,
        updates: {
          name: payload.name,
          category_id: payload.category_id,
          parent_group_id: payload.parent_group_id,
          description: payload.description,
          is_open_for_applications: payload.is_open_for_applications,
          email_domain_rule: payload.email_domain_rule,
          require_email_domain: payload.require_email_domain,
        },
      },
      { onSuccess: () => setEditGroup(null) },
    );
  };

  const handleCreate = () => {
    const payload: any = { ...newGroup };
    if (!payload.parent_group_id) {
      delete payload.parent_group_id;
    }
    createGroup.mutate(payload, {
      onSuccess: () => {
        setIsCreateOpen(false);
        setNewGroup({
          name: "",
          category_id: "",
          parent_group_id: "",
          description: "",
          is_open_for_applications: false,
          email_domain_rule: "",
          require_email_domain: false,
          whatsapp_link: "",
        });
      },
    });
  };

  const handleToggleOpen = (id: string, current: boolean) => {
    updateGroup.mutate({ id, updates: { is_open_for_applications: !current } });
  };

  const uniqueTypes = Array.from(new Set(filteredGroups.map((g) => g.category_id) ?? []));

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-navy">CLUBS/COHORTS/UNIVERSITIES/HUBS</h2>
        <div className="flex items-center gap-4">
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <Input
              placeholder="Search groups..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <Button
            onClick={() => setIsCreateOpen(true)}
            className="bg-navy text-white hover:bg-navy/90"
          >
            Create Group
          </Button>
        </div>
      </div>

      {isLoading ? (
        <Skeleton className="h-64 w-full" />
      ) : (
        <div className="space-y-8">
          {uniqueTypes.map((type) => (
            <div key={type} className="space-y-4">
              <h3 className="text-lg font-bold text-navy capitalize">
                {categories?.find((c: any) => c.id === type)?.name || "Uncategorized"}s
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredGroups
                  .filter((g: any) => g.category_id === type)
                  .map((g: any) => (
                    <div
                      key={g.id}
                      onClick={() => setViewGroup(g)}
                      className="border border-border p-4 rounded-md flex flex-col justify-between cursor-pointer hover:border-navy hover:shadow-md hover:-translate-y-1 transition-all duration-200"
                    >
                      <div>
                        <h4 className="font-bold text-navy">{g.name}</h4>
                        {g.parent_group_id && (
                          <div className="text-xs font-semibold text-navy/70 flex items-center gap-1 mb-1">
                            <ArrowUpRight className="size-3" />{" "}
                            {groups?.find((p: any) => p.id === g.parent_group_id)?.name}
                          </div>
                        )}
                        {g.description && (
                          <p className="text-sm text-muted-foreground mt-1">{g.description}</p>
                        )}
                      </div>
                      <div className="flex justify-between items-center mt-4 pt-4 border-t border-border">
                        <div className="flex items-center gap-2">
                          <Checkbox
                            checked={g.is_open_for_applications ?? false}
                            onCheckedChange={() =>
                              handleToggleOpen(g.id, g.is_open_for_applications ?? false)
                            }
                            id={`open-${g.id}`}
                          />
                          <label htmlFor={`open-${g.id}`} className="text-sm font-medium">
                            Open for applications
                          </label>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setEditGroup(g)}
                          className="text-navy hover:bg-navy/10"
                        >
                          <Pencil className="size-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            if (confirm("Delete this group? Make sure no members are left!")) {
                              deleteGroup.mutate(g.id);
                            }
                          }}
                          disabled={deleteGroup.isPending && deleteGroup.variables === g.id}
                          className="text-red-500 hover:text-red-700 hover:bg-red-50"
                        >
                          {deleteGroup.isPending && deleteGroup.variables === g.id ? (
                            <div className="flex items-center gap-2">
                              <Loader2 className="size-4 animate-spin" />
                              <span className="text-xs">Deleting...</span>
                            </div>
                          ) : (
                            <Trash2 className="size-4" />
                          )}
                        </Button>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          ))}
          {!isLoading && filteredGroups.length === 0 && (
            <div className="text-center text-muted-foreground py-8 border border-dashed border-border rounded-md">
              No groups found. Create one to get started.
            </div>
          )}
        </div>
      )}

      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Group</DialogTitle>
            <DialogDescription>Define a new cohort, club, or any user group.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Name</label>
              <Input
                value={newGroup.name}
                onChange={(e) => setNewGroup({ ...newGroup, name: e.target.value })}
                placeholder="e.g. Fall 2026 Cohort"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Type</label>
              <select
                value={newGroup.category_id}
                onChange={(e) => setNewGroup({ ...newGroup, category_id: e.target.value })}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="">Select a category...</option>
                {categories?.map((c: any) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Description</label>
              <Input
                value={newGroup.description}
                onChange={(e) => setNewGroup({ ...newGroup, description: e.target.value })}
                placeholder="Optional description"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">WhatsApp Group Link (Optional)</label>
              <Input
                value={newGroup.whatsapp_link}
                onChange={(e) => setNewGroup({ ...newGroup, whatsapp_link: e.target.value })}
                placeholder="https://chat.whatsapp.com/..."
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Parent Group (Optional)</label>
              <select
                value={newGroup.parent_group_id || ""}
                onChange={(e) => setNewGroup({ ...newGroup, parent_group_id: e.target.value })}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="">None (Top-Level Group)</option>
                {groups?.map((g: any) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-2">
              <Checkbox
                checked={newGroup.is_open_for_applications}
                onCheckedChange={(checked) =>
                  setNewGroup({ ...newGroup, is_open_for_applications: checked as boolean })
                }
                id="create-open"
              />
              <label htmlFor="create-open" className="text-sm font-medium">
                Open for applications
              </label>
            </div>
            {newGroup.is_open_for_applications && (
              <div className="space-y-4 pt-2 border-t">
                <div className="flex items-center gap-2">
                  <Checkbox
                    checked={newGroup.require_email_domain}
                    onCheckedChange={(checked) =>
                      setNewGroup({ ...newGroup, require_email_domain: checked as boolean })
                    }
                    id="create-email-strict"
                  />
                  <label htmlFor="create-email-strict" className="text-sm font-medium">
                    Require specific email domain for auto-approval
                  </label>
                </div>
                {newGroup.require_email_domain && (
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Required Email Domain</label>
                    <Input
                      placeholder="@students.kca.ac.ke"
                      value={newGroup.email_domain_rule || ""}
                      onChange={(e) =>
                        setNewGroup({ ...newGroup, email_domain_rule: e.target.value })
                      }
                    />
                  </div>
                )}
              </div>
            )}
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsCreateOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleCreate}
              disabled={!newGroup.name || !newGroup.category_id || createGroup.isPending}
            >
              Create
            </Button>
          </div>
        </DialogContent>
      </Dialog>
      <Dialog open={!!editGroup} onOpenChange={(open) => !open && setEditGroup(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Group</DialogTitle>
          </DialogHeader>
          {editGroup && (
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Name</label>
                <Input
                  value={editGroup.name}
                  onChange={(e) => setEditGroup({ ...editGroup, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Category</label>
                <select
                  value={editGroup.category_id}
                  onChange={(e) => setEditGroup({ ...editGroup, category_id: e.target.value })}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  {categories?.map((c: any) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Parent Group</label>
                <select
                  value={editGroup.parent_group_id || ""}
                  onChange={(e) => setEditGroup({ ...editGroup, parent_group_id: e.target.value })}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="">None</option>
                  {groups
                    ?.filter((g: any) => g.id !== editGroup.id)
                    .map((g: any) => (
                      <option key={g.id} value={g.id}>
                        {g.name}
                      </option>
                    ))}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">WhatsApp Group Link (Optional)</label>
                <Input
                  value={editGroup.whatsapp_link || ""}
                  onChange={(e) => setEditGroup({ ...editGroup, whatsapp_link: e.target.value })}
                  placeholder="https://chat.whatsapp.com/..."
                />
              </div>
              <div className="flex items-center gap-2">
                <Checkbox
                  id="edit-open"
                  checked={editGroup.is_open_for_applications}
                  onCheckedChange={(checked) =>
                    setEditGroup({ ...editGroup, is_open_for_applications: checked as boolean })
                  }
                />
                <label htmlFor="edit-open" className="text-sm font-medium">
                  Open for applications
                </label>
              </div>
              {editGroup.is_open_for_applications && (
                <div className="space-y-4 pt-2 border-t">
                  <div className="flex items-center gap-2">
                    <Checkbox
                      checked={editGroup.require_email_domain}
                      onCheckedChange={(checked) =>
                        setEditGroup({ ...editGroup, require_email_domain: checked as boolean })
                      }
                      id="edit-email-strict"
                    />
                    <label htmlFor="edit-email-strict" className="text-sm font-medium">
                      Require specific email domain for auto-approval
                    </label>
                  </div>
                  {editGroup.require_email_domain && (
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Required Email Domain</label>
                      <Input
                        placeholder="@students.kca.ac.ke"
                        value={editGroup.email_domain_rule || ""}
                        onChange={(e) =>
                          setEditGroup({ ...editGroup, email_domain_rule: e.target.value })
                        }
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setEditGroup(null)}>
              Cancel
            </Button>
            <Button
              onClick={handleEdit}
              disabled={!editGroup?.name || !editGroup?.category_id || updateGroup.isPending}
            >
              {updateGroup.isPending ? <Loader2 className="size-4 animate-spin" /> : "Save"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
      {viewGroup && (
        <ErrorBoundary>
          <ViewGroupModal group={viewGroup} onClose={() => setViewGroup(null)} />
        </ErrorBoundary>
      )}
    </div>
  );
}
