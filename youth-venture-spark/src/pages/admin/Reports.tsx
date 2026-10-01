import { useMemo, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Pill, SectionTitle, StatCard, EmptyHint } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAdminCourses, useCourseFeedbackReport } from "@/hooks/useCourses";
import { useCourseCohortReport } from "@/hooks/useMe";
import {
  Download,
  FileSpreadsheet,
  FileText,
  Users,
  Award,
  ClipboardCheck,
  Star,
  MessageSquare,
} from "lucide-react";
import { toast } from "sonner";
import * as XLSX from "xlsx";
import { jsPDF } from "jspdf";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

export default function Reports() {
  const { data: courses = [] } = useAdminCourses();
  const [courseId, setCourseId] = useState<string>("");
  const activeCourseId = courseId || courses[0]?.id || "";
  const course = courses.find((c) => c.id === activeCourseId);
  const { data: records = [], isLoading } = useCourseCohortReport(activeCourseId);
  const { data: feedbackList = [], isLoading: isFeedbackLoading } =
    useCourseFeedbackReport(activeCourseId);

  const feedbackStats = useMemo(() => {
    const total = feedbackList.length;
    if (!total) return { avgRating: 0, totalRatings: 0, fiveStarPct: 0 };
    const sum = feedbackList.reduce((acc, f: any) => acc + (f.rating || 0), 0);
    const fiveStars = feedbackList.filter((f: any) => f.rating === 5).length;
    return {
      avgRating: Number((sum / total).toFixed(1)),
      totalRatings: total,
      fiveStarPct: Math.round((fiveStars / total) * 100),
    };
  }, [feedbackList]);

  const exportFeedbackCsv = () => {
    if (feedbackList.length === 0) {
      toast.info("No feedback records to export yet.");
      return;
    }
    const headers = ["Module", "Sub-topic", "Learner", "Email", "Rating", "Comment", "Date"];
    const rows = feedbackList.map((f: any) => [
      `"${(f.course_lessons?.course_modules?.title || "").replace(/"/g, '""')}"`,
      `"${(f.course_lessons?.title || "").replace(/"/g, '""')}"`,
      `"${(f.profiles?.full_name || "Anonymous").replace(/"/g, '""')}"`,
      `"${(f.profiles?.email || "").replace(/"/g, '""')}"`,
      f.rating,
      `"${(f.comment || "").replace(/"/g, '""')}"`,
      new Date(f.created_at).toLocaleDateString(),
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${course?.title ?? "course"}_subtopic_feedback.csv`.replace(/\s+/g, "_");
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Feedback CSV exported");
  };

  const stats = useMemo(() => {
    const total = records.length || 1;
    const completed = records.filter((r) => r.status === "completed").length;
    const certified = records.filter((r) => r.certificateIssued).length;
    const preSurvey = records.filter((r) => r.preSurveyDone).length;
    const postSurvey = records.filter((r) => r.postSurveyDone).length;
    const female = records.filter((r) => r.gender === "female").length;
    const preRatings = records.map((r) => r.preConfidence).filter((n): n is number => n !== null);
    const postRatings = records.map((r) => r.postConfidence).filter((n): n is number => n !== null);
    const avg = (arr: number[]) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0);
    return {
      completionRate: Math.round((completed / total) * 100),
      certified,
      preSurveyRate: Math.round((preSurvey / total) * 100),
      postSurveyRate: Math.round((postSurvey / total) * 100),
      femalePct: Math.round((female / total) * 100),
      total: records.length,
      avgPreConfidence: avg(preRatings),
      avgPostConfidence: avg(postRatings),
    };
  }, [records]);

  const chartData = [
    {
      metric: "Confidence",
      Before: Number(stats.avgPreConfidence.toFixed(1)),
      After: Number(stats.avgPostConfidence.toFixed(1)),
    },
  ];

  const rows = () =>
    records.map((r) => ({
      Learner: r.learnerName,
      Gender: r.gender ?? "Not stated",
      Progress: `${r.progressPercentage}%`,
      Status: r.status,
      "Pre-Survey": r.preSurveyDone ? "Yes" : "No",
      "Pre-Confidence": r.preConfidence ?? "—",
      "Post-Survey": r.postSurveyDone ? "Yes" : "No",
      "Post-Confidence": r.postConfidence ?? "—",
      Certificate: r.certificateIssued ? "Issued" : "Not issued",
    }));

  const exportCsv = () => {
    const data = rows();
    if (data.length === 0) return;
    const headers = Object.keys(data[0]);
    const csv = [
      headers,
      ...data.map((row) => headers.map((h) => String(row[h as keyof typeof row]))),
    ]
      .map((r) => r.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${course?.title ?? "cohort"}_completion.csv`.replace(/\s+/g, "_");
    a.click();
    URL.revokeObjectURL(url);
    toast.success("CSV exported");
  };

  const exportExcel = () => {
    const data = rows();
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Cohort Completion");
    XLSX.writeFile(wb, `${(course?.title ?? "cohort").replace(/\s+/g, "_")}_completion.xlsx`);
    toast.success("Excel file exported");
  };

  const exportPdf = () => {
    const doc = new jsPDF({ orientation: "landscape", unit: "pt" });
    doc.setFontSize(14);
    doc.text(`Cohort Completion Report — ${course?.title ?? ""}`, 40, 40);
    doc.setFontSize(9);
    doc.text(
      `Completion ${stats.completionRate}% · Certificates ${stats.certified} · Pre-survey ${stats.preSurveyRate}% · Post-survey ${stats.postSurveyRate}% · Confidence ${stats.avgPreConfidence.toFixed(1)}→${stats.avgPostConfidence.toFixed(1)}`,
      40,
      58,
    );
    const data = rows();
    const headers = Object.keys(data[0] ?? {});
    let y = 90;
    doc.setFont("helvetica", "bold");
    headers.forEach((h, i) => doc.text(h, 40 + i * 90, y));
    doc.setFont("helvetica", "normal");
    data.forEach((row) => {
      y += 18;
      if (y > 560) {
        doc.addPage();
        y = 40;
      }
      headers.forEach((h, i) => doc.text(String(row[h as keyof typeof row]), 40 + i * 90, y));
    });
    doc.save(`${(course?.title ?? "cohort").replace(/\s+/g, "_")}_completion.pdf`);
    toast.success("PDF exported");
  };

  return (
    <AppShell
      title="Cohort Completion Reports"
      subtitle="Real learner progress, surveys and certificates by course."
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="w-64">
          <Select value={activeCourseId} onValueChange={setCourseId}>
            <SelectTrigger>
              <SelectValue placeholder="Select a course" />
            </SelectTrigger>
            <SelectContent>
              {courses.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" onClick={exportCsv} disabled={records.length === 0}>
            <Download className="size-4" /> CSV
          </Button>
          <Button size="sm" variant="outline" onClick={exportExcel} disabled={records.length === 0}>
            <FileSpreadsheet className="size-4" /> Excel
          </Button>
          <Button
            size="sm"
            className="bg-navy text-navy-foreground hover:bg-navy/90"
            onClick={exportPdf}
            disabled={records.length === 0}
          >
            <FileText className="size-4" /> PDF
          </Button>
        </div>
      </div>

      {isLoading && <Skeleton className="h-96 rounded-xl" />}

      {!isLoading && records.length === 0 && (
        <EmptyHint>
          No one is enrolled in this course yet — reports populate once learners enroll.
        </EmptyHint>
      )}

      {!isLoading && records.length > 0 && (
        <>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
            <StatCard
              label="Learners"
              value={stats.total}
              icon={<Users className="size-5" />}
              accent
            />
            <StatCard
              label="Completion rate"
              value={`${stats.completionRate}%`}
              icon={<ClipboardCheck className="size-5" />}
            />
            <StatCard
              label="Certificates issued"
              value={stats.certified}
              icon={<Award className="size-5" />}
            />
            <StatCard
              label="Female participation"
              value={`${stats.femalePct}%`}
              hint="gender-disaggregated"
            />
            <StatCard label="Post-survey completion" value={`${stats.postSurveyRate}%`} />
          </div>

          <section className="mt-8">
            <div className="card-soft p-5">
              <SectionTitle
                title="Confidence — before vs. after"
                subtitle="Average self-rated confidence (1–5 scale), from real survey submissions."
              />
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis dataKey="metric" tick={{ fontSize: 12 }} />
                    <YAxis domain={[0, 5]} tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="Before" fill="var(--color-chart-2)" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="After" fill="var(--gold)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </section>

          <section className="mt-8">
            <SectionTitle
              title="Learner detail"
              subtitle="Pre/post survey completion and certificate status per learner."
            />
            <div className="card-soft overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3 text-left">Learner</th>
                    <th className="px-4 py-3 text-left">Gender</th>
                    <th className="px-4 py-3 text-left">Progress</th>
                    <th className="px-4 py-3 text-left">Pre-Survey</th>
                    <th className="px-4 py-3 text-left">Post-Survey</th>
                    <th className="px-4 py-3 text-left">Certificate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {records.map((r) => (
                    <tr key={r.userId} className="hover:bg-muted/30">
                      <td className="px-4 py-3 font-medium text-navy">{r.learnerName}</td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {r.gender ?? "Not stated"}
                      </td>
                      <td className="px-4 py-3 text-navy">{r.progressPercentage}%</td>
                      <td className="px-4 py-3">
                        <Pill tone={r.preSurveyDone ? "gold" : undefined}>
                          {r.preSurveyDone ? "Done" : "—"}
                        </Pill>
                      </td>
                      <td className="px-4 py-3">
                        <Pill tone={r.postSurveyDone ? "gold" : undefined}>
                          {r.postSurveyDone ? "Done" : "—"}
                        </Pill>
                      </td>
                      <td className="px-4 py-3">
                        <Pill tone={r.certificateIssued ? "gold" : undefined}>
                          {r.certificateIssued ? "Issued" : "Not yet"}
                        </Pill>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Sub-topic Feedback & Quality Reporting Section */}
          <section className="mt-10">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
              <SectionTitle
                title="Sub-topic Feedback &amp; Quality"
                subtitle="1–5 star ratings and qualitative reviews submitted directly by learners during course progression."
              />
              <Button
                variant="outline"
                size="sm"
                onClick={exportFeedbackCsv}
                disabled={feedbackList.length === 0}
                className="border-navy/30 text-navy hover:bg-navy/5"
              >
                <Download className="size-4 mr-1.5 text-gold" /> Export Feedback (CSV)
              </Button>
            </div>

            <div className="grid gap-4 sm:grid-cols-3 mb-6">
              <StatCard
                label="Average Sub-topic Rating"
                value={`${feedbackStats.avgRating} / 5`}
                hint={`from ${feedbackStats.totalRatings} total reviews`}
                icon={<Star className="size-5 text-gold fill-gold" />}
              />
              <StatCard
                label="Total Ratings Submitted"
                value={feedbackStats.totalRatings}
                hint="across all sub-topics"
                icon={<MessageSquare className="size-5 text-navy" />}
              />
              <StatCard
                label="5-Star Ratings %"
                value={`${feedbackStats.fiveStarPct}%`}
                hint="highest quality satisfaction"
                icon={<Award className="size-5 text-gold" />}
              />
            </div>

            {feedbackList.length === 0 ? (
              <div className="card-soft p-8 text-center text-sm text-muted-foreground">
                No sub-topic reviews submitted for this programme yet.
              </div>
            ) : (
              <div className="card-soft overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground">
                    <tr>
                      <th className="px-4 py-3 text-left">Module &amp; Sub-topic</th>
                      <th className="px-4 py-3 text-left">Learner</th>
                      <th className="px-4 py-3 text-left">Rating</th>
                      <th className="px-4 py-3 text-left">Comment</th>
                      <th className="px-4 py-3 text-left">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {feedbackList.map((f: any) => (
                      <tr key={f.id} className="hover:bg-muted/30">
                        <td className="px-4 py-3">
                          <div className="font-medium text-navy">
                            {f.course_lessons?.title || "Lesson"}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {f.course_lessons?.course_modules?.title || "Module"}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-navy">
                          {f.profiles?.full_name || "Anonymous"}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1 text-gold">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star
                                key={i}
                                className={`size-3.5 ${
                                  i < f.rating ? "fill-gold text-gold" : "text-muted-foreground/30"
                                }`}
                              />
                            ))}
                            <span className="text-xs font-semibold text-navy ml-1.5">
                              {f.rating}/5
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-xs text-muted-foreground max-w-xs truncate">
                          {f.comment || (
                            <span className="italic text-muted-foreground/50">No comment</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">
                          {new Date(f.created_at).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </AppShell>
  );
}
