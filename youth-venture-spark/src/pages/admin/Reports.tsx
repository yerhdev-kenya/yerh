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
import { COURSES, COHORT_RECORDS, FEEDBACK_THEMES } from "@/app/mock-data";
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
  const [courseId, setCourseId] = useState<string>(COURSES[0]?.id ?? "");
  const course = COURSES.find((c) => c.id === courseId);

  const records = useMemo(() => COHORT_RECORDS.filter((r) => r.courseId === courseId), [courseId]);
  const themes = FEEDBACK_THEMES[courseId] ?? [];

  const stats = useMemo(() => {
    const total = records.length || 1;
    const completed = records.filter((r) => r.progress === 100).length;
    const certified = records.filter((r) => r.certificateIssued).length;
    const preSurvey = records.filter((r) => r.preSurveyDone).length;
    const postSurvey = records.filter((r) => r.postSurveyDone).length;
    const attended = records.filter((r) => r.attended).length;
    const female = records.filter((r) => r.gender === "Female").length;
    const preRatings = records.map((r) => r.preConfidence).filter((n): n is number => n !== null);
    const postRatings = records.map((r) => r.postConfidence).filter((n): n is number => n !== null);
    const satisfactionRatings = records
      .map((r) => r.satisfaction)
      .filter((n): n is number => n !== null);
    const avg = (arr: number[]) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0);
    return {
      completionRate: Math.round((completed / total) * 100),
      certified,
      preSurveyRate: Math.round((preSurvey / total) * 100),
      postSurveyRate: Math.round((postSurvey / total) * 100),
      attendanceRate: Math.round((attended / total) * 100),
      femalePct: Math.round((female / total) * 100),
      total: records.length,
      avgPreConfidence: avg(preRatings),
      avgPostConfidence: avg(postRatings),
      avgSatisfaction: avg(satisfactionRatings),
    };
  }, [records]);

  const chartData = [
    {
      metric: "Confidence",
      Before: Number(stats.avgPreConfidence.toFixed(1)),
      After: Number(stats.avgPostConfidence.toFixed(1)),
    },
  ];

  const insight = useMemo(() => {
    const currentThemes = FEEDBACK_THEMES[courseId] ?? [];
    const lift = stats.avgPostConfidence - stats.avgPreConfidence;
    const topTheme = currentThemes[0]?.theme;
    const sentences: string[] = [];
    sentences.push(
      lift > 0
        ? `Learner-reported confidence rose from ${stats.avgPreConfidence.toFixed(1)}/5 to ${stats.avgPostConfidence.toFixed(1)}/5 (+${lift.toFixed(1)}) across this cohort.`
        : `Confidence held steady around ${stats.avgPostConfidence.toFixed(1)}/5 — no measurable pre/post lift yet for this cohort.`,
    );
    if (stats.avgSatisfaction) {
      sentences.push(
        stats.avgSatisfaction >= 4
          ? `Overall satisfaction is strong at ${stats.avgSatisfaction.toFixed(1)}/5.`
          : `Satisfaction sits at ${stats.avgSatisfaction.toFixed(1)}/5 — worth a closer look before the next cohort.`,
      );
    }
    if (topTheme) {
      sentences.push(
        `The most frequently mentioned theme was "${topTheme}" (${currentThemes[0].mentions} mentions).`,
      );
    }
    if (stats.postSurveyRate < 60) {
      sentences.push(
        `Post-survey completion is only ${stats.postSurveyRate}% — consider prompting learners again right after their certificate is issued.`,
      );
    }
    return sentences.join(" ");
  }, [stats, courseId]);

  const rows = () =>
    records.map((r) => ({
      Learner: r.learnerName,
      Gender: r.gender,
      Progress: `${r.progress}%`,
      "Quiz Passed": r.quizPassed ? "Yes" : "No",
      "Pre-Survey": r.preSurveyDone ? "Yes" : "No",
      "Pre-Confidence": r.preConfidence ?? "—",
      "Post-Survey": r.postSurveyDone ? "Yes" : "No",
      "Post-Confidence": r.postConfidence ?? "—",
      Satisfaction: r.satisfaction ?? "—",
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
      `Completion ${stats.completionRate}% · Certificates ${stats.certified} · Attendance ${stats.attendanceRate}% · Pre-survey ${stats.preSurveyRate}% · Post-survey ${stats.postSurveyRate}% · Confidence ${stats.avgPreConfidence.toFixed(1)}→${stats.avgPostConfidence.toFixed(1)} · Satisfaction ${stats.avgSatisfaction.toFixed(1)}/5`,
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

      <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatCard label="Pre-survey completion" value={`${stats.preSurveyRate}%`} />
        <StatCard label="Post-survey completion" value={`${stats.postSurveyRate}%`} />
        <StatCard
          label="Avg. satisfaction"
          value={stats.avgSatisfaction ? `${stats.avgSatisfaction.toFixed(1)}/5` : "—"}
          icon={<Star className="size-5" />}
        />
        <StatCard
          label="Confidence lift"
          value={`${stats.avgPreConfidence.toFixed(1)} → ${stats.avgPostConfidence.toFixed(1)}`}
          hint="pre vs. post survey"
        />
      </div>

      <section className="mt-8 grid gap-4 lg:grid-cols-2">
        <div className="card-soft p-5">
          <SectionTitle
            title="Confidence — before vs. after"
            subtitle="Average self-rated confidence (1–5 scale)."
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

        <div className="card-soft p-5">
          <SectionTitle
            title="Frequently mentioned themes"
            subtitle="From post-course survey free-text responses."
          />
          <div className="space-y-2">
            {themes.length === 0 && (
              <p className="text-sm text-muted-foreground">
                No feedback themes recorded yet for this course.
              </p>
            )}
            {themes.map((t) => (
              <div key={t.theme} className="flex items-center gap-3">
                <div className="w-40 shrink-0 truncate text-sm text-navy">{t.theme}</div>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full bg-gold"
                    style={{
                      width: `${Math.min(100, (t.mentions / (themes[0]?.mentions || 1)) * 100)}%`,
                    }}
                  />
                </div>
                <div className="w-6 shrink-0 text-right text-xs text-muted-foreground">
                  {t.mentions}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mt-6">
        <div className="card-soft flex gap-3 p-5">
          <MessageSquare className="mt-0.5 size-5 shrink-0 text-gold" />
          <div>
            <div className="text-sm font-semibold text-navy">Rules-based insight (MVP)</div>
            <p className="mt-1 text-sm text-muted-foreground">{insight}</p>
            <p className="mt-2 text-xs text-muted-foreground/70">
              Generated from aggregated survey stats using simple heuristics — connect a real
              analysis backend for deeper, free-text insight in production.
            </p>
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
