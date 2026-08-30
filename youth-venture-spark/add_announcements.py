import re

with open("src/pages/admin/AdminSiteContent.tsx", "r", encoding="utf-8") as f:
    content = f.read()

# 1. Inject AnnouncementsSection into SiteContentInner
if "<AnnouncementsSection />" not in content:
    content = content.replace(
        '<TestimonialsSection />',
        '<AnnouncementsSection />\n      <TestimonialsSection />'
    )

# 2. Add AnnouncementsSection implementation
announcements_code = """
/* -------------------------------------------------------------------------- */
/* Announcements                                                              */
/* -------------------------------------------------------------------------- */

function AnnouncementsSection() {
  const { data: adminCms } = useAdminCms();
  const announcements = adminCms?.announcements ?? [];
  const create = useCreateAnnouncement();
  const update = useUpdateAnnouncement();
  const remove = useDeleteAnnouncement();

  const EMPTY_FORM = { title: "", body: "", audience: "all" as "all" | "founder" | "mentor" | "investor" | "partner" };
  const [form, setForm] = useState(EMPTY_FORM);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setShowForm(true);
  };

  const openEdit = (a: any) => {
    setForm({
      title: a.title,
      body: a.body,
      audience: a.audience as any,
    });
    setEditingId(a.id);
    setShowForm(true);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.body.trim()) {
      toast.error("Title and body are required.");
      return;
    }
    try {
      if (editingId) {
        await update.mutateAsync({
          id: editingId,
          patch: {
            title: form.title.trim(),
            body: form.body.trim(),
            audience: form.audience,
          }
        });
        toast.success("Announcement updated.");
      } else {
        await create.mutateAsync({
          title: form.title.trim(),
          body: form.body.trim(),
          audience: form.audience,
        });
        toast.success("Announcement created.");
      }
      setForm(EMPTY_FORM);
      setShowForm(false);
      setEditingId(null);
    } catch (err) {
      toast.error("Could not save it", { description: (err as Error).message });
    }
  };

  const toggleActive = async (a: any) => {
    try {
      await update.mutateAsync({ id: a.id, patch: { is_active: !a.is_active } });
      toast.success(a.is_active ? "Announcement deactivated." : "Announcement activated.");
    } catch (err) {
      toast.error("Could not update it", { description: (err as Error).message });
    }
  };

  const del = async (a: any) => {
    if (!confirm("Are you sure you want to delete this announcement?")) return;
    try {
      await remove.mutateAsync(a.id);
      toast.success("Announcement deleted.");
    } catch (err) {
      toast.error("Could not delete it", { description: (err as Error).message });
    }
  };

  return (
    <section className="mb-12">
      <SectionTitle
        title="Site Announcements"
        subtitle="Global alerts displayed at the top of the dashboard for specific audiences."
        action={
          <Button
            size="sm"
            onClick={showForm ? () => { setShowForm(false); setEditingId(null); } : openCreate}
            className="bg-navy text-white hover:bg-navy/90"
          >
            <Plus className="size-4 mr-2" /> {showForm ? "Cancel" : "New announcement"}
          </Button>
        }
      />

      {showForm && (
        <form onSubmit={submit} className="card-soft mb-4 space-y-4 p-5 animate-in fade-in slide-in-from-top-2 border-gold/30">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="ann_title">Title</Label>
              <Input
                id="ann_title"
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="e.g. Scheduled Maintenance"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="ann_audience">Audience</Label>
              <select
                id="ann_audience"
                value={form.audience}
                onChange={(e) => setForm((f) => ({ ...f, audience: e.target.value as any }))}
                className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="all">Everyone</option>
                <option value="founder">Founders</option>
                <option value="mentor">Mentors</option>
                <option value="investor">Investors</option>
                <option value="partner">Partners</option>
              </select>
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="ann_body">Message</Label>
            <Textarea
              id="ann_body"
              rows={2}
              value={form.body}
              onChange={(e) => setForm((f) => ({ ...f, body: e.target.value }))}
              placeholder="Short, actionable message..."
            />
          </div>
          <div className="flex justify-end pt-2">
            <Button type="submit" className="bg-navy text-white hover:bg-navy/90">
              {editingId ? "Save Changes" : "Create Announcement"}
            </Button>
          </div>
        </form>
      )}

      {announcements.length === 0 ? (
        <EmptyHint>No announcements configured.</EmptyHint>
      ) : (
        <div className="card-soft overflow-hidden border border-border/50 shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-muted/30 text-xs uppercase tracking-wider text-muted-foreground border-b border-border/50">
              <tr>
                <th className="px-6 py-4 text-left font-semibold">Title</th>
                <th className="px-6 py-4 text-left font-semibold">Audience</th>
                <th className="px-6 py-4 text-left font-semibold">Status</th>
                <th className="px-6 py-4 text-right"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {announcements.map((a: any) => (
                <tr key={a.id} className="hover:bg-muted/20 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="font-bold text-navy">{a.title}</div>
                    <div className="text-xs text-muted-foreground truncate max-w-sm mt-1">{a.body}</div>
                  </td>
                  <td className="px-6 py-4 capitalize">{a.audience}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={a.is_active}
                        onCheckedChange={() => toggleActive(a)}
                      />
                      <span className="text-xs font-medium text-muted-foreground">
                        {a.is_active ? "Active" : "Inactive"}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(a)}>
                        <Pencil className="size-4 text-navy" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => del(a)}>
                        <Trash2 className="size-4 text-destructive" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
"""

if "function AnnouncementsSection()" not in content:
    content = content.replace("function TestimonialsSection() {", announcements_code + "\n\nfunction TestimonialsSection() {")

# Ensure required imports for hooks are present
if "useAdminCms" not in content:
    content = content.replace(
        'import {',
        'import {\n  useAdminCms,\n  useCreateAnnouncement,\n  useUpdateAnnouncement,\n  useDeleteAnnouncement,',
        1
    )

with open("src/pages/admin/AdminSiteContent.tsx", "w", encoding="utf-8") as f:
    f.write(content)
