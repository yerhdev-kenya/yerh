import { useAuth } from "@/app/auth-context";
import { COURSES } from "@/app/mock-data";
import { ProgressBar } from "@/components/shared/ProgressBar";
import { Link } from "react-router-dom";
import { SectionTitle } from "@/components/shared/SectionTitle";

export function ProfileCompletionBanner() {
  const { user } = useAuth();

  return (
    <div className="card-soft mb-6 flex flex-wrap items-center justify-between gap-4 p-5">
      <div className="flex items-center gap-4">
        <div className="grid size-12 place-items-center rounded-full bg-gold/15 font-display text-lg font-bold text-navy">
          {user?.name?.charAt(0) ?? "Y"}
        </div>
        <div>
          <div className="text-sm font-medium text-navy">Complete your profile</div>
          <div className="text-xs text-muted-foreground">A complete profile gets 4x more mentor matches.</div>
        </div>
      </div>
      <div className="flex items-center gap-4">
        <div className="w-48">
          <ProgressBar value={72} tone="gold" />
        </div>
        <div className="text-sm font-semibold text-navy">72%</div>
      </div>
    </div>
  );
}

export function ContinueLearningSection() {
  return (
    <section className="mt-10">
      <SectionTitle
        title="Continue learning"
        action={
          <Link to="/courses" className="text-sm text-navy hover:underline">All courses →</Link>
        }
      />
      <div className="grid gap-4 md:grid-cols-3">
        {COURSES.filter((c) => c.progress)
          .slice(0, 3)
          .map((c) => (
            <Link to={`/courses/${c.id}`} key={c.id} className="card-soft overflow-hidden">
              <div className="aspect-[16/9] bg-gradient-to-br from-navy to-[#17294a]" />
              <div className="p-5">
                <div className="text-xs text-gold">{c.category}</div>
                <div className="mt-1 font-display font-semibold text-navy">{c.title}</div>
                <div className="mt-4 flex items-center gap-3">
                  <div className="flex-1">
                    <ProgressBar value={c.progress!} tone="gold" />
                  </div>
                  <span className="text-xs font-medium text-navy">{c.progress}%</span>
                </div>
              </div>
            </Link>
          ))}
      </div>
    </section>
  );
}
