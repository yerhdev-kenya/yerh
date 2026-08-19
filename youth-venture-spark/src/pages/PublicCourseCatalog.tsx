import { Link } from "react-router-dom";
import { Navbar as PublicNav, Footer as PublicFooter } from "@/components/layout";
import { ScrollReveal } from "@/components/yerh/ScrollReveal";
import { DynamicActionButton } from "@/components/shared";
import { Logo } from "@/components/yerh/Logo";
import { Skeleton } from "@/components/ui/skeleton";
import { useCourses } from "@/hooks/useCourses";
import { BookOpen, ChevronRight, GraduationCap, Award } from "lucide-react";

export default function PublicCourseCatalog() {
  const { data: courses = [], isLoading } = useCourses();

  return (
    <div className="min-h-screen flex flex-col bg-background selection:bg-gold/20 selection:text-navy">
      <PublicNav />

      <section className="hero-reveal relative pt-32 pb-20 lg:pt-40 lg:pb-28 overflow-hidden bg-navy text-white">
        <div className="hero-reveal-media absolute inset-0 bg-[url('https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=2071&auto=format&fit=crop')] bg-cover bg-center opacity-10 mix-blend-overlay" />
        <div className="absolute -top-32 -right-32 size-[500px] rounded-full bg-gold/15 blur-[100px]" />

        <div className="relative mx-auto max-w-7xl px-4 lg:px-8">
          <ScrollReveal>
            <div className="flex justify-center mb-10">
              <Link
                to="/"
                className="inline-block transition-transform duration-500 hover:scale-150"
              >
                <Logo size={150} withWordmark={false} />
              </Link>
            </div>
            <h1 className="text-center font-display text-2xl font-bold tracking-tight md:text-4xl max-w-4xl mx-auto leading-relaxed">
              Practical entrepreneurship courses, built with KCA University.
            </h1>
            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/register">
                <DynamicActionButton className="px-8 py-6 text-base font-semibold shadow-[0_0_25px_rgba(212,175,55,0.3)] hover:shadow-[0_0_35px_rgba(212,175,55,0.5)]">
                  Join the Hub Today
                  <ChevronRight className="ml-2 size-5" />
                </DynamicActionButton>
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </section>

      <section className="py-20 lg:py-28 flex-1">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          {isLoading && (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-56 rounded-2xl" />
              ))}
            </div>
          )}

          {!isLoading && courses.length === 0 && (
            <p className="text-center text-muted-foreground">
              New courses are being added — check back soon.
            </p>
          )}

          {!isLoading && courses.length > 0 && (
            <ScrollReveal>
              <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {courses.map((c) => (
                  <Link
                    key={c.id}
                    to={`/courses/${c.id}`}
                    className="group bg-white rounded-3xl border border-border p-6 md:p-8 shadow-sm transition-all hover:shadow-md hover:border-gold/40"
                  >
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gold mb-3">
                      <GraduationCap className="size-3.5" /> {c.module_count} modules ·{" "}
                      {c.lesson_count} lessons
                    </div>
                    <h3 className="font-display text-xl font-bold text-navy mb-2 leading-tight">
                      {c.title}
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">
                      {c.description}
                    </p>
                    <div className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-navy opacity-0 transition group-hover:opacity-100">
                      <Award className="size-3.5 text-gold" /> Verifiable certificate on completion
                    </div>
                  </Link>
                ))}
              </div>
            </ScrollReveal>
          )}

          <ScrollReveal delay={200}>
            <div className="mt-20 text-center bg-navy rounded-3xl p-10 md:p-16 relative overflow-hidden">
              <div className="absolute top-0 right-0 size-64 bg-gold/10 rounded-full blur-[80px]" />
              <div className="relative z-10">
                <BookOpen className="size-12 text-gold mx-auto mb-6" />
                <h2 className="font-display text-3xl font-bold text-white mb-4">
                  Ready to start your journey?
                </h2>
                <p className="text-white/80 mb-8 max-w-xl mx-auto text-lg">
                  Join young entrepreneurs across Kenya building the future through KCA University's
                  Youth Entrepreneurship Resource Hub.
                </p>
                <Link to="/register">
                  <DynamicActionButton className="px-10 py-5 text-base font-bold">
                    Create Free Account
                  </DynamicActionButton>
                </Link>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
