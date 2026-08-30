import re

def add_banner():
    with open("src/pages/dashboard/EntrepreneurDashboard.tsx", "r", encoding="utf-8") as f:
        content = f.read()

    if "useActiveCohorts" not in content:
        content = content.replace(
            'useCourses, useMyEnrollments',
            'useCourses, useMyEnrollments, useActiveCohorts'
        )

        content = content.replace(
            'const { data: mentors = [] } = useMentors();',
            'const { data: mentors = [] } = useMentors();\n  const { data: activeCohorts = [] } = useActiveCohorts();'
        )

        cohort_logic = '''
  const availableCohort = activeCohorts.find((c: any) => !enrollments.some(e => e.course_id === c.course_id));
'''
        content = content.replace(
            'const completedCourses =',
            cohort_logic + '\n  const completedCourses ='
        )

        banner_ui = '''
      {availableCohort && (
        <div className="mb-8 rounded-xl border border-gold bg-gold/10 p-5 shadow-sm">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-bold text-navy flex items-center gap-2">
                <GraduationCap className="size-5 text-gold" />
                Free Introductory Course: {availableCohort.name}
              </h2>
              <p className="mt-1 text-sm text-navy">
                Take the free introductory entrepreneurship course. Only available this quarter!
              </p>
            </div>
            <Button asChild className="shrink-0 bg-gold text-navy hover:bg-gold/90">
              <Link to={`/courses/${availableCohort.course_id}`}>Join Now</Link>
            </Button>
          </div>
        </div>
      )}
'''
        content = content.replace(
            '<div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">',
            banner_ui + '\n      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">'
        )

    with open("src/pages/dashboard/EntrepreneurDashboard.tsx", "w", encoding="utf-8") as f:
        f.write(content)

add_banner()
