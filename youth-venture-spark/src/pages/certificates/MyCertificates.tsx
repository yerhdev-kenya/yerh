import { Link } from "react-router-dom";
import { AppShell } from "@/components/yerh/AppShell";
import { EmptyHint, Pill } from "@/components/yerh/ui-bits";
import { useProgress } from "@/app/progress-context";
import { Award, ArrowRight, GraduationCap, CalendarDays, Rocket } from "lucide-react";

const typeIcon = { Course: GraduationCap, Bootcamp: CalendarDays, Incubation: Rocket } as const;

export default function MyCertificates() {
  const { allCertificates } = useProgress();

  return (
    <AppShell
      title="My Certificates"
      subtitle="Verifiable proof of everything you've completed on YERH."
    >
      {allCertificates.length === 0 ? (
        <EmptyHint>Complete a course or bootcamp to earn your first certificate.</EmptyHint>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {allCertificates.map((c) => {
            const Icon = typeIcon[c.type];
            return (
              <Link
                to={`/certificates/${c.id}`}
                key={c.id}
                className="card-soft group block overflow-hidden transition hover:shadow-elevated"
              >
                <div className="relative flex h-28 items-center justify-center bg-gradient-to-br from-navy via-[oklch(0.28_0.08_264)] to-[oklch(0.4_0.1_264)]">
                  <Award className="size-10 text-gold" />
                  <div className="absolute right-3 top-3">
                    <Pill tone="gold">{c.type}</Pill>
                  </div>
                </div>
                <div className="p-5">
                  <div className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Icon className="size-3.5" /> {c.refSubtitle}
                  </div>
                  <h3 className="mt-1 font-display text-lg font-semibold text-navy">
                    {c.refTitle}
                  </h3>
                  <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                    <span>Issued {c.issueDate}</span>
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
