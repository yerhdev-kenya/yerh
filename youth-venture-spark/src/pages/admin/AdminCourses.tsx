import { AppShell } from "@/components/yerh/AppShell";
import { Pill } from "@/components/yerh/ui-bits";
import { Button } from "@/components/ui/button";
import { COURSES } from "@/app/mock-data";
import { Plus, Pencil, Trash2 } from "lucide-react";

export default function AdminCourses() {
  return (
    <AppShell title="Admin · Courses" subtitle="Create, edit and track enrollments." actions={
      <Button size="sm" className="bg-navy text-navy-foreground hover:bg-navy/90"><Plus className="size-4" /> New course</Button>
    }>
      <div className="card-soft overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground">
            <tr><th className="px-4 py-3 text-left">Course</th><th className="px-4 py-3 text-left">Category</th><th className="px-4 py-3 text-left">Level</th><th className="px-4 py-3 text-left">Modules</th><th className="px-4 py-3 text-left">Enrolled</th><th className="px-4 py-3"></th></tr>
          </thead>
          <tbody className="divide-y divide-border">
            {COURSES.map((c) => (
              <tr key={c.id} className="hover:bg-muted/30">
                <td className="px-4 py-3"><div className="font-medium text-navy">{c.title}</div><div className="text-xs text-muted-foreground">by {c.instructor}</div></td>
                <td className="px-4 py-3 text-navy">{c.category}</td>
                <td className="px-4 py-3"><Pill tone="gold">{c.level}</Pill></td>
                <td className="px-4 py-3 text-navy">{c.modules}</td>
                <td className="px-4 py-3 text-navy">{c.enrolled.toLocaleString()}</td>
                <td className="px-4 py-3"><div className="flex justify-end gap-1"><Button size="sm" variant="ghost"><Pencil className="size-4" /></Button><Button size="sm" variant="ghost"><Trash2 className="size-4" /></Button></div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AppShell>
  );
}
