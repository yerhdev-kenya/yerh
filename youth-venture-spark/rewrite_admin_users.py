import re

with open("src/pages/admin/AdminUsers.tsx", "r", encoding="utf-8") as f:
    content = f.read()

# Replace the title in AppShell
content = content.replace('title="Admin &middot; Users"', 'title="USERS"')
content = content.replace('title="Admin · Users"', 'title="USERS"')
content = content.replace('title="Admin Â· Users"', 'title="USERS"')

# Replace the thead
old_thead_start = content.find('<thead')
old_thead_end = content.find('</thead>') + len('</thead>')
new_thead = """            <thead className="bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground border-b border-border">
              <tr>
                <th className="px-4 py-3 text-left font-semibold">User</th>
                <th className="px-4 py-3 text-left font-semibold">Role</th>
                <th className="px-4 py-3 text-left font-semibold">Status</th>
                <th className="px-4 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>"""
content = content[:old_thead_start] + new_thead + content[old_thead_end:]

# Find the start of the table body mapping
map_start = content.find('rows.map((u) => (')
if map_start != -1:
    map_end_str = "                  </tr>\n                ))"
    map_end = content.find(map_end_str, map_start) + len(map_end_str)
    
    new_map = """rows.map((u) => (
                  <tr key={u.id} className={`hover:bg-muted/30 transition-colors border-b border-border/50 ${u.is_active === false ? "bg-red-50/30" : ""}`}>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div className={`grid size-9 place-items-center rounded-full text-sm font-bold shadow-sm ${u.is_active === false ? "bg-red-100 text-red-700" : "bg-navy text-navy-foreground"}`}>
                          {(u.full_name ?? "?").charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className={`font-medium ${u.is_active === false ? "text-red-700/70 line-through" : "text-navy"}`}>
                            {u.full_name ?? "Unnamed"}
                          </div>
                          <div className="text-xs text-muted-foreground">{u.email ?? "—"}</div>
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
                        <div className="flex items-center gap-1.5 text-xs font-bold text-red-600 bg-red-50 px-2.5 py-1 rounded-full w-fit">
                          <Ban className="size-3" /> Suspended
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full w-fit">
                          <CheckCircle className="size-3" /> Active
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-4 text-right">
                      <Button size="sm" variant="outline" className="border-navy/20 text-navy hover:bg-navy hover:text-white transition-colors" onClick={() => setSelectedUser(u)}>
                        View
                      </Button>
                    </td>
                  </tr>
                ))"""
    
    content = content[:map_start] + new_map + content[map_end:]

# Replace colSpan={6} with colSpan={4} in empty hint
content = content.replace('colSpan={6}', 'colSpan={4}')

with open("src/pages/admin/AdminUsers.tsx", "w", encoding="utf-8") as f:
    f.write(content)
print("Updated AdminUsers.tsx completely.")
