import { Link } from "react-router-dom";
import { ScrollReveal } from "@/components/yerh/ScrollReveal";
import { PremiumCard } from "@/components/shared/PremiumCard";
import { useCourses } from "@/hooks/useCourses";
import { BookOpen, ArrowRight } from "lucide-react";

export function FeaturedCoursesSection() {
  const { data: courses = [], isLoading } = useCourses();
  // Filter before slicing: RLS lets a course's author and admins read their own
  // drafts, so without this an admin sees unpublished courses on the public
  // landing page (and they can crowd out published ones from the top four).
  const featured = courses.filter((c) => c.is_published).slice(0, 4);

  if (!isLoading && featured.length === 0) return null;

  return (
    <ScrollReveal>
      <section id="courses" className="mx-auto max-w-7xl px-4 py-24 lg:px-8">
        <ScrollReveal>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-navy md:text-4xl">
                Learn the mechanics of business.
              </h2>
            </div>
            <Link
              to="/courses/catalog"
              className="group flex items-center gap-1 text-sm font-medium text-navy hover:text-gold transition-colors"
            >
              View all courses
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3 lg:grid-cols-4">
            {isLoading &&
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="aspect-[4/3] animate-pulse rounded-xl bg-muted/40" />
              ))}
            {!isLoading &&
              featured.map((c) => (
                <Link key={c.id} to={`/courses/${c.id}`}>
                  <PremiumCard className="p-0 flex h-full flex-col">
                    <div className="aspect-[4/3] bg-gradient-to-br from-navy to-navy/80 p-5 text-white flex flex-col justify-end">
                      <BookOpen className="size-5 text-gold/80 mb-auto" />
                      <h3 className="font-display font-semibold text-lg leading-tight mt-4">
                        {c.title}
                      </h3>
                      <p className="text-xs text-white/70 mt-1">
                        {c.module_count} modules · {c.lesson_count} lessons
                      </p>
                    </div>
                    <div className="p-5 flex flex-col flex-1">
                      <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                        {c.description}
                      </p>
                    </div>
                  </PremiumCard>
                </Link>
              ))}
          </div>
        </ScrollReveal>
      </section>
    </ScrollReveal>
  );
}
