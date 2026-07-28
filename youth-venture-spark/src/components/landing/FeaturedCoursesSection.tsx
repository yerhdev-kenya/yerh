import { Link } from "react-router-dom";
import { ScrollReveal } from "@/components/yerh/ScrollReveal";
import { PremiumCard } from "@/components/shared/PremiumCard";
import { COURSES } from "@/app/mock-data";
import { Users, ArrowRight } from "lucide-react";

export function FeaturedCoursesSection() {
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
            <Link to="/courses" className="group flex items-center gap-1 text-sm font-medium text-navy hover:text-gold transition-colors">
              View all courses
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3 lg:grid-cols-4">
            {COURSES.slice(0, 4).map((c) => (
              <PremiumCard key={c.id} className="p-0 flex flex-col">
                <div className="aspect-[4/3] bg-gradient-to-br from-navy to-navy/80 p-5 text-white flex flex-col justify-end">
                  <span className="inline-block px-2 py-1 text-[10px] font-bold uppercase tracking-wider bg-white/20 rounded-md backdrop-blur-sm w-fit mb-auto">
                    {c.level}
                  </span>
                  <h3 className="font-display font-semibold text-lg leading-tight mt-4">{c.title}</h3>
                  <p className="text-xs text-white/70 mt-1">Instructor: {c.instructor}</p>
                </div>
                <div className="p-5 flex flex-col flex-1">
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-4">{c.description}</p>
                  <div className="mt-auto pt-4 border-t border-border flex items-center justify-between text-xs font-medium">
                    <div className="flex items-center gap-1.5 text-muted-foreground">
                      <Users className="size-3.5" />
                      {c.enrolled.toLocaleString()}
                    </div>
                    <div className="text-navy">{c.duration}</div>
                  </div>
                </div>
              </PremiumCard>
            ))}
          </div>
        </ScrollReveal>
      </section>
    </ScrollReveal>
  );
}
