import re

with open('src/pages/admin/AdminUsers.tsx', 'r') as f:
    content = f.read()

modal_code = '''
import { useGroups } from "@/hooks/useGroups";

function ManageGroupsModal({ user, onClose }: { user: any, onClose: () => void }) {
  const { getGroups, getUserGroups, addMember, removeMember } = useGroups();
  const { data: allGroups } = getGroups;
  const { data: userGroups, isLoading } = getUserGroups(user.id);
  const userGroupIds = new Set(userGroups?.filter((g:any) => g.status === "active").map((g:any) => g.group_id) ?? []);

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
          <DialogDescription>Assign or remove this user from specific groups and cohorts.</DialogDescription>
        </DialogHeader>
        <div className="py-4 space-y-4">
          {isLoading ? <Skeleton className="h-32 w-full" /> : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {allGroups?.map((g: any) => {
                const isMember = userGroupIds.has(g.id);
                return (
                  <div key={g.id} className="flex items-center justify-between border p-3 rounded-md">
                    <div>
                      <div className="font-bold text-sm text-navy">{g.name}</div>
                      <div className="text-xs text-muted-foreground">{g.group_categories?.name || "Uncategorized"}</div>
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
'''

content = content.replace('import { useMemo, useState } from "react";', 'import { useMemo, useState } from "react";\n' + modal_code)

content = content.replace('const [selectedUser, setSelectedUser] = useState<(typeof users)[0] | null>(null);', 'const [selectedUser, setSelectedUser] = useState<(typeof users)[0] | null>(null);\n  const [managingGroupsUser, setManagingGroupsUser] = useState<any>(null);')

# Inject button into table
table_button = '''                      <td className="px-4 py-4">
                        <Button variant="outline" size="sm" onClick={() => setManagingGroupsUser(u)}>
                          Manage Groups
                        </Button>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2">'''

content = content.replace('                      <td className="px-4 py-4">\n                        <div className="flex items-center gap-2">', table_button)

# Inject th
th = '''<th className="px-4 py-3 font-medium text-muted-foreground">Groups</th>\n                  <th className="px-4 py-3 font-medium text-muted-foreground">Status</th>'''
content = content.replace('<th className="px-4 py-3 font-medium text-muted-foreground">Status</th>', th)

# Render modal
render_modal = '''      {managingGroupsUser && <ManageGroupsModal user={managingGroupsUser} onClose={() => setManagingGroupsUser(null)} />}\n    </div>'''
content = content.replace('    </div>\n  );\n}\n\nexport default function AdminUsers()', render_modal + '\n  );\n}\n\nexport default function AdminUsers()')

with open('src/pages/admin/AdminUsers.tsx', 'w') as f:
    f.write(content)
