import re

with open("src/pages/admin/AdminCourses.tsx", "r") as f:
    content = f.read()

old_str = '{tab === "pricing" && <PricingTab course={course} onNext={goToNext} onPrev={goToPrev} />}'
new_str = '{tab === "pricing" && <PricingTab course={course} onNext={goToNext} onPrev={goToPrev} />}\n        {tab === "targeting" && <CourseTargetingTab courseId={course.id} />}'

if 'tab === "targeting"' not in content:
    content = content.replace(old_str, new_str)

with open("src/pages/admin/AdminCourses.tsx", "w") as f:
    f.write(content)
