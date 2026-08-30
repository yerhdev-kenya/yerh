import re

with open('src/pages/admin/AdminCourses.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

start_str = "export default function AdminCourses() {"
end_str = "export function CourseEditor({"

start_idx = content.find(start_str)
end_idx = content.find(end_str)

new_func = '''export default function AdminCourses() {
  const { data: courses = [], isLoading } = useAdminCourses();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const filtered = useMemo(() => {
    return courses.filter((c) => {
      const matchesSearch = c.title.toLowerCase().includes(search.toLowerCase());
      if (!matchesSearch) return false;
      if (filter === "pending") return c.approval_status === "pending";
      if (filter === "drafts") return c.approval_status === "approved" && !c.is_published;
      if (filter === "published") return c.is_published;
      if (filter === "rejected") return c.approval_status === "rejected";
      return true;
    });
  }, [courses, search, filter]);

  return (
    <AppShell title="Course Management" subtitle="Verify and organize mentor courses">
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input 
            placeholder="Search courses..." 
            className="pl-9" 
            value={search} 
            onChange={(e) => setSearch(e.target.value)} 
          />
        </div>
        <Select value={filter} onValueChange={setFilter}>
          <SelectTrigger className="w-full md:w-56">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Courses</SelectItem>
            <SelectItem value="pending">Pending Review</SelectItem>
            <SelectItem value="drafts">Approved (Drafts)</SelectItem>
            <SelectItem value="published">Published</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-4">
        {isLoading ? (
          <Skeleton className="h-40 w-full rounded-xl" />
        ) : filtered.length === 0 ? (
          <EmptyHint>No courses match your criteria.</EmptyHint>
        ) : (
          filtered.map(c => (
            <div key={c.id} className="card-soft p-5 flex flex-col md:flex-row gap-4 md:items-center">
              <div className="flex-1">
                <h3 className="font-semibold text-lg text-navy">{c.title}</h3>
                <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
                  <span>{c.level || "Beginner"}</span>
                  <span>•</span>
                  <span>
                    {c.pricing_type === "paid" && (c.price_amount ?? 0) > 0
                      ? \ \
                      : "Free"}
                  </span>
                </div>
              </div>
              <div className="flex flex-col md:items-end gap-2 shrink-0">
                <div className="flex gap-2">
                  <Pill tone={c.approval_status === "approved" ? "success" : c.approval_status === "rejected" ? "error" : "warning"}>
                    {c.approval_status === "approved" ? "Approved" : c.approval_status === "rejected" ? "Rejected" : "Pending Verification"}
                  </Pill>
                  <Pill tone={c.is_published ? "navy" : "neutral"}>
                    {c.is_published ? "Published" : "Draft"}
                  </Pill>
                </div>
                <Button size="sm" variant="outline" asChild>
                  <Link to={/admin/approvals}>Verify in Approvals</Link>
                </Button>
              </div>
            </div>
          ))
        )}
      </div>
    </AppShell>
  );
}

/*  Editor                                                                    */
/* ------------------------------------------------------------------------- */

'''

with open('src/pages/admin/AdminCourses.tsx', 'w', encoding='utf-8') as f:
    f.write(content[:start_idx] + new_func + content[end_idx:])
