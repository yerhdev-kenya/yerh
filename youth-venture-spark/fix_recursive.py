import re

with open("src/pages/admin/ViewGroupModal.tsx", "r") as f:
    content = f.read()

old_recursive = '''  const getAllChildGroups = (parentId: string, groupsList: any[]): string[] => {
    const children = groupsList.filter((g) => g.parent_group_id === parentId).map(g => g.id);
    let allChildren = [...children];
    for (const childId of children) {
      allChildren = [...allChildren, ...getAllChildGroups(childId, groupsList)];
    }
    return allChildren;
  };'''

new_recursive = '''  const getAllChildGroups = (parentId: string, groupsList: any[], visited = new Set<string>()): string[] => {
    if (visited.has(parentId)) return [];
    visited.add(parentId);
    
    const children = groupsList.filter((g) => g.parent_group_id === parentId && !visited.has(g.id)).map(g => g.id);
    let allChildren = [...children];
    
    for (const childId of children) {
      allChildren = [...allChildren, ...getAllChildGroups(childId, groupsList, visited)];
    }
    return allChildren;
  };'''

content = content.replace(old_recursive, new_recursive)

with open("src/pages/admin/ViewGroupModal.tsx", "w") as f:
    f.write(content)
