import re

with open("src/pages/admin/AdminCourses.tsx", "r") as f:
    content = f.read()

old_render = '{tab === "audience" && <CourseTargetingTab courseId={course.id} />}'
new_render = '{tab === "audience" && <CourseTargetingTab courseId={course.id} onNext={goToNext} onPrev={goToPrev} />}'

if old_render in content:
    content = content.replace(old_render, new_render)

with open("src/pages/admin/AdminCourses.tsx", "w") as f:
    f.write(content)
