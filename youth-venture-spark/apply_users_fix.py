import re

with open("src/pages/admin/AdminUsers.tsx", "r", encoding="utf-8") as f:
    content = f.read()

# 1. Dialog import
if "Dialog," not in content:
    content = content.replace('import { AppShell }', 'import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";\nimport { AppShell }')

# 2. state for selected user
if "const [selectedUser" not in content:
    content = content.replace('const [q, setQ] = useState("");', 'const [q, setQ] = useState("");\n  const [selectedUser, setSelectedUser] = useState<typeof users[0] | null>(null);')

# 3. Rename title and table headers
content = content.replace('<AppShell title="Admin &middot; Users"', '<AppShell title="USERS"')

old_thead = """            <thead className="bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-4 py-3 text-left">User</th>
                <th className="px-4 py-3 text-left">Role</th>
                <th className="px-4 py-3 text-left">Email confirmed</th>
                <th className="px-4 py-3 text-left">Consent</th>
                <th className="px-4 py-3 text-left">Joined</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>"""
new_thead = """            <thead className="bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-4 py-3 text-left">User</th>
                <th className="px-4 py-3 text-left">Role</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>"""
content = content.replace(old_thead, new_thead)

# 4. Replace the row map CAREFULLY!
# Find `rows.map((u) => (` inside the `<tbody>`
tbody_start = content.find(') : (')
if tbody_start != -1:
    # the code inside the 'else' of the ternary is:
    """
              ) : (
                rows.map((u) => (
                  <tr key={u.id} className="hover:bg-muted/30">
    """
    
    old_row_map = """                rows.map((u) => (
                  <tr key={u.id} className="hover:bg-muted/30">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="grid size-9 place-items-center rounded-full bg-navy text-sm font-bold text-navy-foreground">
                          {(u.full_name ?? "?").charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-medium text-navy">{u.full_name ?? "Unnamed"}</div>
                          <div className="text-xs text-muted-foreground">{u.email ?? "—"}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Select
                        value={u.role_id != null ? String(u.role_id) : undefined}
                        disabled={setRole.isPending}
                        onValueChange={(v) => handleRoleChange(u.id, v)}
                      >
                        <SelectTrigger className="h-8 w-48">
                          <SelectValue placeholder="No role" />
                        </SelectTrigger>
                        <SelectContent>
                          {roles.map((r) => (
                            <SelectItem key={r.id} value={String(r.id)}>
                              {r.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </td>
                    <td className="px-4 py-3">
                      <Pill tone={u.email_confirmed_at ? "success" : "warning"}>
                        {u.email_confirmed_at ? "Confirmed" : "Pending"}
                      </Pill>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-1">
                        <Pill
                          tone={u.data_consent ? "success" : "warning"}
                          title={
                            u.data_consent_at
                              ? `Data consent given ${new Date(u.data_consent_at).toLocaleDateString()}`
                              : "No data use consent on file"
                          }
                        >
                          Data {u.data_consent ? "✓" : "✕"}
                        </Pill>
                        {u.story_consent && (
                          <Pill
                            tone="gold"
                            title={
                              u.story_consent_at
                                ? `Story consent given ${new Date(u.story_consent_at).toLocaleDateString()}`
                                : undefined
                            }
                          >
                            Story ✓
                          </Pill>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {new Date(u.created_at).toLocaleDateString("en-US", {
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleToggleStatus(u.id, false)}
                        disabled={setStatus.isPending}
                        title="Suspend account"
                      >
                        <Ban className="size-4 text-rose-500" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleToggleStatus(u.id, true)}
                        disabled={setStatus.isPending}
                        title="Re-activate account"
                      >
                        <CheckCircle className="size-4 text-emerald-600" />
                      </Button>
                    </td>
                  </tr>
                ))"""

    new_row_map = """                rows.map((u) => (
                  <tr key={u.id} className={`hover:bg-muted/30 transition-colors ${u.is_active === false ? "opacity-60" : ""}`}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="grid size-9 place-items-center rounded-full bg-navy text-sm font-bold text-navy-foreground">
                          {(u.full_name ?? "?").charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className={`font-medium ${u.is_active === false ? "line-through text-muted-foreground" : "text-navy"}`}>{u.full_name ?? "Unnamed"}</div>
                          <div className="text-xs text-muted-foreground">{u.email ?? "—"}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Select
                        value={u.role_id != null ? String(u.role_id) : undefined}
                        disabled={setRole.isPending}
                        onValueChange={(v) => handleRoleChange(u.id, v)}
                      >
                        <SelectTrigger className="h-8 w-40">
                          <SelectValue placeholder="No role" />
                        </SelectTrigger>
                        <SelectContent>
                          {roles.map((r) => (
                            <SelectItem key={r.id} value={String(r.id)}>
                              {r.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </td>
                    <td className="px-4 py-3">
                      <Pill tone={u.is_active === false ? "danger" : "success"}>
                        {u.is_active === false ? "Suspended" : "Active"}
                      </Pill>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button size="sm" variant="outline" className="border-navy text-navy font-bold tracking-wide uppercase text-xs" onClick={() => setSelectedUser(u)}>
                        Manage
                      </Button>
                    </td>
                  </tr>
                ))"""

    content = content.replace(old_row_map, new_row_map)


# 5. Add Dialog right before </AppShell>
dialog_code = """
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
                    {new Date(selectedUser.created_at).toLocaleDateString("en-US", { month: "short", year: "numeric" })}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground block mb-1">Data Consent</span>
                  <span className="font-medium text-navy">
                    {selectedUser.data_consent ? `Given (${new Date(selectedUser.data_consent_at).toLocaleDateString()})` : "No"}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground block mb-1">Story Consent</span>
                  <span className="font-medium text-navy">
                    {selectedUser.story_consent ? `Given (${new Date(selectedUser.story_consent_at).toLocaleDateString()})` : "No"}
                  </span>
                </div>
              </div>

              <div className="pt-4 border-t border-border flex justify-between items-center">
                <span className="font-semibold text-navy">Account Status</span>
                {selectedUser.is_active === false ? (
                  <Button 
                    variant="outline" 
                    className="border-emerald-600 text-emerald-600 hover:bg-emerald-50 rounded-none uppercase font-bold text-xs tracking-wide"
                    onClick={() => { handleToggleStatus(selectedUser.id, true); setSelectedUser({...selectedUser, is_active: true}); }}
                  >
                    Re-activate
                  </Button>
                ) : (
                  <Button 
                    variant="outline" 
                    className="border-red-600 text-red-600 hover:bg-red-50 rounded-none uppercase font-bold text-xs tracking-wide"
                    onClick={() => { handleToggleStatus(selectedUser.id, false); setSelectedUser({...selectedUser, is_active: false}); }}
                  >
                    Suspend
                  </Button>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
"""

content = content.replace("    </AppShell>", dialog_code + "    </AppShell>")


# Make sure the "Email Requests" tab styling from f8d0fc4 is applied as well!
old_tab_render = """              {tabs.map((t) => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={`rounded-full border px-3 py-1 text-xs transition ${tab === t ? "border-gold bg-gold/15 text-navy" : "border-border text-muted-foreground hover:border-navy/30"}`}
                >
                  {t}
                </button>
              ))}"""

new_tab_render = """              {tabs.map((t) => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={`rounded-full border px-3 py-1 text-xs transition ${
                    tab === t 
                      ? (t === "Email Requests" ? "border-emerald-500 bg-emerald-50 text-emerald-700 font-bold" : "border-gold bg-gold/15 text-navy") 
                      : (t === "Email Requests" ? "border-emerald-200 text-emerald-600 hover:border-emerald-400 font-medium" : "border-border text-muted-foreground hover:border-navy/30")
                  }`}
                >
                  {t === "Email Requests" ? "Email Change Requests" : t}
                </button>
              ))}"""
content = content.replace(old_tab_render, new_tab_render)

with open("src/pages/admin/AdminUsers.tsx", "w", encoding="utf-8") as f:
    f.write(content)
print("Updated AdminUsers.tsx successfully!")
