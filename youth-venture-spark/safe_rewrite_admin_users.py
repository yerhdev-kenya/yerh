import codecs

with codecs.open("src/pages/admin/AdminUsers.tsx", "r", "utf-8") as f:
    content = f.read()

# 1. Imports
content = content.replace('import { AppShell }', 'import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";\nimport { AppShell }')

# 2. State
content = content.replace('const [q, setQ] = useState("");', 'const [q, setQ] = useState("");\n  const [selectedUser, setSelectedUser] = useState<typeof users[0] | null>(null);')

# 3. Title
content = content.replace('title="Admin Â· Users"', 'title="USERS"')
content = content.replace('title="Admin &middot; Users"', 'title="USERS"')
content = content.replace('title="Admin · Users"', 'title="USERS"')

# 4. Tab styling
old_tabs = """            {tabs.map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`rounded-full border px-3 py-1 text-xs transition ${tab === t ? "border-gold bg-gold/15 text-navy" : "border-border text-muted-foreground hover:border-navy/30"}`}
              >
                {t}
              </button>
            ))}"""

new_tabs = """            {tabs.map((t) => (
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
content = content.replace(old_tabs, new_tabs)

# 5. Table Header
old_thead = """              <thead className="bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 text-left">User</th>
                  <th className="px-4 py-3 text-left">Role</th>
                  <th className="px-4 py-3 text-left">Email confirmed</th>
                  <th className="px-4 py-3 text-left">Consent</th>
                  <th className="px-4 py-3 text-left">Joined</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>"""
new_thead = """              <thead className="bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground border-b border-border">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold">User</th>
                  <th className="px-4 py-3 text-left font-semibold">Role</th>
                  <th className="px-4 py-3 text-left font-semibold">Status</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>"""
content = content.replace(old_thead, new_thead)
content = content.replace('colSpan={6}', 'colSpan={4}')

# 6. Table Body (The whole map loop)
old_tbody = """              ) : (
                rows.map((u) => (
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
                              ? `Data use consent given ${new Date(u.data_consent_at).toLocaleDateString()}`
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
                ))
              )"""

old_tbody_2 = old_tbody.replace("—", "â€”").replace("✓", "âœ“").replace("✕", "âœ•")

new_tbody = """              ) : (
                rows.map((u) => (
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
                        <div className="flex items-center gap-1.5 text-xs font-bold text-red-600 bg-red-50 px-2.5 py-1 rounded-full w-fit border border-red-200">
                          <Ban className="size-3" /> Suspended
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full w-fit border border-emerald-200">
                          <CheckCircle className="size-3" /> Active
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-4 text-right">
                      <Button size="sm" variant="outline" className="border-navy/20 text-navy font-bold tracking-wide hover:bg-navy hover:text-white transition-colors uppercase text-xs" onClick={() => setSelectedUser(u)}>
                        View
                      </Button>
                    </td>
                  </tr>
                ))
              )"""

if old_tbody in content:
    content = content.replace(old_tbody, new_tbody)
elif old_tbody_2 in content:
    content = content.replace(old_tbody_2, new_tbody)
else:
    print("WARNING: Could not find tbody to replace!")

# 7. Add the dialog
dialog = """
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
content = content.replace('    </AppShell>', dialog + '    </AppShell>')

with codecs.open("src/pages/admin/AdminUsers.tsx", "w", "utf-8") as f:
    f.write(content)
print("Updated AdminUsers.tsx successfully!")
