import re

with open("src/pages/admin/AdminCourses.tsx", "r") as f:
    content = f.read()

# 1. Update EDITOR_TABS
old_tabs = '''const EDITOR_TABS = [
  { id: "details", label: "Details" },
  { id: "pricing", label: "Pricing" },'''

new_tabs = '''const EDITOR_TABS = [
  { id: "details", label: "Details" },
  { id: "pricing", label: "Pricing" },
  { id: "targeting", label: "Visibility & Audience" },'''

if "Visibility & Audience" not in content:
    content = content.replace(old_tabs, new_tabs)

# 2. Add import for CourseTargetingTab
if "CourseTargetingTab" not in content:
    content = content.replace('import { Button } from "@/components/ui/button";', 'import { Button } from "@/components/ui/button";\nimport { CourseTargetingTab } from "./CourseTargetingTab";')

# 3. Render it inside CourseEditor
render_old = '''{tab === "pricing" && (
          <PricingTab
            course={course}
            onNext={goToNext}
            onPrev={goToPrev}
          />
        )}'''

render_new = '''{tab === "pricing" && (
          <PricingTab
            course={course}
            onNext={goToNext}
            onPrev={goToPrev}
          />
        )}
        {tab === "targeting" && (
          <CourseTargetingTab courseId={course.id} />
        )}'''

if 'tab === "targeting"' not in content:
    content = content.replace(render_old, render_new)

with open("src/pages/admin/AdminCourses.tsx", "w") as f:
    f.write(content)
