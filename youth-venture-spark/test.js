const groupsList = [
    { id: '1', parent_group_id: '1' },
    { id: '2', parent_group_id: '1' },
    { id: '3', parent_group_id: '2' },
    { id: '4', parent_group_id: '3' },
    { id: '5', parent_group_id: '4' },
    { id: '1', parent_group_id: '5' } // cycle!
];

const getAllChildGroups = (parentId, groupsList, visited = new Set()) => {
    if (visited.has(parentId)) return [];
    visited.add(parentId);
    
    const children = groupsList.filter((g) => g.parent_group_id === parentId && !visited.has(g.id)).map(g => g.id);
    let allChildren = [...children];
    
    for (const childId of children) {
        allChildren = [...allChildren, ...getAllChildGroups(childId, groupsList, visited)];
    }
    return allChildren;
};

console.log(getAllChildGroups('1', groupsList));
console.log("Done!");
