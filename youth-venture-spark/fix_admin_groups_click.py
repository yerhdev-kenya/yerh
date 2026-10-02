import re

with open("src/pages/admin/AdminGroupsTab.tsx", "r") as f:
    content = f.read()

# Add import
if 'ViewGroupModal' not in content:
    content = content.replace('import { Checkbox } from "@/components/ui/checkbox";', 'import { Checkbox } from "@/components/ui/checkbox";\nimport { ViewGroupModal } from "./ViewGroupModal";\nimport { ArrowUpRight } from "lucide-react";')

# Add state
if 'const [viewGroup, setViewGroup] = useState<any>(null);' not in content:
    content = content.replace('const [editGroup, setEditGroup] = useState<any>(null);', 'const [editGroup, setEditGroup] = useState<any>(null);\n  const [viewGroup, setViewGroup] = useState<any>(null);')

# Replace "Subgroup of: "
subgroup_search = r'\{g\.parent_group_id && <div className="text-xs font-semibold text-navy/70 uppercase tracking-wider mb-1">Subgroup of: \{groups\?\.find\(\(p:any\) => p\.id === g\.parent_group_id\)\?\.name\}</div>\}'
subgroup_replace = '{g.parent_group_id && <div className="text-xs font-semibold text-navy/70 flex items-center gap-1 mb-1"><ArrowUpRight className="size-3" /> {groups?.find((p:any) => p.id === g.parent_group_id)?.name}</div>}'
content = re.sub(subgroup_search, subgroup_replace, content)

# Make cards clickable
card_search = r'<div key=\{g\.id\} className="border border-border p-4 rounded-md flex flex-col justify-between">'
card_replace = '<div key={g.id} onClick={() => setViewGroup(g)} className="border border-border p-4 rounded-md flex flex-col justify-between cursor-pointer hover:border-navy hover:shadow-sm transition-all">'
content = re.sub(card_search, card_replace, content)

# Stop event propagation on edit button
edit_btn_search = r'onClick=\{\(\) => setEditGroup\(g\)\}'
edit_btn_replace = 'onClick={(e) => { e.stopPropagation(); setEditGroup(g); }}'
content = content.replace(edit_btn_search, edit_btn_replace)

# Stop event propagation on delete button
del_btn_search = r'onClick=\{\(\) => \{ if\(confirm\("Delete this group\? Make sure no members are left!"\)\) \{ deleteGroup\.mutate\(g\.id\) \} \}\}'
del_btn_replace = 'onClick={(e) => { e.stopPropagation(); if(confirm("Delete this group? Make sure no members are left!")) { deleteGroup.mutate(g.id) } }}'
content = content.replace(del_btn_search, del_btn_replace)

# Add ViewGroupModal render
modal_render = '{viewGroup && <ViewGroupModal group={viewGroup} onClose={() => setViewGroup(null)} />}\n    </div>'
content = content.replace('    </div>\n  );\n}', modal_render + '\n  );\n}')

with open("src/pages/admin/AdminGroupsTab.tsx", "w") as f:
    f.write(content)
