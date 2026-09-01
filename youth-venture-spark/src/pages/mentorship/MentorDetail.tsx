import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useAuth } from "@/app/auth-context";
import { ROLE_HOME } from "@/config/roles";
import { AppShell } from "@/components/layout/AppShell";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { useMentors, useMyMentorshipMatches } from "@/hooks/useMentorship";
import { useCourses, useMyEnrollments, useEnrollInCourse } from "@/hooks/useCourses";
import { EmptyHint, Pill, PaymentModal } from "@/components/shared";
import { courseEffectivePrice, formatCoursePrice } from "@/lib/types/learning";
import { Briefcase, BookOpen, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function MentorDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { data: mentors, isLoading: mentorsLoading } = useMentors();
  const { data: courses, isLoading: coursesLoading } = useCourses();
  const { data: enrollments, isLoading: enrollmentsLoading } = useMyEnrollments();
  const { data: myMatches } = useMyMentorshipMatches();
  const enroll = useEnrollInCourse();

  const [payingCourse, setPayingCourse] = useState<any>(null);

  const mentor = mentors?.find((m) => m.user_id === id);
  const mentorCourses = courses?.filter((c) => c.created_by === id && c.is_published) || [];

  const isMatchedWithMentor = myMatches?.some(
    (m) =>
      m.mentor_id === id && m.mentee_id === user?.id && ["active", "completed"].includes(m.status),
  );

  // Courses enrolled in from this mentor
  const myEnrolledCourses = mentorCourses.filter((c) =>
    enrollments?.some((e) => e.course_id === c.id),
  );

  // Courses not yet enrolled in
  const availableCourses = mentorCourses.filter(
    (c) => !enrollments?.some((e) => e.course_id === c.id),
  );

  const handleEnroll = async (course: any) => {
    if (!isMatchedWithMentor) {
      toast.info("You need to be matched with this mentor first to enroll in their courses.");
      return;
    }
    if (courseEffectivePrice(course) > 0) {
      setPayingCourse(course);
      return;
    }
    try {
      await enroll.mutateAsync(course.id);
      toast.success("Enrolled!", { description: `You're now enrolled in ${course.title}.` });
    } catch (err: any) {
      toast.error("Couldn't enroll", { description: err.message });
    }
  };

  const handlePaymentSuccess = async () => {
    if (!payingCourse) return;
    try {
      await enroll.mutateAsync(payingCourse.id);
      toast.success("Enrolled!", { description: `You're now enrolled in ${payingCourse.title}.` });
      setPayingCourse(null);
    } catch (err: any) {
      toast.error("Couldn't enroll", { description: err.message });
      setPayingCourse(null);
    }
  };

  if (mentorsLoading || coursesLoading || enrollmentsLoading) {
    return (
      <AppShell>
        <div className="p-8 text-center text-muted-foreground">Loading mentor details...</div>
      </AppShell>
    );
  }

  if (!mentor) {
    return (
      <AppShell>
        <div className="p-8 text-center text-muted-foreground">Mentor not found.</div>
      </AppShell>
    );
  }

  return (
    <AppShell
      title={mentor.profiles?.full_name || "Mentor Profile"}
      subtitle="View your mentor's expertise and programs."
    >
      <div className="mb-6">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href={user ? ROLE_HOME[user.role] : "/"}>
                {user?.role === "mentor" ? "Mentor Hub" : "Dashboard"}
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href="/mentorship">Mentorship</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{mentor.profiles?.full_name}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Mentor Info Sidebar */}
        <div className="md:col-span-1 space-y-6">
          <div className="card-soft p-5 text-center">
            <div className="mx-auto grid size-20 place-items-center rounded-full bg-navy font-display text-2xl font-bold text-navy-foreground mb-4">
              {(mentor.profiles?.full_name ?? "?").charAt(0)}
            </div>
            <h2 className="font-display text-xl font-bold text-navy">
              {mentor.profiles?.full_name}
            </h2>
            <p className="text-muted-foreground text-sm mt-1">
              {mentor.years_experience} years experience
            </p>

            <div className="mt-4 flex flex-wrap justify-center gap-1.5">
              {mentor.industry_sectors.map((s) => (
                <Pill key={s} tone="navy">
                  {s}
                </Pill>
              ))}
              {mentor.expertise.map((s) => (
                <Pill key={s}>{s}</Pill>
              ))}
            </div>
          </div>
        </div>

        {/* Courses Section */}
        <div className="md:col-span-2 space-y-8">
          {/* Enrolled/Taken Courses */}
          <section>
            <h3 className="font-display text-lg font-bold text-navy mb-4 flex items-center gap-2">
              <CheckCircle className="size-5 text-green-600" />
              My Progress
            </h3>
            {myEnrolledCourses.length === 0 ? (
              <EmptyHint>You haven't started any programs with this mentor yet.</EmptyHint>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {myEnrolledCourses.map((course) => {
                  const enrollment = enrollments?.find((e) => e.course_id === course.id);
                  return (
                    <div key={course.id} className="card-soft p-4 flex flex-col">
                      <h4 className="font-semibold text-navy">{course.title}</h4>
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                        {course.summary || course.description}
                      </p>

                      <div className="mt-4 pt-4 border-t border-border mt-auto">
                        <div className="flex justify-between text-xs mb-1">
                          <span>Progress</span>
                          <span>{enrollment?.progress_percentage ?? 0}%</span>
                        </div>
                        <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gold transition-all"
                            style={{ width: `${enrollment?.progress_percentage ?? 0}%` }}
                          />
                        </div>
                        <Button asChild variant="outline" size="sm" className="w-full mt-4">
                          <Link to={`/education/courses/${course.id}`}>Continue</Link>
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Available Courses */}
          <section>
            <h3 className="font-display text-lg font-bold text-navy mb-4 flex items-center gap-2">
              <BookOpen className="size-5 text-navy" />
              Available Programs
            </h3>
            {availableCourses.length === 0 ? (
              <EmptyHint>
                No additional programs are currently available from this mentor.
              </EmptyHint>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {availableCourses.map((course) => (
                  <div key={course.id} className="card-soft p-4 flex flex-col">
                    <h4 className="font-semibold text-navy">{course.title}</h4>
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                      {course.summary || course.description}
                    </p>

                    <div className="mt-4 pt-4 border-t border-border mt-auto">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground mb-4">
                        <Pill tone="default" className="text-xs py-0.5 px-2">
                          {course.level}
                        </Pill>
                        {(() => {
                          const p = formatCoursePrice(course);
                          if (p.isFree)
                            return (
                              <Pill tone="default" className="text-xs py-0.5 px-2">
                                Free
                              </Pill>
                            );
                          return (
                            <span className="flex items-center gap-1.5">
                              <Pill tone="gold" className="text-xs py-0.5 px-2">
                                {p.now}
                              </Pill>
                              {p.was && <span className="line-through opacity-60">{p.was}</span>}
                              {p.discountLabel && (
                                <span className="font-semibold text-navy">{p.discountLabel}</span>
                              )}
                            </span>
                          );
                        })()}
                      </div>
                      <Button
                        size="sm"
                        className="w-full bg-navy text-navy-foreground hover:bg-navy/90"
                        onClick={() => handleEnroll(course)}
                      >
                        Enroll
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      <PaymentModal
        isOpen={!!payingCourse}
        title="Course Enrollment"
        description={`Unlock "${payingCourse?.title}" to start learning.`}
        amount={courseEffectivePrice(payingCourse)}
        onSuccess={handlePaymentSuccess}
        onCancel={() => setPayingCourse(null)}
      />
    </AppShell>
  );
}
