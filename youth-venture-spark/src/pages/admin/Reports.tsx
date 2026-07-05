import { useMemo, useState } from "react";
import { AppShell } from "@/components/yerh/AppShell";
import { Pill, SectionTitle, StatCard } from "@/components/yerh/ui-bits";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { COURSES, COHORT_RECORDS } from "@/app/mock-data";
import { Download, FileSpreadsheet, FileText, Users, Award, ClipboardCheck } from "lucide-react";
import { toast } from "sonner";
import * as XLSX from "xlsx";
import { jsPDF } from "jspdf";

export default function Reports() {
  const [courseId, setCourseId] = useState<string>(COURSES[0]?.id ?? "");
  const course = COURSES.find((c) => c.id === courseId);

  const records = useMemo(() => COHORT_RECORDS.filter((r) => r.courseId === courseId), [courseId]);

  const stats = useMemo(() => {
    const total = records.length || 1;
    const completed = records.filter((r) => r.progress === 100).length;
    const certified = records.filter((r) => r.certificateIssued).length;
    const preSurvey = records.filter((r) => r.preSurveyDone).length;
    const postSurvey = records.filter((r) => r.postSurveyDone).length;
    const attended = records.filter((r) => r.attended).length;
    const female = records.filter((r) => r.gender === "Female").length;
    return {
      completionRate: Math.round((completed / total) * 100),
      certified,
      preSurveyRate: Math.round((preSurvey / total) * 100),
      postSurveyRate: Math.round((postSurvey / total) * 100),
      attendanceRate: Math.round((attended / total) * 100),
      femalePct: Math.round((female / total) * 100),
      total: records.length,
    };
  }, [records]);

  const rows = () =>
    records.map((r) => ({
      Learner: r.learnerName,
      Gender: r.gender,
      Progress: `${r.progress}%`,
      "Quiz Passed": r.quizPassed ? "Yes" : "No",
      "Pre-Survey": r.preSurveyDone ? "Yes" : "No",
      "Post-Survey": r.postSurveyDone ? "Yes" : "No",
      Attended: r.attended ? "Yes" : "No",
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
      `Completion rate ${stats.completionRate}% · Certificates issued ${stats.certified} · Attendance ${stats.attendanceRate}% · Pre-survey ${stats.preSurveyRate}% · Post-survey ${stats.postSurveyRate}%`,
      40,
      58,
    );
    const data = rows();
    const headers = Object.keys(data[0] ?? {});
    let y = 90;
    doc.setFont("helvetica", "bold");
    headers.forEach((h, i) => doc.text(h, 40 + i * 100, y));
    doc.setFont("helvetica", "normal");
    data.forEach((row) => {
      y += 18;
      if (y > 560) {
        doc.addPage();
        y = 40;
      }
      headers.forEach((h, i) => doc.text(String(row[h as keyof typeof row]), 40 + i * 100, y));
    });
    doc.save(`${(course?.title ?? "cohort").replace(/\s+/g, "_")}_completion.pdf`);
    toast.success("PDF exported");
  };

  return (
    <AppShell
      title="Cohort Completion Reports"
      subtitle="Learner progress, surveys, attendance and certificates by course."
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="w-64">
          <Select value={courseId} onValueChange={setCourseId}>
            <SelectTrigger>
              <SelectValue placeholder="Select a course" />
            </SelectTrigger>
            <SelectContent>
              {COURSES.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" onClick={exportCsv}>
            <Download className="size-4" /> CSV
          </Button>
          <Button size="sm" variant="outline" onClick={exportExcel}>
            <FileSpreadsheet className="size-4" /> Excel
          </Button>
          <Button
            size="sm"
            className="bg-navy text-navy-foreground hover:bg-navy/90"
            onClick={exportPdf}
          >
            <FileText className="size-4" /> PDF
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
        <StatCard label="Learners" value={stats.total} icon={<Users className="size-5" />} accent />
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
        <StatCard label="Attendance rate" value={`${stats.attendanceRate}%`} />
        <StatCard
          label="Female participation"
          value={`${stats.femalePct}%`}
          hint="gender-disaggregated"
        />
      </div>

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
                <th className="px-4 py-3 text-left">Quiz</th>
                <th className="px-4 py-3 text-left">Pre-Survey</th>
                <th className="px-4 py-3 text-left">Post-Survey</th>
                <th className="px-4 py-3 text-left">Attended</th>
                <th className="px-4 py-3 text-left">Certificate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {records.map((r) => (
                <tr key={r.learnerName} className="hover:bg-muted/30">
                  <td className="px-4 py-3 font-medium text-navy">{r.learnerName}</td>
                  <td className="px-4 py-3 text-muted-foreground">{r.gender}</td>
                  <td className="px-4 py-3 text-navy">{r.progress}%</td>
                  <td className="px-4 py-3">
                    <Pill tone={r.quizPassed ? "success" : "default"}>
                      {r.quizPassed ? "Passed" : "—"}
                    </Pill>
                  </td>
                  <td className="px-4 py-3">
                    <Pill tone={r.preSurveyDone ? "success" : "default"}>
                      {r.preSurveyDone ? "Done" : "—"}
                    </Pill>
                  </td>
                  <td className="px-4 py-3">
                    <Pill tone={r.postSurveyDone ? "success" : "default"}>
                      {r.postSurveyDone ? "Done" : "—"}
                    </Pill>
                  </td>
                  <td className="px-4 py-3">
                    <Pill tone={r.attended ? "success" : "default"}>
                      {r.attended ? "Yes" : "No"}
                    </Pill>
                  </td>
                  <td className="px-4 py-3">
                    <Pill tone={r.certificateIssued ? "gold" : "default"}>
                      {r.certificateIssued ? "Issued" : "Not yet"}
                    </Pill>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </AppShell>
  );
}
