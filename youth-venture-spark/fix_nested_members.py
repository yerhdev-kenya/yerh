import re

with open("src/pages/admin/ViewGroupModal.tsx", "r") as f:
    content = f.read()

# Add Badge and useGroups().getGroups
if 'import { Badge }' not in content:
    content = content.replace('import { Input } from "@/components/ui/input";', 'import { Input } from "@/components/ui/input";\nimport { Badge } from "@/components/ui/badge";')

# Get all groups
content = content.replace('const { getGroupMembers, addMember, removeMember } = useGroups();', 'const { getGroupMembers, addMember, removeMember, getGroups } = useGroups();\n  const { data: allGroups } = getGroups;')

# Recursively get children
recursive_logic = '''  // Find all child groups recursively
  const getAllChildGroups = (parentId: string, groupsList: any[]): string[] => {
    const children = groupsList.filter((g) => g.parent_group_id === parentId).map(g => g.id);
    let allChildren = [...children];
    for (const childId of children) {
      allChildren = [...allChildren, ...getAllChildGroups(childId, groupsList)];
    }
    return allChildren;
  };

  const groupIdsToFetch = allGroups ? [group.id, ...getAllChildGroups(group.id, allGroups)] : [group.id];

  const { data: rawMembers, isLoading: loadingMembers } = getGroupMembers(groupIdsToFetch);

  // Deduplicate members by user_id, but if they belong to both parent and child, we can just show them once (prioritizing the exact group)
  const uniqueMembersMap = new Map();
  if (rawMembers) {
    for (const m of rawMembers) {
      if (!uniqueMembersMap.has(m.user_id) || m.group_id === group.id) {
        uniqueMembersMap.set(m.user_id, m);
      }
    }
  }
  const members = Array.from(uniqueMembersMap.values());'''

content = content.replace('const { data: members, isLoading: loadingMembers } = getGroupMembers(group.id);', recursive_logic)

# Show Badge for inherited members
ui_replace = '''                    <div>
                      <div className="font-medium text-navy flex items-center gap-2">
                        {m.profiles?.full_name || "Unknown User"}
                        {m.group_id !== group.id && (
                          <Badge variant="outline" className="text-[10px] bg-muted/30 text-navy border-navy/20">
                            {allGroups?.find((g:any) => g.id === m.group_id)?.name}
                          </Badge>
                        )}
                      </div>
                      <div className="text-xs text-muted-foreground">{m.profiles?.email}</div>
                    </div>'''

content = re.sub(r'                    <div>\s*<div className="font-medium text-navy">\{m\.profiles\?\.full_name \|\| "Unknown User"\}</div>\s*<div className="text-xs text-muted-foreground">\{m\.profiles\?\.email\}</div>\s*</div>', ui_replace, content)

with open("src/pages/admin/ViewGroupModal.tsx", "w") as f:
    f.write(content)
