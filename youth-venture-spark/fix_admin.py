import sys

with open('src/pages/admin/AdminCourses.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

start_str = "export default function AdminCourses() {"
end_str = "/*  Editor                                                                    */"

start_idx = content.find(start_str)
end_idx = content.find(end_str)

new_func = '''export default function AdminCourses() {
  const { data: courses = [], isLoading, refetch } = useAdminCourses();
  const setApproval = useSetApproval();
  
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [selectedMentor, setSelectedMentor] = useState<string | null>(null);
  const [mentorNames, setMentorNames] = useState<Record<string, string>>({});

  useEffect(() => {
    const fetchNames = async () => {
      const uids = Array.from(new Set(courses.map(c => c.created_by).filter(Boolean)));
      if (uids.length === 0) return;
      const { data } = await supabase.from('profiles').select('id, full_name').in('id', uids);
      if (data) {
        const map: Record<string, string> = {};
        data.forEach(p => { map[p.id] = p.full_name; });
        setMentorNames(map);
      }
    };
    fetchNames();
  }, [courses]);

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

  const groupedByMentor = useMemo(() => {
    const groups: Record<string, typeof courses> = {};
    filtered.forEach(c => {
      const mentorId = c.created_by || "unknown";
      if (!groups[mentorId]) groups[mentorId] = [];
      groups[mentorId].push(c);
    });
    return groups;
  }, [filtered]);

  const handleVerify = async (id: string, status: 'approved' | 'rejected') => {
    try {
      await setApproval.mutateAsync({ entityType: "course", id, status } as any);
      toast.success(Course );
      refetch();
    } catch (err: any) {
      toast.error("Couldn't update course", { description: err.message });
    }
  };

  return (
    <AppShell title="Course Management" subtitle="Verify and organize mentor courses">
      {selectedMentor ? (
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <Button variant="outline" size="sm" onClick={() => setSelectedMentor(null)}>
              Back to Mentors
            </Button>
            <h2 className="text-xl font-display font-semibold text-navy">
              {selectedMentor === "unknown" ? "Unknown Mentors" : (mentorNames[selectedMentor] || "Loading...")}'s Courses
            </h2>
          </div>
          
          <div className="space-y-4">
            {(groupedByMentor[selectedMentor] || []).map(c => (
              <div key={c.id} className="card-soft p-5 flex flex-col md:flex-row gap-4 md:items-center">
                <div className="flex-1">
                  <h3 className="font-semibold text-lg text-navy">{c.title}</h3>
                  <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
                    <span>{c.level || "Beginner"}</span>
                    <span>•</span>
                    <span>
                      {c.pricing_type === "paid" && (c.price_amount ?? 0) > 0
                        ? ${c.price_currency || "KES"} 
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
                  
                  <div className="flex gap-2 mt-2">
                    <Button size="sm" variant="outline" asChild>
                      <Link to="/admin/approvals">View in Approvals</Link>
                    </Button>
                    {c.approval_status === "pending" && (
                      <>
                        <Button size="sm" onClick={() => handleVerify(c.id, "approved")} className="bg-emerald-600 hover:bg-emerald-700 text-white">
                          <Check className="size-4 mr-1" /> Approve
                        </Button>
                        <Button size="sm" variant="destructive" onClick={() => handleVerify(c.id, "rejected")}>
                          <X className="size-4 mr-1" /> Reject
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <>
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

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {isLoading ? (
              <>
                <Skeleton className="h-32 rounded-xl" />
                <Skeleton className="h-32 rounded-xl" />
                <Skeleton className="h-32 rounded-xl" />
              </>
            ) : Object.keys(groupedByMentor).length === 0 ? (
              <div className="col-span-full">
                <EmptyHint>No courses found.</EmptyHint>
              </div>
            ) : (
              Object.entries(groupedByMentor).map(([mentorId, mentorCourses]) => {
                const pendingCount = mentorCourses.filter(c => c.approval_status === "pending").length;
                return (
                  <button
                    key={mentorId}
                    onClick={() => setSelectedMentor(mentorId)}
                    className="card-soft p-5 flex flex-col items-start text-left hover:border-navy/50 transition-colors group relative"
                  >
                    <BookOpen className="size-8 text-gold mb-3 group-hover:scale-110 transition-transform" />
                    <h3 className="font-semibold text-lg text-navy mb-1 line-clamp-1">
                      {mentorId === "unknown" ? "Unknown Mentor" : (mentorNames[mentorId] || "Loading...")}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {mentorCourses.length} {mentorCourses.length === 1 ? 'Course' : 'Courses'}
                    </p>
                    {pendingCount > 0 && (
                      <div className="absolute top-4 right-4 bg-rose-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                        {pendingCount} Pending
                      </div>
                    )}
                  </button>
                )
              })
            )}
          </div>
        </>
      )}
    </AppShell>
  );
}

'''

with open('src/pages/admin/AdminCourses.tsx', 'w', encoding='utf-8') as f:
    f.write(content[:start_idx] + new_func + content[end_idx:])
