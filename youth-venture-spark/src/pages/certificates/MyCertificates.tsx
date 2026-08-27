import { Link } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import { EmptyHint, Pill } from "@/components/shared";
import { Skeleton } from "@/components/ui/skeleton";
import { useMyCertificatesWithDetails } from "@/hooks/useCertificates";
import { useCourses } from "@/hooks/useCourses";
import { Award, ArrowRight, GraduationCap, CalendarDays, Rocket } from "lucide-react";

const typeIcon = { course: GraduationCap, bootcamp: CalendarDays, incubation: Rocket } as const;
const typeLabel = { course: "Course", bootcamp: "Bootcamp", incubation: "Incubation" } as const;

export default function MyCertificates() {
  const { data: certificates = [], isLoading } = useMyCertificatesWithDetails();
  const { data: courses = [] } = useCourses();
  const completedCourseIds = new Set(
    certificates.filter((c) => c.certificate_type === "course").map((c) => c.reference_id),
  );
  const learnedHours =
    courses
      .filter((course) => completedCourseIds.has(course.id))
      .reduce((total, course) => total + (course.estimated_minutes ?? 0), 0) / 60;

  return (
    <AppShell
      title="My Certificates"
      subtitle="Verifiable proof of everything you've completed on YERH."
    >
      <div className="mb-8 grid grid-cols-3 gap-3 md:gap-4">
        <div className="card-soft p-4">
          <div className="text-2xl font-bold text-navy">{completedCourseIds.size}</div>
          <div className="mt-1 text-xs text-muted-foreground">Courses completed</div>
        </div>
        <div className="card-soft p-4">
          <div className="text-2xl font-bold text-navy">{certificates.length}</div>
          <div className="mt-1 text-xs text-muted-foreground">Certificates earned</div>
        </div>
        <div className="card-soft p-4">
          <div className="text-2xl font-bold text-navy">{learnedHours.toFixed(1)}</div>
          <div className="mt-1 text-xs text-muted-foreground">Hours learned</div>
        </div>
      </div>
      {isLoading && (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-48 rounded-xl" />
          ))}
        </div>
      )}
      {!isLoading && certificates.length === 0 && (
        <EmptyHint>
          Complete a course, bootcamp, or the incubation pathway to earn your first certificate.
        </EmptyHint>
      )}
      {!isLoading && certificates.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {certificates.map((c) => {
            const Icon = typeIcon[c.certificate_type];
            return (
              <Link
                to={`/certificates/${c.id}`}
                key={c.id}
                className="card-soft group block overflow-hidden transition hover:shadow-elevated"
              >
                <div className="relative flex h-28 items-center justify-center bg-gradient-to-br from-navy via-[#152244] to-[#1e3a5f]">
                  <Award className="size-10 text-gold" />
                  <div className="absolute right-3 top-3">
                    <Pill tone="gold">{typeLabel[c.certificate_type]}</Pill>
                  </div>
                </div>
                <div className="p-5">
                  <div className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Icon className="size-3.5" /> {typeLabel[c.certificate_type]} certificate
                  </div>
                  <h3 className="mt-1 font-display text-lg font-semibold text-navy">
                    {c.credentialTitle}
                  </h3>
                  <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                    <span>Issued {new Date(c.issued_at).toLocaleDateString()}</span>
                    <span className="inline-flex items-center gap-1 font-medium text-navy opacity-0 transition group-hover:opacity-100">
                      View <ArrowRight className="size-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </AppShell>
  );
}
