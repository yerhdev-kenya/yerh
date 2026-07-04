import { Link, useParams } from "react-router-dom";
import { AppShell } from "@/components/yerh/AppShell";
import { Pill, Progress } from "@/components/yerh/ui-bits";
import { Button } from "@/components/ui/button";
import { COURSES, CERTIFICATES } from "@/app/mock-data";
import { ArrowLeft, PlayCircle, FileText, CheckCircle2, Lock, Award } from "lucide-react";

export default function CourseDetail() {
  const { id } = useParams();
  const course = COURSES.find((c) => c.id === id) ?? COURSES[0];
  const certificate = CERTIFICATES.find((c) => c.type === "Course" && c.refId === course.id);
  const lessons = Array.from({ length: course.lessons }).map((_, i) => ({
    title: `Lesson ${i + 1} · ${
      ["Intro & framing", "Worksheet walkthrough", "Founder interview", "Case study", "Practice exercise"][i % 5]
    }`,
    locked: course.progress ? i >= Math.ceil((course.progress / 100) * course.lessons) + 2 : i > 2,
    done: course.progress ? i < Math.floor((course.progress / 100) * course.lessons) : false,
  }));

  return (
    <AppShell title={course.title} subtitle={course.category} actions={
      <Link to="/courses"><Button size="sm" variant="outline"><ArrowLeft className="size-4" /> Catalog</Button></Link>
    }>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <div className="card-soft overflow-hidden">
            <div className="relative aspect-video bg-gradient-to-br from-navy via-[oklch(0.28_0.08_264)] to-[oklch(0.4_0.1_264)]">
              <div className="absolute inset-0 grid place-items-center">
                <button className="grid size-16 place-items-center rounded-full bg-gold text-gold-foreground shadow-elevated transition hover:scale-105">
                  <PlayCircle className="size-8" />
                </button>
              </div>
            </div>
            <div className="p-6">
              <div className="flex flex-wrap items-center gap-2">
                <Pill tone="gold">{course.level}</Pill>
                <Pill>{course.duration}</Pill>
                <Pill>Certificate on completion</Pill>
              </div>
              <h2 className="mt-4 font-display text-2xl font-bold text-navy">About this course</h2>
              <p className="mt-2 text-sm text-muted-foreground">{course.description}</p>
              <p className="mt-3 text-sm text-muted-foreground">Taught by <b className="text-navy">{course.instructor}</b>. Includes weekly live Q&amp;A, downloadable worksheets, and a final capstone project reviewed by a YERH mentor.</p>
            </div>
          </div>

          <div className="card-soft p-6">
            <h3 className="font-display text-lg font-semibold text-navy">Curriculum · {course.modules} modules</h3>
            <ul className="mt-4 divide-y divide-border">
              {lessons.slice(0, 12).map((l, i) => (
                <li key={i} className="flex items-center justify-between py-3">
                  <div className="flex items-center gap-3">
                    {l.done ? (
                      <CheckCircle2 className="size-5 text-gold" />
                    ) : l.locked ? (
                      <Lock className="size-5 text-muted-foreground" />
                    ) : (
                      <PlayCircle className="size-5 text-navy" />
                    )}
                    <span className={`text-sm ${l.locked ? "text-muted-foreground" : "text-navy"}`}>{l.title}</span>
                  </div>
                  <span className="text-xs text-muted-foreground">12 min</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <aside className="space-y-4">
          <div className="card-soft p-5">
            <div className="text-xs uppercase tracking-widest text-muted-foreground">Your progress</div>
            <div className="mt-2 flex items-end gap-2">
              <div className="font-display text-3xl font-bold text-navy">{course.progress ?? 0}%</div>
            </div>
            <div className="mt-3"><Progress value={course.progress ?? 0} tone="gold" /></div>
            <Button className="mt-4 w-full bg-navy text-navy-foreground hover:bg-navy/90">{course.progress ? "Continue learning" : "Enroll now"}</Button>
            {certificate && (
              <Link to={`/certificates/${certificate.id}`}>
                <Button variant="outline" className="mt-2 w-full border-gold/60 text-navy hover:bg-gold/10">
                  <Award className="size-4 text-gold" /> View certificate
                </Button>
              </Link>
            )}
          </div>
          <div className="card-soft p-5">
            <h4 className="font-display font-semibold text-navy">Resources</h4>
            <ul className="mt-3 space-y-2 text-sm">
              {["Lean Canvas template.pdf", "Pricing worksheet.xlsx", "Reading list.md"].map((r) => (
                <li key={r} className="flex items-center gap-2 text-navy"><FileText className="size-4 text-gold" /> {r}</li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </AppShell>
  );
}
